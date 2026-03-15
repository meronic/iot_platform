<template>
  <aside class="w-56 bg-gray-900 text-white flex flex-col shrink-0 overflow-hidden">
    <!-- 헤더 -->
    <div class="px-4 py-4 border-b border-white/10">
      <div class="flex items-center gap-2.5">
        <span class="text-2xl leading-none">🏭</span>
        <div>
          <h1 class="text-sm font-bold text-white leading-tight">IoT Platform</h1>
          <p class="text-xs text-gray-400">사이트 대시보드</p>
        </div>
      </div>
    </div>

    <nav class="flex-1 overflow-y-auto py-2 px-2">
      <!-- 전체 보기 -->
      <button @click="$emit('select', null)"
        class="w-full text-left flex items-center gap-2 px-2 py-2 rounded-lg mb-1 transition-all"
        :class="selected === null
          ? 'bg-blue-600 text-white shadow'
          : 'text-gray-400 hover:bg-white/10 hover:text-white'">
        <span class="w-7 h-7 rounded-lg flex items-center justify-center text-base shrink-0"
          :class="selected === null ? 'bg-white/20' : 'bg-gray-800'">
          🔍
        </span>
        <span class="flex-1 text-xs font-medium">전체 보기</span>
        <span class="text-xs rounded-md px-1.5 py-0.5 min-w-[22px] text-center shrink-0 font-medium"
          :class="selected === null ? 'bg-white/20 text-white' : 'bg-gray-800 text-gray-400'">
          {{ totalCount }}
        </span>
      </button>

      <!-- 섹션 라벨 -->
      <p class="px-2 pt-2 pb-1 text-[10px] text-gray-500 uppercase tracking-widest font-semibold">시스템</p>

      <!-- 시스템 항목 -->
      <div v-for="sys in systems" :key="sys.name"
        draggable="true"
        @dragstart="onDragStart(sys.name, $event)"
        @dragover.prevent="dragOverName = sys.name"
        @dragleave="onDragLeave($event)"
        @drop.prevent="onDrop(sys.name)"
        @dragend="dragSrcName = null; dragOverName = null"
        class="mb-0.5 rounded-lg transition-all"
        :class="dragOverName === sys.name && dragSrcName !== sys.name ? 'ring-1 ring-blue-400' : ''">
        <button @click="$emit('select', sys.name)"
          class="w-full text-left flex items-center gap-2 px-2 py-2 rounded-lg transition-all"
          :class="[
            selected === sys.name
              ? 'bg-blue-600 text-white shadow'
              : 'text-gray-400 hover:bg-white/10 hover:text-white',
            dragSrcName === sys.name ? 'opacity-30' : ''
          ]">
          <span class="w-7 h-7 rounded-lg flex items-center justify-center text-base shrink-0"
            :class="selected === sys.name ? 'bg-white/20' : 'bg-gray-800'">
            {{ sys.icon }}
          </span>
          <span class="flex-1 text-xs font-medium truncate leading-tight">{{ sys.name }}</span>
          <span class="text-xs rounded-md px-1.5 py-0.5 min-w-[22px] text-center shrink-0 font-medium"
            :class="selected === sys.name ? 'bg-white/20 text-white' : 'bg-gray-800 text-gray-400'">
            {{ sys.count }}
          </span>
        </button>
      </div>
    </nav>

    <div class="px-4 py-3 border-t border-white/10">
      <p class="text-xs text-gray-500">{{ totalCount }}개 · {{ systems.length }}개 시스템</p>
    </div>
  </aside>
</template>

<script setup>
import { ref } from 'vue'
import { store } from '../store.js'

const props = defineProps({
  systems:    Array,
  selected:   { type: String, default: null },
  totalCount: Number,
})
defineEmits(['select'])

const dragSrcName  = ref(null)
const dragOverName = ref(null)

function onDragStart(name, e) {
  dragSrcName.value = name
  e.dataTransfer.effectAllowed = 'move'
}

function onDragLeave(e) {
  if (!e.currentTarget.contains(e.relatedTarget)) dragOverName.value = null
}

function onDrop(targetName) {
  const src = dragSrcName.value
  if (!src || src === targetName) return
  const names     = props.systems.map(s => s.name)
  const from      = names.indexOf(src)
  const to        = names.indexOf(targetName)
  const reordered = [...names]
  reordered.splice(from, 1)
  reordered.splice(to, 0, src)
  store.setSystemOrder(reordered)
  dragSrcName.value  = null
  dragOverName.value = null
}
</script>
