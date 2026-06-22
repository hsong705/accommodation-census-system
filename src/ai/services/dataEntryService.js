/**
 * 场景 1: 智能填报辅助服务
 */
import { chat } from '../client'
import { PROMPTS } from '../prompts'
import { useAiSettingsStore } from '@/stores/aiSettings'
import { detectLocalAnomalies, mergeAnomalies } from '../anomalyRules'
import { checkCollectionCompleteness } from '@/utils/completeness'

/**
 * 语音/文本 → 表单字段
 */
export async function parseVoiceToFields(text) {
  const fallback = parseVoiceLocally(text)
  try {
    const result = await chat({
      messages: [
        { role: 'system', content: PROMPTS.parseVoice },
        { role: 'user', content: text },
      ],
      scenario: 'parse_voice',
      responseFormat: 'json_object',
    })

    const parsed = JSON.parse(result.content)
    return {
      fields: { ...fallback.fields, ...(parsed.fields || {}) },
      confidence: parsed.confidence || fallback.confidence,
      questions: parsed.questions || fallback.questions,
      message: parsed.message || fallback.message,
    }
  } catch {
    return fallback
  }
}

function parseVoiceLocally(text = '') {
  const fields = {}
  const normalized = String(text)

  const rooms = normalized.match(/(?:客房|房间|房数)[^\d]{0,4}(\d+)\s*(?:间|个)?/)
  if (rooms) fields.rooms = Number(rooms[1])

  const beds = normalized.match(/(?:床位|床)[^\d]{0,4}(\d+)\s*(?:张|个)?/)
  if (beds) fields.beds = Number(beds[1])

  const staff = normalized.match(/(?:从业人员|员工|工作人员)[^\d]{0,4}(\d+)\s*(?:人|个)?/)
  if (staff) fields.staffCount = Number(staff[1])

  const phone = normalized.match(/1[3-9]\d{9}/)
  if (phone) fields.contactPhone = phone[0]

  const code = normalized.match(/[0-9A-Z]{18}|[0-9A-Z]{9}/i)
  if (code) fields.creditCode = code[0].toUpperCase()

  if (/携程/.test(normalized)) fields.otaPlatforms = [...(fields.otaPlatforms || []), 'ctrip']
  if (/美团/.test(normalized)) fields.otaPlatforms = [...(fields.otaPlatforms || []), 'meituan']
  if (/飞猪/.test(normalized)) fields.otaPlatforms = [...(fields.otaPlatforms || []), 'fliggy']
  if (/同程/.test(normalized)) fields.otaPlatforms = [...(fields.otaPlatforms || []), 'tongcheng']
  if (/去哪儿/.test(normalized)) fields.otaPlatforms = [...(fields.otaPlatforms || []), 'qunar']
  if (/高德/.test(normalized)) fields.otaPlatforms = [...(fields.otaPlatforms || []), 'amap']
  if (/未接入|没有上线|没上线/.test(normalized)) fields.otaPlatforms = ['none']

  if (/租赁|租的/.test(normalized)) fields.buildingOwnership = 'leased'
  if (/自有|自己的/.test(normalized)) fields.buildingOwnership = 'owned'
  if (/营业|正常经营/.test(normalized)) fields.operatingStatus = 'operating'
  if (/停业|歇业/.test(normalized)) fields.operatingStatus = 'closed'
  if (/筹建/.test(normalized)) fields.operatingStatus = 'preparing'

  return {
    fields,
    confidence: Object.keys(fields).length ? 60 : 0,
    questions: Object.keys(fields).length ? [] : ['请继续询问单位名称、证照、客房数、床位数、从业人员数和OTA上线情况'],
    message: Object.keys(fields).length ? '已根据访谈内容提取部分字段' : '未识别到明确字段，可继续访谈',
  }
}

/**
 * 相似单位推荐
 */
export async function suggestSimilarUnits(keyword) {
  const result = await chat({
    messages: [{ role: 'user', content: keyword }],
    scenario: 'suggest_similar',
    responseFormat: 'json_object',
  })

  try {
    return JSON.parse(result.content).suggestions || []
  } catch {
    return []
  }
}

/**
 * 异常检测：本地规则先跑（即时反馈），AI 作为补充
 */
export async function detectAnomalies(formData) {
  // 1. 本地规则 —— 同步、可靠、零成本
  const localIssues = detectLocalAnomalies(formData)

  // 2. AI 补充 —— 失败不影响本地结果
  let aiIssues = []
  try {
    const result = await chat({
      messages: [{ role: 'user', content: JSON.stringify(formData) }],
      scenario: 'detect_anomalies',
      responseFormat: 'json_object',
    })
    aiIssues = JSON.parse(result.content).issues || []
  } catch { /* AI 失败时静默回退到本地结果 */ }

  return mergeAnomalies(localIssues, aiIssues)
}

/**
 * 照片提取（vision）
 * @param {string} base64Image - data:image/...;base64,xxx 格式
 */
export async function extractFromPhoto(base64Image) {
  if (!base64Image) {
    return { fields: {}, message: '未提供图片' }
  }

  // OpenAI / DeepSeek-VL / 智谱 vision 的统一 multimodal 格式
  const userContent = [
    { type: 'text', text: '请识别图片中的住宿单位证照或门头信息，按要求字段提取为 JSON。' },
    { type: 'image_url', image_url: { url: base64Image } },
  ]

  const result = await chat({
    messages: [
      { role: 'system', content: PROMPTS.extractPhoto || '从图片中提取住宿单位关键信息，仅输出 JSON。' },
      { role: 'user', content: userContent },
    ],
    scenario: 'extract_photo',
    responseFormat: 'json_object',
  })

  try {
    return JSON.parse(result.content)
  } catch {
    return { fields: {}, message: '识别失败' }
  }
}

/**
 * 访谈记录复核：本地完整性先跑，AI 补充矛盾和追问
 */
export async function reviewInterviewRecord({ transcript, formData }) {
  const localReport = checkCollectionCompleteness(formData)
  let aiReview = { fields: {}, issues: [], questions: [] }
  try {
    const result = await chat({
      messages: [
        { role: 'system', content: PROMPTS.reviewInterview },
        { role: 'user', content: JSON.stringify({ transcript, formData }) },
      ],
      scenario: 'review_interview',
      responseFormat: 'json_object',
    })
    aiReview = JSON.parse(result.content)
  } catch { /* AI 失败时仅返回本地复核 */ }

  return {
    fields: aiReview.fields || {},
    issues: [...localReport.issues, ...(aiReview.issues || [])],
    questions: aiReview.questions?.length ? aiReview.questions : localReport.missingRequired.slice(0, 6).map(i => `请补充：${i.label}`),
    completionRate: aiReview.completionRate ?? localReport.completionRate,
    message: aiReview.message || (localReport.isComplete ? '访谈记录对应字段已基本完整' : '仍有字段需要补充'),
  }
}

export function checkCompleteness(formData) {
  return checkCollectionCompleteness(formData)
}

/**
 * 字段解释（带缓存）
 */
export async function explainField(fieldKey) {
  const settings = useAiSettingsStore()
  if (settings.fieldExplanationCache[fieldKey]) {
    return settings.fieldExplanationCache[fieldKey]
  }

  const result = await chat({
    messages: [{ role: 'user', content: fieldKey }],
    scenario: 'explain_field',
    responseFormat: 'json_object',
  })

  let explanation = ''
  try {
    const parsed = JSON.parse(result.content)
    explanation = parsed.explanation
  } catch {
    explanation = result.content
  }

  settings.cacheFieldExplanation(fieldKey, explanation)
  return explanation
}
