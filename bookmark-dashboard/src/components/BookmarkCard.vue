<template>
  <a
    :href="bookmark.url"
    target="_blank"
    rel="noopener noreferrer"
    class="group flex flex-col bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md hover:border-blue-300 hover:-translate-y-0.5 transition-all duration-150 overflow-hidden"
  >
    <!-- 상단: 파비콘 + 카테고리 뱃지 + 열기 아이콘 -->
    <div class="flex items-center justify-between px-4 pt-4 pb-2">
      <div class="flex items-center gap-2 min-w-0">
        <img
          :src="`https://www.google.com/s2/favicons?domain=${domain}&sz=32`"
          class="w-4 h-4 rounded shrink-0"
          loading="lazy"
          @error="onFaviconError"
        />
        <span
          class="text-xs font-semibold px-2 py-0.5 rounded-full shrink-0 flex items-center gap-1"
          :class="badgeClass"
        >
          <span>{{ categoryIcon }}</span>
          {{ bookmark.category }}
        </span>
      </div>
      <svg class="w-3.5 h-3.5 text-gray-300 group-hover:text-blue-400 transition-colors shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
      </svg>
    </div>

    <!-- 사이트 이름 + URL -->
    <div class="px-4 pb-3 flex-1">
      <h3 class="text-sm font-semibold text-gray-800 group-hover:text-blue-600 transition-colors leading-snug line-clamp-2">
        {{ bookmark.name }}
      </h3>
      <p class="text-xs text-gray-400 mt-1 truncate">{{ displayUrl }}</p>
    </div>

    <!-- 메타 정보 -->
    <div class="px-4 py-2.5 border-t border-gray-100 bg-gray-50/60">
      <div class="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
        <div class="flex items-center gap-1 min-w-0">
          <span class="shrink-0 text-blue-400">📅</span>
          <dt class="text-gray-400 shrink-0">연도</dt>
          <dd class="ml-0.5 font-semibold truncate" :class="bookmark.builtYear ? 'text-gray-700' : 'text-gray-300'">
            {{ bookmark.builtYear || '—' }}
          </dd>
        </div>

<div class="flex items-center gap-1 min-w-0">
          <span class="shrink-0 text-green-500">👤</span>
          <dt class="text-gray-400 shrink-0">직영</dt>
          <dd class="ml-0.5 font-semibold truncate" :class="bookmark.manager ? 'text-gray-700' : 'text-gray-300'">
            {{ bookmark.manager || '—' }}
          </dd>
        </div>

        <div class="flex items-center gap-1 min-w-0">
          <span class="shrink-0 text-orange-400">🔧</span>
          <dt class="text-gray-400 shrink-0">구축</dt>
          <dd class="ml-0.5 font-semibold truncate" :class="bookmark.builder ? 'text-gray-700' : 'text-gray-300'">
            {{ bookmark.builder || '—' }}
          </dd>
        </div>
        
        <div class="flex items-center gap-1 min-w-0">
          <span class="shrink-0 text-purple-400">👤</span>
          <dt class="text-gray-400 shrink-0">업체</dt>
          <dd class="ml-0.5 font-semibold truncate" :class="bookmark.managerVendor ? 'text-gray-700' : 'text-gray-300'">
            {{ bookmark.managerVendor || '—' }}
          </dd>
        </div>
      </div>
    </div>
  </a>
</template>

<script setup>
import { computed, ref } from 'vue'
import { store } from '../store.js'

const props = defineProps({
  bookmark: Object,
})

const domain = computed(() => {
  try {
    return new URL(props.bookmark.url).hostname
  } catch {
    return ''
  }
})

const displayUrl = computed(() => {
  try {
    const u = new URL(props.bookmark.url)
    return u.hostname + (u.port ? ':' + u.port : '')
  } catch {
    return props.bookmark.url
  }
})

const badgeClass = computed(() => store.colorMap[props.bookmark.category] ?? 'bg-gray-100 text-gray-700')
const categoryIcon = computed(() => store.categoryIcons[props.bookmark.category] ?? '')

const onFaviconError = (e) => {
  e.target.style.display = 'none'
}
</script>
