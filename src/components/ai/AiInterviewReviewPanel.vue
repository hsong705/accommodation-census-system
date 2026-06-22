<template>
  <el-card shadow="never" class="interview-review">
    <template #header>
      <div class="header">
        <span>语音访谈复核</span>
        <el-button size="small" type="primary" :loading="loading" @click="runReview">复核访谈内容</el-button>
      </div>
    </template>

    <el-empty v-if="!transcript" description="暂无语音访谈记录" :image-size="64" />
    <template v-else>
      <el-input :model-value="transcript" type="textarea" :rows="4" readonly />
      <div v-if="review" class="review-body">
        <el-progress :percentage="review.completionRate || 0" />
        <div v-if="review.questions?.length" class="section">
          <strong>建议追问</strong>
          <ol><li v-for="q in review.questions" :key="q">{{ q }}</li></ol>
        </div>
        <div v-if="review.issues?.length" class="section">
          <strong>复核问题</strong>
          <ul><li v-for="issue in review.issues" :key="issue.field + issue.message">{{ issue.label || issue.field }}：{{ issue.message }}</li></ul>
        </div>
        <el-button v-if="Object.keys(review.fields || {}).length" size="small" type="success" @click="$emit('apply-fields', review.fields)">
          一键回填识别字段
        </el-button>
      </div>
    </template>
  </el-card>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { dataEntry } from '@/ai'

const props = defineProps({
  transcript: { type: String, default: '' },
  formData: { type: Object, required: true },
})
defineEmits(['apply-fields'])

const loading = ref(false)
const review = ref(null)

async function runReview() {
  if (!props.transcript) return
  loading.value = true
  try {
    review.value = await dataEntry.reviewInterviewRecord({ transcript: props.transcript, formData: props.formData })
  } catch (err) {
    ElMessage.error('访谈复核失败：' + err.message)
  } finally {
    loading.value = false
  }
}
</script>

<style scoped lang="scss">
.header { display: flex; align-items: center; justify-content: space-between; }
.review-body { margin-top: 12px; display: flex; flex-direction: column; gap: 12px; }
.section { font-size: 13px; color: #606266; }
ol, ul { margin: 6px 0 0; padding-left: 18px; }
</style>
