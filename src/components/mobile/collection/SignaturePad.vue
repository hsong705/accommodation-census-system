<template>
  <div class="signature-pad">
    <div v-if="modelValue" class="signature-preview">
      <img :src="modelValue" alt="签名" />
    </div>
    <canvas
      ref="canvasRef"
      width="320"
      height="160"
      @pointerdown="startDraw"
      @pointermove="draw"
      @pointerup="endDraw"
      @pointerleave="endDraw"
    />
    <div class="actions">
      <el-button size="small" @click="clear">重新签名</el-button>
      <el-button size="small" type="primary" @click="save">保存签名</el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'

const props = defineProps({ modelValue: { type: String, default: '' } })
const emit = defineEmits(['update:modelValue'])
const canvasRef = ref(null)
let drawing = false
let ctx = null

onMounted(() => {
  ctx = canvasRef.value.getContext('2d')
  ctx.lineWidth = 3
  ctx.lineCap = 'round'
  ctx.strokeStyle = '#303133'
  clearCanvasOnly()
})

function point(event) {
  const rect = canvasRef.value.getBoundingClientRect()
  return {
    x: (event.clientX - rect.left) * (canvasRef.value.width / rect.width),
    y: (event.clientY - rect.top) * (canvasRef.value.height / rect.height),
  }
}

function startDraw(event) {
  drawing = true
  canvasRef.value.setPointerCapture?.(event.pointerId)
  const p = point(event)
  ctx.beginPath()
  ctx.moveTo(p.x, p.y)
}

function draw(event) {
  if (!drawing) return
  const p = point(event)
  ctx.lineTo(p.x, p.y)
  ctx.stroke()
}

function endDraw() {
  drawing = false
}

function clearCanvasOnly() {
  if (!ctx) return
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, canvasRef.value.width, canvasRef.value.height)
}

function clear() {
  clearCanvasOnly()
  emit('update:modelValue', '')
}

function save() {
  emit('update:modelValue', canvasRef.value.toDataURL('image/png'))
  ElMessage.success('签名已保存')
}
</script>

<style scoped lang="scss">
.signature-pad { display: flex; flex-direction: column; gap: 8px; }
canvas { width: 100%; height: 160px; border: 1px solid #dcdfe6; border-radius: 10px; background: #fff; touch-action: none; }
.signature-preview { padding: 8px; border: 1px solid #e4e7ed; border-radius: 8px; background: #fafafa; }
.signature-preview img { max-width: 100%; height: 80px; object-fit: contain; }
.actions { display: flex; justify-content: flex-end; gap: 8px; }
</style>
