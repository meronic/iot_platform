<template>
  <div
    @click="$emit('select', bm)"
    class="flex items-center gap-3 px-4 py-3 border-b border-gray-100 last:border-0 cursor-pointer transition-colors group"
    :class="active ? 'bg-blue-50' : 'hover:bg-gray-50'"
  >
    <!-- 파비콘 -->
    <img
      :src="`https://www.google.com/s2/favicons?domain=${domain}&sz=32`"
      class="w-5 h-5 rounded shrink-0"
      loading="lazy"
      @error="(e) => e.target.style.display = 'none'"
    />

    <!-- 사이트 정보 -->
    <div class="flex-1 min-w-0">
      <div class="flex items-center gap-2">
        <span class="text-sm font-medium text-gray-800 truncate" :class="active ? 'text-blue-700' : ''">
          {{ bm.name }}
        </span>
        <!-- 추가 정보 뱃지 -->
        <span v-if="bm.builtYear" class="text-xs text-gray-400 shrink-0">{{ bm.builtYear }}</span>
      </div>
      <div class="flex items-center gap-2 mt-0.5">
        <span class="text-xs text-gray-400 truncate">{{ displayUrl }}</span>
        <span v-if="bm.manager" class="text-xs text-gray-400 shrink-0">· {{ bm.manager }}</span>
      </div>
    </div>

    <!-- 오른쪽 버튼들 (hover 시 표시) -->
    <div class="flex items-center gap-1 opacity-0 group-hover:opacity-100 shrink-0 transition-opacity" @click.stop>
      <a :href="bm.url" target="_blank" rel="noopener noreferrer"
        class="w-7 h-7 flex items-center justify-center rounded text-gray-400 hover:bg-gray-200 hover:text-blue-600 transition-colors"
        title="사이트 열기">
        <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/>
        </svg>
      </a>
      <button @click="$emit('delete', bm)"
        class="w-7 h-7 flex items-center justify-center rounded text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors"
        title="삭제">
        <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
        </svg>
      </button>
    </div>

    <!-- 선택 인디케이터 -->
    <div v-if="active" class="w-1 h-8 bg-blue-500 rounded-full shrink-0 -mr-1"></div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  bm: Object,
  active: Boolean,
})
defineEmits(['select', 'delete'])

const domain = computed(() => {
  try { return new URL(props.bm.url).hostname } catch { return '' }
})

const displayUrl = computed(() => {
  try {
    const u = new URL(props.bm.url)
    return u.hostname + (u.port ? ':' + u.port : '')
  } catch { return props.bm.url }
})
</script>
