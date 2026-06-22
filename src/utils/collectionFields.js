import {
  CHECK_TYPE_OPTIONS,
  LICENSE_TYPE_OPTIONS,
  APPROVAL_AUTHORITY_OPTIONS,
  COLLECTION_OPERATING_STATUS_OPTIONS,
  STATE_HOLDING_OPTIONS,
  BUILDING_OWNERSHIP_OPTIONS,
  OPERATION_MODE_OPTIONS,
  RATING_LEVEL_OPTIONS,
  SURVEY_OBJECT_TYPE_OPTIONS,
  POLICE_SYSTEM_STATUS_OPTIONS,
  YES_NO_OPTIONS,
  OTA_PLATFORM_OPTIONS,
} from './constants'

export const COLLECTION_MODULES = [
  { key: 'A', title: '定位和背景', shortTitle: '定位背景' },
  { key: 'B', title: '工商信息', shortTitle: '工商信息' },
  { key: 'C', title: '实际经营情况', shortTitle: '实际经营' },
  { key: 'D', title: '行业与经济属性', shortTitle: '行业经济' },
  { key: 'E', title: '治安与管理系统', shortTitle: '治安管理' },
  { key: 'F', title: '经营信息', shortTitle: '经营信息' },
  { key: 'G', title: '线上平台（OTA）', shortTitle: 'OTA平台' },
  { key: 'H', title: '现场留痕与签字', shortTitle: '留痕签字' },
]

export const COLLECTION_FIELD_GROUPS = [
  {
    module: 'A',
    fields: [
      { key: 'locationAddress', label: '当前位置描述', type: 'text', required: true, source: 'location', placeholder: '定位后自动填写，可手动修正' },
      { key: 'longitude', label: '经度', type: 'number', required: true, source: 'location' },
      { key: 'latitude', label: '纬度', type: 'number', required: true, source: 'location' },
      { key: 'locationAccuracy', label: '定位精度(米)', type: 'number', required: false, source: 'location' },
      { key: 'name', label: '单位名称', type: 'text', required: true, source: 'voice', placeholder: '请输入或语音识别单位名称' },
      { key: 'checkType', label: '核查类型', type: 'select', required: true, options: CHECK_TYPE_OPTIONS },
      { key: 'licenseType', label: '执照类型', type: 'select', required: true, options: LICENSE_TYPE_OPTIONS },
      { key: 'sourceName', label: '名录来源', type: 'text', required: false, placeholder: '如：导入名录、现场新增' },
    ],
  },
  {
    module: 'B',
    fields: [
      { key: 'businessLicensePhoto', label: '营业执照或同等效力照片', type: 'photo', required: true, source: 'photo' },
      { key: 'registeredName', label: '注册单位名称', type: 'text', required: true, source: 'ocr', maxLength: 100 },
      { key: 'creditCode', label: '统一社会信用代码/组织机构代码', type: 'text', required: true, source: 'ocr', placeholder: '18位信用代码或9位组织机构代码' },
      { key: 'approvalAuthority', label: '注册/批准机关名称', type: 'select', required: true, options: APPROVAL_AUTHORITY_OPTIONS },
      { key: 'approvalAuthorityOther', label: '其他批准机关', type: 'text', requiredWhen: form => form.approvalAuthority === 'other', maxLength: 100 },
      { key: 'registrationDate', label: '工商登记时间', type: 'date', required: true, source: 'ocr' },
      { key: 'operatingStatus', label: '当前经营状态', type: 'select', required: true, options: COLLECTION_OPERATING_STATUS_OPTIONS },
      { key: 'registeredAddress', label: '注册地址', type: 'textarea', required: true, source: 'ocr', maxLength: 200 },
      { key: 'divisionCode', label: '区划代码（12位）', type: 'text', required: true, source: 'location', placeholder: '12位数字' },
      { key: 'legalRepresentative', label: '法定代表人姓名', type: 'text', required: true, source: 'ocr' },
      { key: 'legalPhone', label: '法定代表人手机号', type: 'tel', required: true, placeholder: '11位手机号' },
    ],
  },
  {
    module: 'C',
    fields: [
      { key: 'actualBusinessName', label: '经营单位名称', type: 'text', required: true, maxLength: 100 },
      { key: 'actualOperatingStatus', label: '当前经营状态', type: 'select', required: true, options: COLLECTION_OPERATING_STATUS_OPTIONS },
      { key: 'actualAddress', label: '实际经营地址', type: 'textarea', required: true, maxLength: 200 },
      { key: 'actualDivisionCode', label: '区划代码（12位）', type: 'text', required: true, placeholder: '12位数字' },
      { key: 'contactName', label: '联系人姓名', type: 'text' },
      { key: 'contactPhone', label: '联系人手机号', type: 'tel', placeholder: '11位手机号' },
      { key: 'industryCode', label: '行业代码', type: 'text', required: true, placeholder: '4位数字代码' },
      { key: 'stateHoldingType', label: '国有经济控股情况', type: 'select', required: true, options: STATE_HOLDING_OPTIONS },
    ],
  },
  {
    module: 'D',
    fields: [
      { key: 'economicIndustryCode', label: '行业代码', type: 'text', required: true, placeholder: '4位数字代码' },
      { key: 'economicStateHoldingType', label: '国有经济控股情况', type: 'select', required: true, options: STATE_HOLDING_OPTIONS },
    ],
  },
  {
    module: 'E',
    fields: [
      { key: 'policeSystemStatus', label: '是否接入公安旅馆治安系统', type: 'select', required: true, options: POLICE_SYSTEM_STATUS_OPTIONS },
      { key: 'policeSystemReason', label: '之前未接入公安系统的具体原因', type: 'textarea', requiredWhen: form => ['onsite_added', 'not_connected'].includes(form.policeSystemStatus), maxLength: 200 },
      { key: 'isCultureTourismDirectory', label: '是否为原文旅系统管理名录', type: 'select', required: true, options: YES_NO_OPTIONS },
    ],
  },
  {
    module: 'F',
    fields: [
      { key: 'buildingOwnership', label: '建筑物权属', type: 'select', required: true, options: BUILDING_OWNERSHIP_OPTIONS },
      { key: 'operationMode', label: '经营形式', type: 'select', required: true, options: OPERATION_MODE_OPTIONS },
      { key: 'operationModeRemark', label: '经营形式备注', type: 'textarea', requiredWhen: form => ['seasonal', 'appointment', 'mixed', 'other'].includes(form.operationMode), placeholder: '如：旺季7-8月经营' },
      { key: 'industryCategoryCode', label: '行业类别代码', type: 'text', required: true, placeholder: '4位数字代码' },
      { key: 'isStarIndustryCode', label: '是否为标*行业代码', type: 'select', required: true, options: YES_NO_OPTIONS },
      { key: 'ratingLevel', label: '等级评定', type: 'select', required: true, options: RATING_LEVEL_OPTIONS },
      { key: 'rooms', label: '客房数', type: 'number', required: true, min: 0 },
      { key: 'beds', label: '床位数', type: 'number', required: true, min: 0 },
      { key: 'staffCount', label: '从业人员数', type: 'number', required: true, min: 0 },
      { key: 'surveyObjectType', label: '调查对象类型', type: 'select', required: true, options: SURVEY_OBJECT_TYPE_OPTIONS },
    ],
  },
  {
    module: 'G',
    fields: [
      { key: 'otaPlatforms', label: '在哪些 OTA 平台上线', type: 'checkbox', required: true, options: OTA_PLATFORM_OPTIONS },
      { key: 'otaOtherPlatform', label: '其他平台名称', type: 'text', requiredWhen: form => normalizeArray(form.otaPlatforms).includes('other') },
    ],
  },
  {
    module: 'H',
    fields: [
      { key: 'managerSignature', label: '住宿单位负责人签字', type: 'signature', required: true },
      { key: 'doorPhotos', label: '住宿单位门头照', type: 'photos', required: true },
      { key: 'inspectorDoorPhotos', label: '核查人员与门头合影', type: 'photos', required: true },
      { key: 'interviewTranscript', label: '语音访谈记录', type: 'textarea', required: false, placeholder: '语音访谈会自动追加到这里' },
    ],
  },
]

export const COLLECTION_FIELDS = COLLECTION_FIELD_GROUPS.flatMap(group =>
  group.fields.map(field => ({ ...field, module: group.module }))
)

export const COLLECTION_FIELD_MAP = Object.fromEntries(COLLECTION_FIELDS.map(field => [field.key, field]))

export const COLLECTION_FIELD_LABEL_MAP = Object.fromEntries(COLLECTION_FIELDS.map(field => [field.key, field.label]))

export const COLLECTION_DEFAULT_FORM = {
  name: '',
  category: '',
  provinceCode: '530000',
  cityCode: '',
  countyCode: '',
  detailAddress: '',
  businessType: '',
  licenseStatus: '',
  openDate: '',
  operatingStatus: 'operating',
  rooms: 0,
  beds: 0,
  floorArea: 0,
  hasDining: false,
  hasConference: false,
  hasParking: false,
  hasPool: false,
  hasGym: false,
  hasAccessibility: false,
  fireSafetyCertified: false,
  occupancyRate: 0,
  adr: 0,
  revpar: 0,
  annualRevenue: 0,
  staffCount: 0,
  guestSourceMarkets: '[]',
  starRating: null,
  brandAffiliation: '',
  onlineRating: 0,
  complaintCount: 0,
  certifications: '[]',
  specialPermits: '[]',
  fireInspection: '',
  healthPermit: '',
  safetyIncidents: 0,
  hasEmergencyPlan: false,
  longitude: null,
  latitude: null,
  locationAccuracy: null,
  locationAddress: '',
  locationCapturedAt: '',
  checkType: '',
  licenseType: '',
  sourceName: '',
  businessLicensePhoto: '',
  registeredName: '',
  approvalAuthority: '',
  approvalAuthorityOther: '',
  registrationDate: '',
  registeredAddress: '',
  divisionCode: '',
  legalRepresentative: '',
  legalPhone: '',
  actualBusinessName: '',
  actualOperatingStatus: 'operating',
  actualAddress: '',
  actualDivisionCode: '',
  contactName: '',
  contactPhone: '',
  industryCode: '',
  stateHoldingType: '',
  economicIndustryCode: '',
  economicStateHoldingType: '',
  buildingOwnership: '',
  operationMode: '',
  operationModeRemark: '',
  industryCategoryCode: '',
  isStarIndustryCode: '',
  ratingLevel: '',
  surveyObjectType: '',
  policeSystemStatus: '',
  policeSystemReason: '',
  isCultureTourismDirectory: '',
  otaPlatforms: [],
  otaOtherPlatform: '',
  doorPhotos: [],
  inspectorDoorPhotos: [],
  managerSignature: '',
  interviewTranscript: '',
  ocrFilledFields: [],
  reviewStatus: 'draft',
  sourceType: '',
}

export function getFieldsByModule(moduleKey) {
  return COLLECTION_FIELD_GROUPS.find(group => group.module === moduleKey)?.fields || []
}

export function getModuleByField(fieldKey) {
  return COLLECTION_FIELD_MAP[fieldKey]?.module || null
}

export function normalizeArray(value) {
  if (Array.isArray(value)) return value
  if (!value) return []
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value)
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return value.split(',').map(item => item.trim()).filter(Boolean)
    }
  }
  return []
}

export function isFieldRequired(field, form) {
  if (field.required) return true
  if (typeof field.requiredWhen === 'function') return !!field.requiredWhen(form || {})
  return false
}
