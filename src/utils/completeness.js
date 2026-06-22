import {
  COLLECTION_FIELDS,
  COLLECTION_FIELD_LABEL_MAP,
  COLLECTION_MODULES,
  getModuleByField,
  isFieldRequired,
  normalizeArray,
} from './collectionFields'

function isEmptyValue(value, field) {
  if (field?.type === 'photo' || field?.type === 'signature') return !value
  if (field?.type === 'photos' || field?.type === 'checkbox') return normalizeArray(value).length === 0
  return value === '' || value === null || value === undefined
}

function addIssue(list, field, message, severity = 'error') {
  list.push({
    field: field.key,
    label: field.label,
    module: field.module,
    moduleTitle: COLLECTION_MODULES.find(m => m.key === field.module)?.title || field.module,
    severity,
    message,
  })
}

export function checkCollectionCompleteness(form = {}) {
  const missingRequired = []
  const formatIssues = []
  const warnings = []
  let requiredCount = 0
  let completedRequired = 0

  for (const field of COLLECTION_FIELDS) {
    const required = isFieldRequired(field, form)
    const value = form[field.key]
    if (required) {
      requiredCount++
      if (isEmptyValue(value, field)) {
        addIssue(missingRequired, field, `${field.label}为必填项`)
      } else {
        completedRequired++
      }
    }
  }

  const codeFields = ['divisionCode', 'actualDivisionCode']
  for (const key of codeFields) {
    if (form[key] && !/^\d{12}$/.test(String(form[key]))) {
      addIssue(formatIssues, fieldOf(key), `${COLLECTION_FIELD_LABEL_MAP[key]}必须为12位数字`)
    }
  }

  const industryCodeFields = ['industryCode', 'economicIndustryCode', 'industryCategoryCode']
  for (const key of industryCodeFields) {
    if (form[key] && !/^\d{4}$/.test(String(form[key]))) {
      addIssue(formatIssues, fieldOf(key), `${COLLECTION_FIELD_LABEL_MAP[key]}必须为4位数字代码`)
    }
  }

  if (form.creditCode && !/^([0-9A-Z]{18}|[0-9A-Z]{9})$/.test(String(form.creditCode))) {
    addIssue(formatIssues, fieldOf('creditCode'), '统一社会信用代码应为18位，组织机构代码应为9位')
  }

  for (const key of ['legalPhone', 'contactPhone']) {
    if (form[key] && !/^1[3-9]\d{9}$/.test(String(form[key]))) {
      addIssue(formatIssues, fieldOf(key), `${COLLECTION_FIELD_LABEL_MAP[key]}格式不正确`)
    }
  }

  if (form.registrationDate) {
    const registration = new Date(form.registrationDate)
    const today = new Date()
    if (!Number.isNaN(registration.getTime()) && registration > today) {
      addIssue(formatIssues, fieldOf('registrationDate'), '工商登记时间不得晚于采集日期')
    }
  }

  const ota = normalizeArray(form.otaPlatforms)
  if (ota.includes('none') && ota.length > 1) {
    addIssue(formatIssues, fieldOf('otaPlatforms'), '选择“均未接入任何线上平台”时不能同时选择其他平台')
  }

  if (form.locationAccuracy && Number(form.locationAccuracy) > 10) {
    addIssue(warnings, fieldOf('locationAccuracy'), `定位精度为${form.locationAccuracy}米，超过建议误差≤10米`, 'warning')
  }

  const allIssues = [...missingRequired, ...formatIssues, ...warnings]
  return {
    missingRequired,
    conditionalMissing: missingRequired.filter(issue => !COLLECTION_FIELDS.find(f => f.key === issue.field)?.required),
    formatIssues,
    warnings,
    issues: allIssues,
    completionRate: requiredCount ? Math.round(completedRequired / requiredCount * 100) : 100,
    requiredCount,
    completedRequired,
    isComplete: missingRequired.length === 0 && formatIssues.length === 0,
  }
}

export function getFirstIssueStep(report, stepOffset = 1) {
  const first = report?.issues?.[0]
  if (!first?.field) return null
  const moduleKey = getModuleByField(first.field)
  const moduleIndex = COLLECTION_MODULES.findIndex(module => module.key === moduleKey)
  return moduleIndex >= 0 ? moduleIndex + stepOffset : null
}

function fieldOf(key) {
  return {
    key,
    label: COLLECTION_FIELD_LABEL_MAP[key] || key,
    module: getModuleByField(key),
  }
}
