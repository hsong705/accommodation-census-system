<template>
  <div class="photo-field">
    <div class="photo-list" v-if="photos.length">
      <div v-for="(photo, index) in photos" :key="index" class="photo-item">
        <img :src="photo.data || photo" alt="采集照片" />
        <div class="watermark">{{ photo.watermark }}</div>
        <el-button circle size="small" type="danger" class="remove" @click="removePhoto(index)">×</el-button>
      </div>
    </div>
    <label class="upload-box">
      <input type="file" accept="image/*" :capture="capture" :multiple="multiple" @change="handleChange" />
      <span>{{ photos.length ? '继续拍照/选择' : placeholder }}</span>
      <small>自动压缩并记录时间/定位水印</small>
    </label>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { ElMessage } from 'element-plus'

const props = defineProps({
  modelValue: { type: [String, Array], default: () => [] },
  multiple: { type: Boolean, default: true },
  capture: { type: String, default: 'environment' },
  location: { type: Object, default: () => ({}) },
  placeholder: { type: String, default: '拍照或从相册选择' },
})
const emit = defineEmits(['update:modelValue'])

const photos = computed(() => {
  if (props.multiple) return Array.isArray(props.modelValue) ? props.modelValue : []
  return props.modelValue ? [props.modelValue] : []
})

async function handleChange(event) {
  const files = Array.from(event.target.files || [])
  if (!files.length) return
  try {
    const next = props.multiple ? [...photos.value] : []
    for (const file of files) {
      const data = await compressImage(file)
      next.push({
        data,
        name: file.name,
        size: data.length,
        capturedAt: new Date().toISOString(),
        longitude: props.location.longitude,
        latitude: props.location.latitude,
        watermark: buildWatermark(),
      })
    }
    emit('update:modelValue', props.multiple ? next : next[0])
  } catch (err) {
    ElMessage.error('图片处理失败：' + err.message)
  } finally {
    event.target.value = ''
  }
}

function removePhoto(index) {
  const next = photos.value.filter((_, i) => i !== index)
  emit('update:modelValue', props.multiple ? next : '')
}

function buildWatermark() {
  const time = new Date().toLocaleString()
  const loc = props.location?.longitude && props.location?.latitude
    ? `${props.location.longitude}, ${props.location.latitude}`
    : '未定位'
  return `${time} · ${loc}`
}

function compressImage(file, maxWidth = 1600, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width)
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(img.width * scale)
        canvas.height = Math.round(img.height * scale)
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', quality))
      }
      img.onerror = reject
      img.src = reader.result
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}
</script>

<style scoped lang="scss">
.photo-field { display: flex; flex-direction: column; gap: 10px; }
.photo-list { display: flex; gap: 8px; overflow-x: auto; }
.photo-item { position: relative; width: 120px; height: 90px; flex: 0 0 auto; border-radius: 8px; overflow: hidden; background: #f5f7fa; }
.photo-item img { width: 100%; height: 100%; object-fit: cover; }
.watermark { position: absolute; left: 4px; right: 4px; bottom: 4px; padding: 2px 4px; border-radius: 4px; background: rgba(0,0,0,.45); color: #fff; font-size: 9px; line-height: 1.2; }
.remove { position: absolute; right: 4px; top: 4px; width: 20px; height: 20px; min-height: 20px; }
.upload-box { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; min-height: 78px; border: 1px dashed #b3c7e6; border-radius: 10px; color: #1a5fc5; background: #f7fbff; font-size: 14px; }
.upload-box input { display: none; }
.upload-box small { color: #909399; font-size: 11px; }
</style>
