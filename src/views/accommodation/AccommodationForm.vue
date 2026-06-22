<template>
  <div class="page-container">
    <el-page-header @back="router.push('/accommodation')" :title="'返回列表'">
      <template #content>
        <span class="page-title">{{ isEdit ? '编辑住宿单位' : '新增住宿单位' }}</span>
      </template>
    </el-page-header>

    <!-- AI 工具栏 -->
    <el-card shadow="never" style="margin-top: 16px; background: linear-gradient(135deg, #e8f0fa, #f0f5fb);">
      <div style="display: flex; align-items: center; gap: 12px;">
        <el-icon :size="20" color="#1a5fc5"><MagicStick /></el-icon>
        <span style="font-weight: 600; color: #1a5fc5;">AI 辅助填报</span>
        <AiVoiceInput @fields-extracted="handleAiFields" />
        <AiPhotoExtract @extracted="handleAiFields" />
        <span style="color: #909399; font-size: 13px; margin-left: auto;">
          💡 说出或上传照片，AI 自动填表
        </span>
      </div>
    </el-card>

    <!-- 异常检测 -->
    <AiAnomalyAlert :form-data="form" @fix="handleFix" style="margin-top: 12px;" />

    <el-form ref="formRef" :model="form" :rules="rules" label-width="130px" style="margin-top: 16px;">
      <BasicInfoForm v-model="form" />
      <ScaleFacilitiesForm v-model="form" style="margin-top: 16px;" />
      <BusinessMetricsForm v-model="form" style="margin-top: 16px;" />
      <QualityBrandForm v-model="form" style="margin-top: 16px;" />
      <ComplianceSafetyForm v-model="form" style="margin-top: 16px;" />

      <el-card header="采集字段与访谈复核" shadow="never" style="margin-top: 16px;">
        <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 12px;">
          <AiVoiceInput mode="interview" continuous show-transcript @fields-extracted="handleAiFields" @transcript-captured="appendTranscript" />
          <span style="color: #909399; font-size: 13px;">手机访谈内容会自动追加为普查记录，并尝试回填字段</span>
        </div>
        <AiInterviewReviewPanel :transcript="form.interviewTranscript" :form-data="form" @apply-fields="handleAiFields" style="margin-bottom: 16px;" />
        <el-collapse>
          <el-collapse-item v-for="module in collectionModules" :key="module.key" :title="module.title" :name="module.key">
            <el-row :gutter="16">
              <el-col v-for="field in fieldsByModule(module.key)" :key="field.key" :span="field.type === 'textarea' ? 24 : 12">
                <el-form-item :label="field.label" :prop="field.key">
                  <el-select v-if="field.type === 'select'" v-model="form[field.key]" placeholder="请选择" style="width: 100%;">
                    <el-option v-for="opt in field.options || []" :key="opt.value" :label="opt.label" :value="opt.value" />
                  </el-select>
                  <el-checkbox-group v-else-if="field.type === 'checkbox'" v-model="form[field.key]">
                    <el-checkbox v-for="opt in field.options || []" :key="opt.value" :label="opt.value">{{ opt.label }}</el-checkbox>
                  </el-checkbox-group>
                  <el-input v-else-if="field.type === 'textarea'" v-model="form[field.key]" type="textarea" :rows="2" />
                  <el-input v-else-if="['photo', 'photos', 'signature'].includes(field.type)" :model-value="mediaSummary(form[field.key], field)" readonly />
                  <el-input v-else v-model="form[field.key]" :type="field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : 'text'" />
                </el-form-item>
              </el-col>
            </el-row>
          </el-collapse-item>
        </el-collapse>
      </el-card>

      <div style="margin-top: 20px; text-align: center;">
        <el-button @click="router.push('/accommodation')">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">
          {{ isEdit ? '保存修改' : '提交' }}
        </el-button>
      </div>
    </el-form>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAccommodationStore } from '@/stores/accommodation'
import { ElMessage } from 'element-plus'
import { validateCreditCode } from '@/utils/validators'
import BasicInfoForm from '@/components/accommodation/BasicInfoForm.vue'
import ScaleFacilitiesForm from '@/components/accommodation/ScaleFacilitiesForm.vue'
import BusinessMetricsForm from '@/components/accommodation/BusinessMetricsForm.vue'
import QualityBrandForm from '@/components/accommodation/QualityBrandForm.vue'
import ComplianceSafetyForm from '@/components/accommodation/ComplianceSafetyForm.vue'
import AiVoiceInput from '@/components/ai/AiVoiceInput.vue'
import AiPhotoExtract from '@/components/ai/AiPhotoExtract.vue'
import AiAnomalyAlert from '@/components/ai/AiAnomalyAlert.vue'
import AiInterviewReviewPanel from '@/components/ai/AiInterviewReviewPanel.vue'
import { COLLECTION_DEFAULT_FORM, COLLECTION_MODULES, getFieldsByModule, normalizeArray } from '@/utils/collectionFields'

const route = useRoute()
const router = useRouter()
const store = useAccommodationStore()

const isEdit = computed(() => !!route.params.id)
const formRef = ref(null)
const submitting = ref(false)

const defaultForm = { ...COLLECTION_DEFAULT_FORM }
const collectionModules = COLLECTION_MODULES

const form = reactive({ ...defaultForm })
const fieldsByModule = getFieldsByModule

const rules = {
  name: [{ required: true, message: '请输入单位名称', trigger: 'blur' }],
  category: [{ required: true, message: '请选择类别', trigger: 'change' }],
  creditCode: [{ validator: validateCreditCode, trigger: 'blur' }],
  operatingStatus: [{ required: true, message: '请选择经营状态', trigger: 'change' }],
}

onMounted(async () => {
  if (isEdit.value) {
    const detail = await store.fetchDetail(route.params.id)
    if (detail) {
      Object.assign(form, detail)
    }
  }
})

function appendTranscript(text) {
  if (!text) return
  form.interviewTranscript = [form.interviewTranscript, `【${new Date().toLocaleString()}】${text}`].filter(Boolean).join('\n')
}

function mediaSummary(value, field) {
  if (field.type === 'photos') return `${normalizeArray(value).length} 张`
  if (field.type === 'photo') return value ? '已上传' : '未上传'
  if (field.type === 'signature') return value ? '已签名' : '未签名'
  return ''
}

// AI 字段填充
function handleAiFields(fields) {
  Object.entries(fields).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      form[key] = value
    }
  })
}

// AI 一键修正
function handleFix({ field, value }) {
  form[field] = value
  ElMessage.success(`已修正 ${field}`)
}

async function handleSubmit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  submitting.value = true
  try {
    if (isEdit.value) {
      await store.update(route.params.id, { ...form })
      ElMessage.success('修改成功')
    } else {
      await store.create({ ...form })
      ElMessage.success('新增成功')
    }
    router.push('/accommodation')
  } finally {
    submitting.value = false
  }
}
</script>
