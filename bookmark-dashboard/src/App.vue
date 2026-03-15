<template>
  <div class="min-h-screen bg-gray-50 flex flex-col">
    <!-- 글로벌 헤더 네비게이션 -->
    <header class="bg-gray-900 text-white shadow-lg">
      <div class="flex items-center px-6 h-14 gap-8">
        <div class="flex items-center gap-2 mr-4">
          <span class="text-xl">🏭</span>
          <span class="font-bold text-base tracking-tight">IoT Platform</span>
        </div>
        <nav class="flex gap-1">
          <RouterLink
            to="/"
            class="px-4 py-1.5 rounded-md text-sm font-medium transition-colors"
            :class="$route.path === '/' ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-700'"
          >
            🔍 대시보드
          </RouterLink>
          <RouterLink
            to="/edit"
            class="px-4 py-1.5 rounded-md text-sm font-medium transition-colors"
            :class="$route.path === '/edit' ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-700'"
          >
            ✏️ 사이트 관리
          </RouterLink>
        </nav>
        <div class="ml-auto text-xs text-gray-400">
          총 {{ store.state.bookmarks.length }}개 사이트
        </div>
      </div>
    </header>

    <!-- 라우터 뷰 -->
    <RouterView />
  </div>
</template>

<script setup>
import { RouterLink, RouterView, useRoute } from 'vue-router'
import { store } from './store.js'
const $route = useRoute()
</script>
