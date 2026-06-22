<template>
  <div ref="rootRef" style="padding-bottom: 70px; touch-action: pan-y;" @touchstart="onTouchStart" @touchend="onTouchEnd">
    <MobileFormStep :steps="stepLabels" :current="currentStep" />

    <div v-if="statusBanner" class="status-banner" :class="statusBanner.type">
      <el-icon><component :is="statusBanner.icon" /></el-icon>
      <span>{{ statusBanner.text }}</span>
    </div>

    <div class="voice-bar">
      <AiVoiceInput
        mode="interview"
        continuous
        show-transcript
        @fields-extracted="handleAiFields"
        @transcript-captured="appendTranscript"
        @review-generated="handleInterviewReview"
      />
      <span>语音访谈</span>
    </div>

    <div class="m-card" style="padding: 10px 16px; margin-bottom: 0;">
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <span style="font-size: 14px; font-weight: 500;">{{ currentUnit?.name || form.name || '选择/新建采集对象' }}</span>
        <el-button link type="primary" size="small" @click="currentStep = 0">{{ currentUnit ? '切换' : '选择' }}</el-button>
      </div>
    </div>

    <div v-if="currentStep === 0" class="m-card">
      <div style="font-size: 15px; font-weight: 600; margin-bottom: 12px;">选择或新建采集对象</div>
      <div style="margin-bottom: 12px;"><input v-model="unitSearch" class="m-input" placeholder="搜索单位名称..." /></div>
      <div v-for="unit in filteredUnits" :key="unit.id" class="unit-item" :class="{ selected: currentUnitId === unit.id }" @click="selectUnit(unit)">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <div>
            <div style="font-size: 14px; font-weight: 500;">{{ unit.name }}</div>
            <div style="font-size: 12px; color: #909399; margin-top: 2px;">{{ CATEGORY_MAP[unit.category] || unit.checkType || '采集对象' }} · {{ unit.detailAddress || unit.actualAddress || '暂无地址' }}</div>
          </div>
          <el-icon v-if="currentUnitId === unit.id" color="#1a5fc5"><Check /></el-icon>
        </div>
      </div>
      <el-button style="width: 100%; margin-top: 10px;" type="primary" plain @click="createTempUnit">新增现场采集对象</el-button>
    </div>

    <ModuleAFieldset v-if="currentStep === 1" v-model="form" :errors="errors" :location="locationInfo" />
    <ModuleBFieldset v-if="currentStep === 2" v-model="form" :errors="errors" :location="locationInfo" />
    <ModuleCFieldset v-if="currentStep === 3" v-model="form" :errors="errors" :location="locationInfo" />
    <ModuleDFieldset v-if="currentStep === 4" v-model="form" :errors="errors" :location="locationInfo" />
    <ModuleEFieldset v-if="currentStep === 5" v-model="form" :errors="errors" :location="locationInfo" />
    <ModuleFFieldset v-if="currentStep === 6" v-model="form" :errors="errors" :location="locationInfo" />
    <ModuleGFieldset v-if="currentStep === 7" v-model="form" :errors="errors" :location="locationInfo" />
    <ModuleHFieldset v-if="currentStep === 8" v-model="form" :errors="errors" :location="locationInfo" />
    <SubmitReviewPanel v-if="currentStep === 9" :form-data="form" @jump="jumpToModule" />

    <div class="m-bottom-bar">
      <el-button v-if="currentStep > 0" @click="prevStep">上一步</el-button>
      <el-button v-if="currentStep > 0 && currentStep < 9" type="info" @click="saveDraft">保存草稿</el-button>
      <el-button v-if="currentStep === 1" :loading="locating" @click="captureLocation">定位</el-button>
      <el-button v-if="currentStep < 9" type="primary" @click="nextStep">下一步</el-button>
      <el-button v-if="currentStep === 9" type="primary" :loading="submitting" @click="handleSubmit">提交</el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useCensusStore } from '@/stores/census'
import { useAccommodationStore } from '@/stores/accommodation'
import { useOfflineQueue } from '@/composables/useOfflineQueue'
import { useGeoLocation } from '@/composables/useGeoLocation'
import db from '@/db'
import { ElMessage } from 'element-plus'
import { CATEGORY_MAP } from '@/utils/constants'
import { COLLECTION_DEFAULT_FORM, COLLECTION_MODULES, getModuleByField, normalizeArray } from '@/utils/collectionFields'
import { checkCollectionCompleteness, getFirstIssueStep } from '@/utils/completeness'
import MobileFormStep from '@/components/mobile/MobileFormStep.vue'
import AiVoiceInput from '@/components/ai/AiVoiceInput.vue'
import ModuleAFieldset from '@/components/mobile/collection/ModuleAFieldset.vue'
import ModuleBFieldset from '@/components/mobile/collection/ModuleBFieldset.vue'
import ModuleCFieldset from '@/components/mobile/collection/ModuleCFieldset.vue'
import ModuleDFieldset from '@/components/mobile/collection/ModuleDFieldset.vue'
import ModuleEFieldset from '@/components/mobile/collection/ModuleEFieldset.vue'
import ModuleFFieldset from '@/components/mobile/collection/ModuleFFieldset.vue'
import ModuleGFieldset from '@/components/mobile/collection/ModuleGFieldset.vue'
import ModuleHFieldset from '@/components/mobile/collection/ModuleHFieldset.vue'
import SubmitReviewPanel from '@/components/mobile/collection/SubmitReviewPanel.vue'

const route = useRoute()
const router = useRouter()
const censusStore = useCensusStore()
const accommodationStore = useAccommodationStore()
const offlineQueue = useOfflineQueue()
const { locating, getCurrentPosition } = useGeoLocation()
const rootRef = ref(null)

const currentStep = ref(0)
const stepLabels = ['选择', ...COLLECTION_MODULES.map(m => m.shortTitle), '提交预览']
const currentUnitId = ref(null)
const currentUnit = ref(null)
const unitSearch = ref('')
const units = ref([])
const submitting = ref(false)
const errors = ref({})
const locationInfo = computed(() => ({ longitude: form.longitude, latitude: form.latitude }))

const form = reactive({ ...COLLECTION_DEFAULT_FORM })

const draftKey = computed(() => `census_draft_${route.params.taskId}_${route.params.assignmentId || 'global'}_${currentUnitId.value || 'new'}`)

function saveLocalDraft() {
  try {
    localStorage.setItem(draftKey.value, JSON.stringify({ form: { ...form }, currentStep: currentStep.value, currentUnitId: currentUnitId.value, ts: Date.now() }))
  } catch { /* ignore */ }
}

function restoreLocalDraft(unitId) {
  const key = `census_draft_${route.params.taskId}_${route.params.assignmentId || 'global'}_${unitId || 'new'}`
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return false
    const data = JSON.parse(raw)
    Object.assign(form, normalizeRestoredForm(data.form || {}))
    if (typeof data.currentStep === 'number') currentStep.value = data.currentStep
    return true
  } catch { return false }
}

function clearLocalDraft() {
  localStorage.removeItem(draftKey.value)
}

let saveTimer = null
watch(() => ({ ...form }), () => {
  clearTimeout(saveTimer)
  saveTimer = setTimeout(saveLocalDraft, 500)
}, { deep: true })

const filteredUnits = computed(() => {
  if (!unitSearch.value) return units.value
  const kw = unitSearch.value.toLowerCase()
  return units.value.filter(u => (u.name || '').toLowerCase().includes(kw))
})

onMounted(async () => {
  const taskId = route.params.taskId
  const assignmentId = route.params.assignmentId
  await censusStore.fetchTaskDetail(taskId)

  if (assignmentId) {
    const assignment = censusStore.assignments.find(a => a.id === Number(assignmentId))
    if (assignment) {
      units.value = await db.accommodations.where('countyCode').equals(assignment.areaCode).toArray()
      if (units.value.length === 0) units.value = await db.accommodations.where('cityCode').equals(assignment.areaCode).toArray()
    }
  } else {
    const { useAuthStore } = await import('@/stores/auth')
    const authStore = useAuthStore()
    if (authStore.userRole === 'enumerator' || authStore.userRole === 'county_admin') {
      units.value = await db.accommodations.where('countyCode').equals(authStore.userAreaCode).toArray()
    } else {
      units.value = await db.accommodations.toArray()
    }
  }
})

function normalizeRestoredForm(data) {
  return {
    ...COLLECTION_DEFAULT_FORM,
    ...data,
    otaPlatforms: normalizeArray(data.otaPlatforms),
    doorPhotos: normalizeArray(data.doorPhotos),
    inspectorDoorPhotos: normalizeArray(data.inspectorDoorPhotos),
    ocrFilledFields: normalizeArray(data.ocrFilledFields),
  }
}

function selectUnit(unit) {
  currentUnitId.value = unit.id
  currentUnit.value = unit
  Object.assign(form, normalizeRestoredForm(unit))
  const restored = restoreLocalDraft(unit.id)
  if (restored) ElMessage.success('已恢复上次未完成的草稿')
  else setTimeout(() => { currentStep.value = 1 }, 200)
}

function createTempUnit() {
  currentUnitId.value = null
  currentUnit.value = null
  Object.assign(form, { ...COLLECTION_DEFAULT_FORM, name: unitSearch.value || '' })
  restoreLocalDraft(null)
  currentStep.value = 1
}

async function captureLocation() {
  try {
    const loc = await getCurrentPosition()
    Object.assign(form, loc)
    if (!form.locationAddress) form.locationAddress = loc.locationAddress
    ElMessage.success('定位已获取')
  } catch (err) {
    ElMessage.warning('定位失败，可手动填写：' + (err.message || '未知错误'))
  }
}

function appendTranscript(text) {
  if (!text) return
  form.interviewTranscript = [form.interviewTranscript, `【${new Date().toLocaleString()}】${text}`].filter(Boolean).join('\n')
}

function handleAiFields(fields) {
  const ocrFilled = new Set(normalizeArray(form.ocrFilledFields))
  Object.entries(fields || {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      form[key] = value
      ocrFilled.add(key)
    }
  })
  form.ocrFilledFields = Array.from(ocrFilled)
}

function handleInterviewReview(review) {
  if (review?.fields) handleAiFields(review.fields)
}

function validate() {
  const report = checkCollectionCompleteness(form)
  const e = {}
  report.issues.forEach(issue => { e[issue.field] = issue.message })
  errors.value = e
  return report
}

function jumpToModule(moduleKey) {
  const idx = COLLECTION_MODULES.findIndex(m => m.key === moduleKey)
  if (idx >= 0) currentStep.value = idx + 1
}

function prevStep() {
  if (currentStep.value > 0) currentStep.value--
}

function nextStep() {
  if (currentStep.value === 0 && !currentUnitId.value && !form.name) {
    ElMessage.warning('请先选择或新建采集对象')
    return
  }
  if (currentStep.value < 9) currentStep.value++
}

let touchStartX = 0
let touchStartY = 0
function onTouchStart(e) {
  if (!e.touches?.[0]) return
  touchStartX = e.touches[0].clientX
  touchStartY = e.touches[0].clientY
}
function onTouchEnd(e) {
  if (!e.changedTouches?.[0]) return
  const dx = e.changedTouches[0].clientX - touchStartX
  const dy = e.changedTouches[0].clientY - touchStartY
  if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 2) return
  if (dx < 0) nextStep()
  else prevStep()
}

async function saveDraft() {
  saveLocalDraft()
  if (currentUnitId.value) {
    offlineQueue.enqueue({ type: 'updateAccommodation', payload: { id: currentUnitId.value, data: { ...form, reviewStatus: 'draft' } } })
  }
  ElMessage.success(offlineQueue.isOnline.value ? '草稿已保存' : '已加入离线队列')
}

async function ensureUnitSaved() {
  const data = { ...form, reviewStatus: 'submitted' }
  if (currentUnitId.value) {
    await db.accommodations.update(currentUnitId.value, { ...data, updatedAt: new Date().toISOString() })
    return currentUnitId.value
  }
  const id = await accommodationStore.create(data)
  currentUnitId.value = id
  return id
}

async function handleSubmit() {
  const report = validate()
  if (!report.isComplete) {
    const step = getFirstIssueStep(report, 1)
    if (step != null) currentStep.value = step
    ElMessage.error('仍有必填或格式问题，请完成复核后再提交')
    return
  }

  const duplicate = await accommodationStore.findDuplicateCode(form.creditCode, currentUnitId.value)
  if (duplicate) {
    ElMessage.error(`信用代码已存在：${duplicate.name}`)
    currentStep.value = getModuleByField('creditCode') ? 2 : 1
    return
  }

  submitting.value = true
  try {
    const taskId = Number(route.params.taskId)
    const assignmentId = route.params.assignmentId ? Number(route.params.assignmentId) : null
    if (offlineQueue.isOnline.value) {
      const id = await ensureUnitSaved()
      if (assignmentId) await censusStore.saveRecord({ taskId, assignmentId, accommodationId: id, status: 'submitted' })
      ElMessage.success('提交成功！')
    } else {
      offlineQueue.enqueue({ type: 'updateAccommodation', payload: { id: currentUnitId.value, data: { ...form, reviewStatus: 'submitted' } } })
      if (assignmentId) offlineQueue.enqueue({ type: 'addCensusRecord', payload: { taskId, assignmentId, accommodationId: currentUnitId.value, status: 'submitted' } })
      ElMessage.success('已加入离线队列，恢复网络后自动提交')
    }
    clearLocalDraft()
    router.back()
  } catch (err) {
    ElMessage.error('提交失败：' + err.message)
  } finally {
    submitting.value = false
  }
}

const statusBanner = computed(() => {
  if (!offlineQueue.isOnline.value) return { type: 'offline', icon: 'WarningFilled', text: '当前离线 · 提交将进入队列，恢复网络后自动同步' }
  if (offlineQueue.pendingCount.value > 0) return { type: 'syncing', icon: 'Refresh', text: `正在后台同步 ${offlineQueue.pendingCount.value} 条草稿...` }
  return null
})
</script>

<style lang="scss" scoped>
.unit-item { padding: 12px; border-radius: 10px; margin-bottom: 8px; background: #f9fafc; border: 2px solid transparent; transition: all 0.2s; }
.unit-item.selected { border-color: #1a5fc5; background: #e8f0fa; }
.unit-item:active { background: #f0f2f5; }
.voice-bar { position: fixed; bottom: 76px; right: 16px; z-index: 100; display: flex; align-items: center; gap: 6px; background: #fff; padding: 8px 12px; border-radius: 24px; box-shadow: 0 2px 12px rgba(0,0,0,0.12); }
.voice-bar span { font-size: 12px; color: #909399; }
.m-input.has-error { border-color: #f56c6c; }
.m-error { color: #f56c6c; font-size: 12px; margin-top: 4px; }
.status-banner { margin: 8px 12px 0; padding: 8px 12px; border-radius: 8px; font-size: 13px; display: flex; align-items: center; gap: 8px; }
.status-banner.offline { background: #fef0f0; color: #f56c6c; }
.status-banner.syncing { background: #fdf6ec; color: #e6a23c; }
</style>
