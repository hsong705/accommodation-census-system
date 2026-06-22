// 住宿单位类别
export const CATEGORY_OPTIONS = [
  { value: 'star_hotel', label: '星级酒店', color: '#e6a23c' },
  { value: 'non_star_hotel', label: '非星级酒店', color: '#409eff' },
  { value: 'minshuku', label: '民宿', color: '#67c23a' },
  { value: 'kezhan', label: '客栈', color: '#9b59b6' },
  { value: 'other', label: '其他', color: '#909399' },
]

// 类别映射
export const CATEGORY_MAP = Object.fromEntries(CATEGORY_OPTIONS.map(c => [c.value, c.label]))
export const CATEGORY_COLOR_MAP = Object.fromEntries(CATEGORY_OPTIONS.map(c => [c.value, c.color]))

// 经营状态
export const OPERATING_STATUS_OPTIONS = [
  { value: 'operating', label: '正常营业', type: 'success' },
  { value: 'closed', label: '停业', type: 'danger' },
  { value: 'renovating', label: '装修中', type: 'warning' },
  { value: 'suspended', label: '暂停营业', type: 'info' },
]

export const OPERATING_STATUS_MAP = Object.fromEntries(OPERATING_STATUS_OPTIONS.map(s => [s.value, s.label]))

// 证照状态
export const LICENSE_STATUS_OPTIONS = [
  { value: 'licensed', label: '已办证', type: 'success' },
  { value: 'pending', label: '办理中', type: 'warning' },
  { value: 'none', label: '未办证', type: 'danger' },
]

export const LICENSE_STATUS_MAP = Object.fromEntries(LICENSE_STATUS_OPTIONS.map(s => [s.value, s.label]))

// 经营主体类型
export const BUSINESS_TYPE_OPTIONS = [
  { value: '企业法人', label: '企业法人' },
  { value: '个体工商户', label: '个体工商户' },
  { value: '个人经营', label: '个人经营' },
]

// 星级
export const STAR_RATING_OPTIONS = [
  { value: 5, label: '五星级' },
  { value: 4, label: '四星级' },
  { value: 3, label: '三星级' },
  { value: 2, label: '二星级' },
  { value: 1, label: '一星级' },
]

// 消防验收
export const FIRE_INSPECTION_OPTIONS = [
  { value: 'passed', label: '已通过', type: 'success' },
  { value: 'pending', label: '待验收', type: 'warning' },
  { value: 'failed', label: '未通过', type: 'danger' },
]

export const FIRE_INSPECTION_MAP = Object.fromEntries(FIRE_INSPECTION_OPTIONS.map(f => [f.value, f.label]))

// 卫生许可
export const HEALTH_PERMIT_OPTIONS = [
  { value: 'valid', label: '有效', type: 'success' },
  { value: 'expired', label: '已过期', type: 'warning' },
  { value: 'none', label: '无', type: 'danger' },
]

export const HEALTH_PERMIT_MAP = Object.fromEntries(HEALTH_PERMIT_OPTIONS.map(h => [h.value, h.label]))

// 角色选项
export const ROLE_OPTIONS = [
  { value: 'super_admin', label: '超级管理员' },
  { value: 'provincial_admin', label: '省级管理员' },
  { value: 'city_admin', label: '市级管理员' },
  { value: 'county_admin', label: '县级管理员' },
  { value: 'enumerator', label: '普查员' },
  { value: 'reviewer', label: '审核员' },
]

export const ROLE_MAP = Object.fromEntries(ROLE_OPTIONS.map(r => [r.value, r.label]))

// 用户状态
export const USER_STATUS_OPTIONS = [
  { value: 'active', label: '正常', type: 'success' },
  { value: 'disabled', label: '禁用', type: 'danger' },
]

export const USER_STATUS_MAP = Object.fromEntries(USER_STATUS_OPTIONS.map(s => [s.value, s.label]))

// 普查任务状态
export const CENSUS_TASK_STATUS_OPTIONS = [
  { value: 'draft', label: '草稿', type: 'info' },
  { value: 'published', label: '已发布', type: '' },
  { value: 'in_progress', label: '进行中', type: 'warning' },
  { value: 'completed', label: '已完成', type: 'success' },
]

export const CENSUS_TASK_STATUS_MAP = Object.fromEntries(CENSUS_TASK_STATUS_OPTIONS.map(s => [s.value, s.label]))

// 普查分配状态
export const CENSUS_ASSIGNMENT_STATUS_OPTIONS = [
  { value: 'pending', label: '待填报', type: 'info' },
  { value: 'in_progress', label: '填报中', type: '' },
  { value: 'submitted', label: '已提交', type: 'warning' },
  { value: 'reviewed', label: '已审核', type: 'success' },
  { value: 'rejected', label: '已驳回', type: 'danger' },
]

export const CENSUS_ASSIGNMENT_STATUS_MAP = Object.fromEntries(CENSUS_ASSIGNMENT_STATUS_OPTIONS.map(s => [s.value, s.label]))

// 填报记录状态
export const CENSUS_RECORD_STATUS_OPTIONS = [
  { value: 'draft', label: '草稿', type: 'info' },
  { value: 'submitted', label: '已提交', type: 'warning' },
  { value: 'approved', label: '已审核', type: 'success' },
  { value: 'rejected', label: '已驳回', type: 'danger' },
]

export const CENSUS_RECORD_STATUS_MAP = Object.fromEntries(CENSUS_RECORD_STATUS_OPTIONS.map(s => [s.value, s.label]))

// 客源市场选项
export const GUEST_SOURCE_OPTIONS = ['国内散客', '国内团队', '入境散客', '入境团队', '商务客', '线上预订']

// 品牌选项
export const BRAND_OPTIONS = ['如家', '汉庭', '7天', '锦江之星', '全季', '亚朵', '希尔顿', '洲际', '万豪', '香格里拉', '悦榕庄', '松赞', '花间堂', '宛若故里']

// 证书选项
export const CERTIFICATION_OPTIONS = ['绿色饭店', '金叶级绿色饭店', '银叶级绿色饭店', '星级旅游饭店', '文化主题酒店']

// 区域级别
export const AREA_LEVEL = { 1: '省级', 2: '市级', 3: '县级' }

// 采集系统：核查类型
export const CHECK_TYPE_OPTIONS = [
  { value: 'directory_spot_check', label: '确定名录抽查' },
  { value: 'imported_directory_check', label: '导入名录核查' },
  { value: 'new_list', label: '新增名单' },
]
export const CHECK_TYPE_MAP = Object.fromEntries(CHECK_TYPE_OPTIONS.map(o => [o.value, o.label]))

// 采集系统：执照类型
export const LICENSE_TYPE_OPTIONS = [
  { value: 'has_license', label: '有营业执照或同等效力执照' },
  { value: 'no_license', label: '无营业执照或同等效力执照' },
  { value: 'other', label: '其他' },
]
export const LICENSE_TYPE_MAP = Object.fromEntries(LICENSE_TYPE_OPTIONS.map(o => [o.value, o.label]))

// 采集系统：注册/批准机关
export const APPROVAL_AUTHORITY_OPTIONS = [
  { value: 'market_supervision', label: '市场监管部门' },
  { value: 'staffing_department', label: '编制部门' },
  { value: 'civil_affairs', label: '民政部门' },
  { value: 'other', label: '其他' },
]
export const APPROVAL_AUTHORITY_MAP = Object.fromEntries(APPROVAL_AUTHORITY_OPTIONS.map(o => [o.value, o.label]))

// 采集系统：文档版经营状态
export const COLLECTION_OPERATING_STATUS_OPTIONS = [
  { value: 'operating', label: '营业', type: 'success' },
  { value: 'closed', label: '停业（歇业）', type: 'danger' },
  { value: 'preparing', label: '筹建', type: 'warning' },
  { value: 'closed_this_year', label: '当年关闭', type: 'info' },
  { value: 'bankrupt_this_year', label: '当年破产', type: 'danger' },
  { value: 'other', label: '其他', type: 'info' },
]
export const COLLECTION_OPERATING_STATUS_MAP = Object.fromEntries(COLLECTION_OPERATING_STATUS_OPTIONS.map(o => [o.value, o.label]))

// 采集系统：国有经济控股情况
export const STATE_HOLDING_OPTIONS = [
  { value: 'absolute', label: '绝对控股' },
  { value: 'relative', label: '相对控股' },
  { value: 'other', label: '其他（含非国有）' },
]
export const STATE_HOLDING_MAP = Object.fromEntries(STATE_HOLDING_OPTIONS.map(o => [o.value, o.label]))

// 采集系统：建筑物权属
export const BUILDING_OWNERSHIP_OPTIONS = [
  { value: 'owned', label: '自有' },
  { value: 'leased', label: '租赁' },
]
export const BUILDING_OWNERSHIP_MAP = Object.fromEntries(BUILDING_OWNERSHIP_OPTIONS.map(o => [o.value, o.label]))

// 采集系统：经营形式
export const OPERATION_MODE_OPTIONS = [
  { value: 'stable', label: '常年稳定经营' },
  { value: 'seasonal', label: '季节性/阶段性经营' },
  { value: 'appointment', label: '间歇/预约制经营' },
  { value: 'mixed', label: '混合型经营（常年稳定+旺季扩容）' },
  { value: 'other', label: '其他' },
]
export const OPERATION_MODE_MAP = Object.fromEntries(OPERATION_MODE_OPTIONS.map(o => [o.value, o.label]))

// 采集系统：等级评定
export const RATING_LEVEL_OPTIONS = [
  { value: 'five_star', label: '五星级' },
  { value: 'four_star', label: '四星级' },
  { value: 'three_star', label: '三星级' },
  { value: 'two_star_or_below', label: '二星级及以下' },
  { value: 'unrated', label: '未评定' },
  { value: 'other', label: '其他' },
]
export const RATING_LEVEL_MAP = Object.fromEntries(RATING_LEVEL_OPTIONS.map(o => [o.value, o.label]))

// 采集系统：调查对象类型
export const SURVEY_OBJECT_TYPE_OPTIONS = [
  { value: 'above_scale_enterprise', label: '规模以上企业' },
  { value: 'below_scale_enterprise', label: '规模以下企业' },
  { value: 'individual', label: '个体户' },
  { value: 'administrative_institution', label: '行政事业单位' },
  { value: 'non_profit', label: '民间非营利组织' },
]
export const SURVEY_OBJECT_TYPE_MAP = Object.fromEntries(SURVEY_OBJECT_TYPE_OPTIONS.map(o => [o.value, o.label]))

// 采集系统：公安旅馆治安系统接入情况
export const POLICE_SYSTEM_STATUS_OPTIONS = [
  { value: 'connected', label: '原来已接入' },
  { value: 'onsite_added', label: '现场已新增录入公安系统' },
  { value: 'not_connected', label: '还未接入公安系统' },
]
export const POLICE_SYSTEM_STATUS_MAP = Object.fromEntries(POLICE_SYSTEM_STATUS_OPTIONS.map(o => [o.value, o.label]))

export const YES_NO_OPTIONS = [
  { value: 'yes', label: '是' },
  { value: 'no', label: '否' },
]
export const YES_NO_MAP = Object.fromEntries(YES_NO_OPTIONS.map(o => [o.value, o.label]))

// 采集系统：OTA 平台
export const OTA_PLATFORM_OPTIONS = [
  { value: 'ctrip', label: '携程' },
  { value: 'meituan', label: '美团' },
  { value: 'fliggy', label: '飞猪' },
  { value: 'tongcheng', label: '同程旅行' },
  { value: 'qunar', label: '去哪儿' },
  { value: 'amap', label: '高德' },
  { value: 'other', label: '其他平台' },
  { value: 'none', label: '均未接入任何线上平台' },
]
export const OTA_PLATFORM_MAP = Object.fromEntries(OTA_PLATFORM_OPTIONS.map(o => [o.value, o.label]))
