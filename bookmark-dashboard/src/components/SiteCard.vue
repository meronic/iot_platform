<template>
  <div
    draggable="true"
    @dragstart="handleDragStart"
    @click="$emit('select')"
    class="relative group bg-white rounded-xl border cursor-pointer transition-all duration-150 overflow-hidden"
    :class="active
      ? 'border-blue-400 shadow-md ring-2 ring-blue-100'
      : 'border-gray-200 hover:border-gray-300 hover:shadow-sm'"
  >
    <!-- 선택 인디케이터 -->
    <div v-if="active" class="absolute left-0 top-0 bottom-0 w-1 bg-blue-500 rounded-l-xl pointer-events-none"></div>

    <!-- 헤더: 파비콘 + 카테고리 + 액션 -->
    <div class="flex items-center justify-between pl-4 pr-3 pt-3 pb-2">
      <div class="flex items-center gap-2 min-w-0">
        <img :src="faviconUrl" class="w-4 h-4 rounded shrink-0"
          @error="e => e.target.style.display = 'none'" loading="lazy" />
        <span class="text-xs px-2 py-0.5 rounded-full font-medium shrink-0" :class="badgeClass">
          {{ bm.category }}
        </span>
      </div>
      <div class="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity ml-2 shrink-0" @click.stop>
        <a :href="bm.url" target="_blank" rel="noopener noreferrer"
          class="w-6 h-6 flex items-center justify-center text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded transition-colors text-xs" title="열기">↗</a>
        <button @click="$emit('delete')"
          class="w-6 h-6 flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors text-sm" title="삭제">&times;</button>
      </div>
    </div>

    <!-- 사이트명 + URL -->
    <div class="px-4 pb-2">
      <h3 class="text-sm font-semibold text-gray-800 line-clamp-2 leading-snug">{{ bm.name }}</h3>
      <p class="text-xs text-gray-400 mt-0.5 truncate">{{ displayUrl }}</p>
    </div>

    <!-- 메타 정보 -->
    <div class="px-4 pb-3 pt-2.5 border-t border-gray-100 bg-gray-50/50">
      <div class="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
        <div class="flex items-center gap-1.5 min-w-0">
          <span class="shrink-0 text-blue-400">📅</span>
          <dt class="text-gray-400 shrink-0">연도</dt>
          <dd class="ml-0.5 font-semibold truncate" :class="bm.builtYear ? 'text-gray-800' : 'text-gray-300'">{{ bm.builtYear || '—' }}</dd>
        </div>
        <div class="flex items-center gap-1.5 min-w-0">
          <span class="shrink-0 text-orange-400">🔧</span>
          <dt class="text-gray-400 shrink-0">구축</dt>
          <dd class="ml-0.5 font-semibold truncate" :class="bm.builder ? 'text-gray-800' : 'text-gray-300'">{{ bm.builder || '—' }}</dd>
        </div>
        <div class="flex items-center gap-1.5 min-w-0">
          <span class="shrink-0 text-green-500">👤</span>
          <dt class="text-gray-400 shrink-0">직영</dt>
          <dd class="ml-0.5 font-semibold truncate" :class="bm.manager ? 'text-gray-800' : 'text-gray-300'">{{ bm.manager || '—' }}</dd>
        </div>
        <div class="flex items-center gap-1.5 min-w-0">
          <span class="shrink-0 text-purple-400">🤝</span>
          <dt class="text-gray-400 shrink-0">업체</dt>
          <dd class="ml-0.5 font-semibold truncate" :class="bm.managerVendor ? 'text-gray-800' : 'text-gray-300'">{{ bm.managerVendor || '—' }}</dd>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { store } from '../store.js'

const props = defineProps({
  bm:     { type: Object, required: true },
  active: { type: Boolean, default: false },
})
defineEmits(['select', 'delete'])

const faviconUrl = computed(() => {
  try {
    const u = new URL(props.bm.url)
    return `${u.protocol}//${u.host}/favicon.ico`
  } catch { return '' }
})

const displayUrl = computed(() => {
  try {
    const u = new URL(props.bm.url)
    return u.host + (u.pathname !== '/' ? u.pathname : '')
  } catch { return props.bm.url }
})

const COLOR_CLASSES = [
  'bg-blue-100 text-blue-700', 'bg-green-100 text-green-700',
  'bg-purple-100 text-purple-700', 'bg-orange-100 text-orange-700',
  'bg-pink-100 text-pink-700', 'bg-cyan-100 text-cyan-700',
  'bg-yellow-100 text-yellow-700', 'bg-red-100 text-red-700',
  'bg-indigo-100 text-indigo-700', 'bg-teal-100 text-teal-700',
]
const badgeClass = computed(() => {
  const cats = store.getCategories().map(c => c.name)
  const idx = cats.indexOf(props.bm.category)
  return COLOR_CLASSES[(idx >= 0 ? idx : 0) % COLOR_CLASSES.length]
})

function handleDragStart(e) {
  e.dataTransfer.setData('text/plain', String(props.bm.id))
  e.dataTransfer.effectAllowed = 'move'
}
</script>
