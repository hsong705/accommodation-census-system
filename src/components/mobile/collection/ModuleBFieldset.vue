<template><GenericModuleFieldset module-key="B" v-bind="$props" @update:model-value="$emit('update:modelValue', $event)" /></template>
<script setup>
import GenericModuleFieldset from './GenericModuleFieldset.vue'
defineProps({ modelValue: Object, errors: Object, location: Object })
defineEmits(['update:modelValue'])
</script>
