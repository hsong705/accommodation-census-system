<template>
  <div class="m-card collection-module">
    <div class="module-title">{{ moduleInfo?.title }}</div>
    <div v-for="field in fields" :key="field.key" v-show="isVisible(field)" class="m-form-group">
      <div class="m-form-label">
        <span v-if="isRequired(field)" class="required">*</span>{{ field.label }}
        <span v-if="isOcrFilled(field.key)" class="ocr-mark">OCR/语音回填，请核对</span>
      </div>

      <PhotoCaptureField
        v-if="field.type === 'photo' || field.type === 'photos'"
        :model-value="modelValue[field.key]"
        :multiple="field.type === 'photos'"
        :location="location"
        :placeholder="field.label"
        @update:model-value="updateField(field.key, $event)"
      />

      <SignaturePad
        v-else-if="field.type === 'signature'"
        :model-value="modelValue[field.key]"
        @update:model-value="updateField(field.key, $event)"
      />

      <el-select
        v-else-if="field.type === 'select'"
        :model-value="modelValue[field.key]"
        placeholder="请选择"
        style="width: 100%;"
        size="large"
        @update:model-value="updateField(field.key, $event)"
      >
        <el-option v-for="opt in field.options || []" :key="opt.value" :label="opt.label" :value="opt.value" />
      </el-select>

      <el-checkbox-group
        v-else-if="field.type === 'checkbox'"
        :model-value="normalizeArray(modelValue[field.key])"
        class="checkbox-group"
        @update:model-value="value => updateCheckbox(field.key, value)"
      >
        <el-checkbox v-for="opt in field.options || []" :key="opt.value" :label="opt.value">
          {{ opt.label }}
        </el-checkbox>
      </el-checkbox-group>

      <textarea
        v-else-if="field.type === 'textarea'"
        :value="modelValue[field.key]"
        class="m-input textarea"
        :placeholder="field.placeholder || '请输入'"
        @input="updateField(field.key, $event.target.value)"
      />

      <input
        v-else
        :value="modelValue[field.key]"
        class="m-input"
        :type="inputType(field)"
        :placeholder="field.placeholder || '请输入'"
        @input="updateField(field.key, parseValue(field, $event.target.value))"
      />

      <div v-if="errors[field.key]" class="m-error">{{ errors[field.key] }}</div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { COLLECTION_MODULES, getFieldsByModule, isFieldRequired, normalizeArray } from '@/utils/collectionFields'
import PhotoCaptureField from './PhotoCaptureField.vue'
import SignaturePad from './SignaturePad.vue'

const props = defineProps({
  modelValue: { type: Object, required: true },
  moduleKey: { type: String, required: true },
  errors: { type: Object, default: () => ({}) },
  location: { type: Object, default: () => ({}) },
})
const emit = defineEmits(['update:modelValue'])

const fields = computed(() => getFieldsByModule(props.moduleKey))
const moduleInfo = computed(() => COLLECTION_MODULES.find(module => module.key === props.moduleKey))

function updateField(key, value) {
  emit('update:modelValue', { ...props.modelValue, [key]: value })
}

function updateCheckbox(key, value) {
  let next = value
  if (key === 'otaPlatforms' && value.includes('none') && value.length > 1) {
    next = value[value.length - 1] === 'none' ? ['none'] : value.filter(item => item !== 'none')
  }
  updateField(key, next)
}

function isRequired(field) {
  return isFieldRequired(field, props.modelValue)
}

function isVisible(field) {
  return !field.requiredWhen || field.requiredWhen(props.modelValue) || props.modelValue[field.key]
}

function isOcrFilled(key) {
  return normalizeArray(props.modelValue.ocrFilledFields).includes(key)
}

function inputType(field) {
  if (field.type === 'number') return 'number'
  if (field.type === 'date') return 'date'
  if (field.type === 'tel') return 'tel'
  return 'text'
}

function parseValue(field, value) {
  if (field.type === 'number') return value === '' ? null : Number(value)
  return value
}
</script>

<style scoped lang="scss">
.module-title { font-size: 15px; font-weight: 600; margin-bottom: 16px; }
.required { color: #f56c6c; margin-right: 2px; }
.ocr-mark { margin-left: 8px; padding: 1px 6px; border-radius: 10px; background: #ecf5ff; color: #1a5fc5; font-size: 11px; font-weight: 400; }
.textarea { min-height: 78px; resize: vertical; line-height: 1.5; padding-top: 8px; }
.checkbox-group { display: flex; flex-direction: column; gap: 4px; padding: 8px 0; }
</style>
