<template>
  <div class="m-card submit-review">
    <div class="review-header">
      <div>
        <div class="title">提交预览与内容复核</div>
        <div class="sub">提交前请核对必填项、条件项和语音访谈提取内容</div>
      </div>
      <el-progress type="circle" :percentage="report.completionRate" :width="64" />
    </div>

    <el-alert
      v-if="report.isComplete"
      type="success"
      title="必填信息已完整，可以提交"
      :closable="false"
      show-icon
      style="margin-bottom: 12px;"
    />
    <el-alert
      v-else
      type="warning"
      :title="`仍有 ${report.missingRequired.length + report.formatIssues.length} 项需要复核`"
      :closable="false"
      show-icon
      style="margin-bottom: 12px;"
    />

    <div v-if="report.issues.length" class="issue-list">
      <div v-for="issue in report.issues" :key="issue.field + issue.message" class="issue-item" @click="$emit('jump', issue.module)">
        <strong>{{ issue.moduleTitle }}</strong>
        <span>{{ issue.message }}</span>
      </div>
    </div>

    <el-collapse>
      <el-collapse-item v-for="module in modules" :key="module.key" :title="module.title" :name="module.key">
        <div v-for="field in fieldsByModule(module.key)" :key="field.key" class="preview-row">
          <span>{{ field.label }}</span>
          <em>{{ displayValue(formData[field.key], field) }}</em>
        </div>
      </el-collapse-item>
    </el-collapse>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { COLLECTION_MODULES, getFieldsByModule, normalizeArray } from '@/utils/collectionFields'
import { checkCollectionCompleteness } from '@/utils/completeness'

const props = defineProps({ formData: { type: Object, required: true } })
defineEmits(['jump'])

const modules = COLLECTION_MODULES
const report = computed(() => checkCollectionCompleteness(props.formData))

function fieldsByModule(moduleKey) {
  return getFieldsByModule(moduleKey)
}

function displayValue(value, field) {
  if (field.type === 'photos') return `${normalizeArray(value).length} 张`
  if (field.type === 'photo') return value ? '已上传' : '未上传'
  if (field.type === 'signature') return value ? '已签名' : '未签名'
  if (field.type === 'checkbox') {
    const map = Object.fromEntries((field.options || []).map(o => [o.value, o.label]))
    return normalizeArray(value).map(v => map[v] || v).join('、') || '未填写'
  }
  if (field.type === 'select') {
    return (field.options || []).find(o => o.value === value)?.label || value || '未填写'
  }
  return value === null || value === undefined || value === '' ? '未填写' : String(value)
}
</script>

<style scoped lang="scss">
.review-header { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 12px; }
.title { font-size: 16px; font-weight: 700; }
.sub { margin-top: 4px; font-size: 12px; color: #909399; }
.issue-list { display: flex; flex-direction: column; gap: 8px; margin-bottom: 12px; }
.issue-item { padding: 8px 10px; border-radius: 8px; background: #fff7e6; color: #b26b00; font-size: 13px; display: flex; flex-direction: column; gap: 2px; }
.preview-row { display: flex; justify-content: space-between; gap: 12px; padding: 7px 0; border-bottom: 1px solid #f0f2f5; font-size: 13px; }
.preview-row span { color: #606266; }
.preview-row em { max-width: 55%; text-align: right; color: #303133; font-style: normal; word-break: break-all; }
</style>
