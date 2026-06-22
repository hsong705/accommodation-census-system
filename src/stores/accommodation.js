import { defineStore } from 'pinia'
import { ref } from 'vue'
import db from '@/db'
import { useAuthStore } from './auth'
import { inUserScope } from '@/utils/dataScope'
import { COLLECTION_DEFAULT_FORM, normalizeArray } from '@/utils/collectionFields'

function normalizeAccommodationData(data = {}) {
  const normalized = {
    ...COLLECTION_DEFAULT_FORM,
    ...data,
  }

  for (const key of ['guestSourceMarkets', 'certifications', 'specialPermits', 'ocrFilledFields']) {
    normalized[key] = JSON.stringify(normalizeArray(normalized[key]))
  }

  for (const key of ['otaPlatforms', 'doorPhotos', 'inspectorDoorPhotos']) {
    normalized[key] = normalizeArray(normalized[key])
  }

  if (!normalized.registeredName && normalized.name) normalized.registeredName = normalized.name
  if (!normalized.actualBusinessName && normalized.name) normalized.actualBusinessName = normalized.name
  if (!normalized.actualOperatingStatus && normalized.operatingStatus) normalized.actualOperatingStatus = normalized.operatingStatus
  if (!normalized.actualAddress && normalized.detailAddress) normalized.actualAddress = normalized.detailAddress
  if (!normalized.registeredAddress && normalized.detailAddress) normalized.registeredAddress = normalized.detailAddress
  if (!normalized.actualDivisionCode && normalized.divisionCode) normalized.actualDivisionCode = normalized.divisionCode
  if (!normalized.economicIndustryCode && normalized.industryCode) normalized.economicIndustryCode = normalized.industryCode
  if (!normalized.industryCategoryCode && normalized.industryCode) normalized.industryCategoryCode = normalized.industryCode
  normalized.reviewStatus = normalized.reviewStatus || 'draft'

  return normalized
}

export const useAccommodationStore = defineStore('accommodation', () => {
  const list = ref([])
  const total = ref(0)
  const currentDetail = ref(null)
  const filters = ref({
    keyword: '',
    category: '',
    cityCode: '',
    countyCode: '',
    operatingStatus: '',
    starRating: '',
  })
  const pagination = ref({ page: 1, pageSize: 20 })
  const sortConfig = ref({ field: 'createdAt', order: 'desc' })
  const loading = ref(false)

  function buildQuery() {
    const auth = useAuthStore()

    return db.accommodations.filter(item => {
      // 区域范围过滤（统一走 dataScope 工具）
      if (!inUserScope(item, auth.userRole, auth.userAreaCode)) return false

      // 关键词过滤
      if (filters.value.keyword) {
        const kw = filters.value.keyword.toLowerCase()
        if (!item.name.toLowerCase().includes(kw) && !item.creditCode.toLowerCase().includes(kw)) return false
      }

      // 类别过滤
      if (filters.value.category && item.category !== filters.value.category) return false

      // 市级过滤
      if (filters.value.cityCode && item.cityCode !== filters.value.cityCode) return false

      // 县级过滤
      if (filters.value.countyCode && item.countyCode !== filters.value.countyCode) return false

      // 经营状态过滤
      if (filters.value.operatingStatus && item.operatingStatus !== filters.value.operatingStatus) return false

      // 星级过滤
      if (filters.value.starRating && item.starRating !== Number(filters.value.starRating)) return false

      return true
    })
  }

  async function fetchList() {
    loading.value = true
    try {
      const filtered = await buildQuery().toArray()

      // 排序
      const { field, order } = sortConfig.value
      filtered.sort((a, b) => {
        const va = a[field] ?? ''
        const vb = b[field] ?? ''
        if (typeof va === 'number' && typeof vb === 'number') {
          return order === 'asc' ? va - vb : vb - va
        }
        return order === 'asc' ? String(va).localeCompare(String(vb)) : String(vb).localeCompare(String(va))
      })

      total.value = filtered.length
      const start = (pagination.value.page - 1) * pagination.value.pageSize
      list.value = filtered.slice(start, start + pagination.value.pageSize)
    } finally {
      loading.value = false
    }
  }

  async function fetchDetail(id) {
    currentDetail.value = await db.accommodations.get(Number(id))
    return currentDetail.value
  }

  async function create(data) {
    const auth = useAuthStore()
    const now = new Date().toISOString()
    const cleaned = normalizeAccommodationData(data)
    const id = await db.accommodations.add({
      ...cleaned,
      createdBy: auth.currentUser?.id,
      updatedBy: null,
      createdAt: now,
      updatedAt: now,
    })
    await logOperation('create', id, `新增住宿单位：${cleaned.name}`)
    return id
  }

  async function update(id, data) {
    const auth = useAuthStore()
    const now = new Date().toISOString()
    const cleaned = normalizeAccommodationData(data)
    await db.accommodations.update(Number(id), {
      ...cleaned,
      updatedBy: auth.currentUser?.id,
      updatedAt: now,
    })
    await logOperation('update', id, `更新住宿单位：${cleaned.name}`)
  }

  async function remove(id) {
    const item = await db.accommodations.get(Number(id))
    await db.accommodations.delete(Number(id))
    await logOperation('delete', id, `删除住宿单位：${item?.name}`)
  }

  async function batchImport(rows) {
    const auth = useAuthStore()
    const now = new Date().toISOString()
    const items = rows.map(row => ({
      ...normalizeAccommodationData(row),
      provinceCode: row.provinceCode || '530000',
      createdBy: auth.currentUser?.id,
      createdAt: now,
      updatedAt: now,
    }))
    await db.accommodations.bulkAdd(items)
    await logOperation('import', null, `批量导入${items.length}条住宿单位`)
  }

  async function findDuplicateCode(code, excludeId) {
    if (!code) return null
    const item = await db.accommodations.where('creditCode').equals(String(code).trim()).first()
    if (!item) return null
    if (excludeId && Number(item.id) === Number(excludeId)) return null
    return item
  }

  function resetFilters() {
    filters.value = { keyword: '', category: '', cityCode: '', countyCode: '', operatingStatus: '', starRating: '' }
    pagination.value.page = 1
  }

  async function logOperation(action, targetId, detail) {
    const auth = useAuthStore()
    await db.operationLogs.add({
      userId: auth.currentUser?.id,
      userName: auth.currentUser?.realName,
      action,
      module: 'accommodation',
      targetId,
      detail,
      createdAt: new Date().toISOString(),
    })
  }

  return {
    list, total, currentDetail, filters, pagination, sortConfig, loading,
    fetchList, fetchDetail, create, update, remove, batchImport, findDuplicateCode, resetFilters,
  }
})
