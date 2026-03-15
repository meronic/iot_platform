<template>
  <div class="flex flex-1 overflow-hidden" style="height: calc(100vh - 3.5rem)">
    <!-- 사이드바 (시스템 네비게이션) -->
    <SideBar
      :systems="systemStats"
      :selected="selectedSystem"
      :total-count="store.state.bookmarks.length"
      @select="onSelectSystem"
    />

    <!-- 메인 콘텐츠 -->
    <main class="flex-1 flex flex-col overflow-hidden">

      <!-- 서브 헤더 -->
      <div class="bg-white border-b border-gray-200 px-6 py-3 flex items-center gap-3 shrink-0">
        <div class="flex-1 min-w-0">
          <h2 class="text-base font-bold text-gray-800 flex items-center gap-1.5 truncate">
            <span v-if="selectedSystem" class="text-lg">{{ currentSysIcon }}</span>
            {{ selectedSystem ?? '전체 사이트' }}
          </h2>
          <p class="text-xs text-gray-400 mt-0.5">{{ displayedBookmarks.length }}개 사이트</p>
        </div>
        <!-- 검색 -->
        <div class="relative w-56 shrink-0">
          <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input v-model="searchQuery" type="text" placeholder="사이트 검색..."
            class="w-full pl-9 pr-7 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
          <button v-if="searchQuery" @click="searchQuery = ''"
            class="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs">✕</button>
        </div>
        <!-- 정렬 -->
        <select v-model="sortKey"
          class="shrink-0 px-3 py-1.5 text-sm border border-gray-300 rounded-lg bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer">
          <option value="none">기본 순서</option>
          <option value="name_asc">이름 ↑</option>
          <option value="name_desc">이름 ↓</option>
          <option value="year_desc">연도 최신</option>
          <option value="year_asc">연도 오래된</option>
          <option value="id_desc">최근 추가</option>
        </select>
        <!-- 필터 토글 -->
        <button @click="filterOpen = !filterOpen"
          class="shrink-0 flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg border transition-colors"
          :class="activeFilterCount > 0
            ? 'bg-blue-600 text-white border-blue-600'
            : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'">
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-.293.707L13 13.414V19a1 1 0 01-.553.894l-4 2A1 1 0 017 21v-7.586L3.293 6.707A1 1 0 013 6V4z"/>
          </svg>
          필터
          <span v-if="activeFilterCount > 0"
            class="bg-white/30 text-white text-xs font-bold rounded-full w-4 h-4 flex items-center justify-center">
            {{ activeFilterCount }}
          </span>
        </button>
        <!-- 내보내기 -->
        <div class="relative shrink-0" ref="exportMenuRef">
          <button @click="exportMenuOpen = !exportMenuOpen"
            class="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-white text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
            </svg>
            내보내기
          </button>
          <div v-if="exportMenuOpen"
            class="absolute right-0 top-full mt-1 bg-white border border-gray-200 rounded-xl shadow-xl z-50 w-40 py-1 overflow-hidden">
            <button @click="exportCSV(); exportMenuOpen = false"
              class="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2">
              📄 CSV 다운로드
            </button>
            <button @click="exportJSON(); exportMenuOpen = false"
              class="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2">
              📦 JSON 다운로드
            </button>
          </div>
        </div>
      </div>

      <!-- 필터 패널 -->
      <transition name="filter-slide">
        <div v-if="filterOpen" class="bg-white border-b border-gray-200 px-6 py-3 shrink-0">
          <!-- 카테고리 필터 (항상 표시) -->
          <div class="flex items-center gap-3 flex-wrap">
            <span class="text-xs font-semibold text-gray-500 shrink-0">🏷️ 카테고리</span>
            <div class="flex flex-wrap gap-1.5 flex-1">
              <button v-for="c in filterOptions.categories" :key="c"
                @click="toggleFilter('categories', c)"
                class="px-2.5 py-1 text-xs rounded-full border transition-colors"
                :class="activeFilters.categories.includes(c)
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400'">
                {{ c }}
              </button>
            </div>
            <div class="flex items-center gap-2 ml-auto shrink-0">
              <button v-if="activeFilterCount > 0" @click="clearFilters"
                class="px-3 py-1 text-xs text-red-500 border border-red-300 rounded-lg hover:bg-red-50 transition-colors">
                초기화
              </button>
              <button @click="filterExpanded = !filterExpanded"
                class="flex items-center gap-1 px-3 py-1 text-xs text-gray-500 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                :class="(activeFilters.years.length || activeFilters.builders.length || activeFilters.managers.length) ? 'border-blue-400 text-blue-600 bg-blue-50' : ''">
                상세 필터
                <svg class="w-3 h-3 transition-transform" :class="filterExpanded ? 'rotate-180' : ''" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
                </svg>
              </button>
            </div>
          </div>
          <!-- 상세 필터 (토글) -->
          <transition name="filter-slide">
            <div v-if="filterExpanded" class="flex flex-wrap gap-6 mt-3 pt-3 border-t border-gray-100">
              <!-- 구축연도 -->
              <div class="min-w-0">
                <p class="text-xs font-semibold text-gray-500 mb-2">📅 구축연도</p>
                <div class="flex flex-wrap gap-1.5">
                  <button v-for="y in filterOptions.years" :key="y"
                    @click="toggleFilter('years', y)"
                    class="px-2.5 py-1 text-xs rounded-full border transition-colors"
                    :class="activeFilters.years.includes(y)
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400'">
                    {{ y }}
                  </button>
                </div>
              </div>
              
              

              <!-- 구축 -->
              <div class="min-w-0">
                <p class="text-xs font-semibold text-gray-500 mb-2">🔧 구축</p>
                <div class="flex flex-wrap gap-1.5">
                  <button v-for="b in filterOptions.builders" :key="b"
                    @click="toggleFilter('builders', b)"
                    class="px-2.5 py-1 text-xs rounded-full border transition-colors"
                    :class="activeFilters.builders.includes(b)
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400'">
                    {{ b }}
                  </button>
                </div>
              </div>


              <!-- 담당(직영) -->
              <div class="min-w-0">
                <p class="text-xs font-semibold text-gray-500 mb-2">👤 담당(직영)</p>
                <div class="flex flex-wrap gap-1.5">
                  <button v-for="m in filterOptions.managers" :key="m"
                    @click="toggleFilter('managers', m)"
                    class="px-2.5 py-1 text-xs rounded-full border transition-colors"
                    :class="activeFilters.managers.includes(m)
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400'">
                    {{ m }}
                  </button>
                </div>
              </div>

              <!-- 담당(업체) -->
              <div class="min-w-0">
                <p class="text-xs font-semibold text-gray-500 mb-2">🤝 담당(업체)</p>
                <div class="flex flex-wrap gap-1.5">
                  <button v-for="mv in filterOptions.managerVendors" :key="mv"
                    @click="toggleFilter('managerVendors', mv)"
                    class="px-2.5 py-1 text-xs rounded-full border transition-colors"
                    :class="activeFilters.managerVendors.includes(mv)
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400'">
                    {{ mv }}
                  </button>
                </div>
              </div>
            </div>
          </transition>
        </div>
      </transition>

      <!-- 통계 바 -->
      <div class="bg-white border-b border-gray-100 px-6 py-2 flex items-center gap-5 text-xs text-gray-500 shrink-0 flex-wrap">
        <span class="flex items-center gap-1.5">
          <span class="w-2 h-2 rounded-full bg-blue-400 inline-block"></span>
          전체 <strong class="text-gray-800 font-bold ml-0.5">{{ store.state.bookmarks.length }}</strong>개
        </span>
        <span class="flex items-center gap-1.5">
          <span class="w-2 h-2 rounded-full bg-purple-400 inline-block"></span>
          시스템 <strong class="text-gray-800 font-bold ml-0.5">{{ systemStats.length }}</strong>개
        </span>
        <span class="flex items-center gap-1.5">
          <span class="w-2 h-2 rounded-full bg-indigo-400 inline-block"></span>
          카테고리 <strong class="text-gray-800 font-bold ml-0.5">{{ categoryStats.length }}</strong>개
        </span>
        <span class="flex items-center gap-1.5">
          <span class="w-2 h-2 rounded-full bg-green-400 inline-block"></span>
          정보 완료 <strong class="text-gray-800 font-bold ml-0.5">{{ infoCompleteCount }}</strong>개
        </span>
        <span class="flex items-center gap-1.5">
          <span class="w-2 h-2 rounded-full bg-amber-400 inline-block"></span>
          미등록 <strong class="text-amber-600 font-bold ml-0.5">{{ store.state.bookmarks.length - infoCompleteCount }}</strong>개
        </span>
        <!-- 활성 필터 표시 -->
        <div v-if="activeFilterCount > 0" class="flex items-center gap-1.5 ml-3 pl-3 border-l border-gray-200 flex-wrap">
          <span class="text-blue-600 font-semibold">필터 적용 중:</span>
          <span v-for="c in activeFilters.categories" :key="'fc-'+c"
            class="flex items-center gap-0.5 bg-blue-50 text-blue-700 border border-blue-200 rounded-full px-2 py-0.5">
            🏷️ {{ c }}
            <button @click="toggleFilter('categories', c)" class="text-blue-400 hover:text-blue-700 ml-0.5 font-bold text-xs">&times;</button>
          </span>
          <span v-for="y in activeFilters.years" :key="'fy-'+y"
            class="flex items-center gap-0.5 bg-blue-50 text-blue-700 border border-blue-200 rounded-full px-2 py-0.5">
            📅 {{ y }}
            <button @click="toggleFilter('years', y)" class="text-blue-400 hover:text-blue-700 ml-0.5 font-bold text-xs">&times;</button>
          </span>
          <span v-for="b in activeFilters.builders" :key="'fb-'+b"
            class="flex items-center gap-0.5 bg-blue-50 text-blue-700 border border-blue-200 rounded-full px-2 py-0.5">
            🔧 {{ b }}
            <button @click="toggleFilter('builders', b)" class="text-blue-400 hover:text-blue-700 ml-0.5 font-bold text-xs">&times;</button>
          </span>
          <span v-for="m in activeFilters.managers" :key="'fm-'+m"
            class="flex items-center gap-0.5 bg-blue-50 text-blue-700 border border-blue-200 rounded-full px-2 py-0.5">
            👤‍💼직영 {{ m }}
            <button @click="toggleFilter('managers', m)" class="text-blue-400 hover:text-blue-700 ml-0.5 font-bold text-xs">&times;</button>
          </span>
          <span v-for="mv in activeFilters.managerVendors" :key="'fmv-'+mv"
            class="flex items-center gap-0.5 bg-blue-50 text-blue-700 border border-blue-200 rounded-full px-2 py-0.5">
            🤝업체 {{ mv }}
            <button @click="toggleFilter('managerVendors', mv)" class="text-blue-400 hover:text-blue-700 ml-0.5 font-bold text-xs">&times;</button>
          </span>
        </div>
      </div>

      <!-- 카드 그리드 -->
      <div class="flex-1 overflow-y-auto p-6" @click="exportMenuOpen = false">
        <!-- 전체 + 필터·정렬·검색 없음: 시스템별 섹션 그룹 -->
        <template v-if="showGrouped">
          <section v-for="sys in systemStats" :key="sys.name" class="mb-10">
            <div class="flex items-center gap-2 mb-4">
              <span class="text-xl">{{ sys.icon }}</span>
              <h3 class="text-base font-bold text-gray-700">{{ sys.name }}</h3>
              <span class="text-xs bg-gray-200 text-gray-600 rounded-full px-2 py-0.5">{{ sys.count }}</span>
            </div>
            <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              <BookmarkCard v-for="bm in getBookmarksBySystem(sys.name)" :key="bm.id" :bookmark="bm" />
            </div>
          </section>
        </template>

        <!-- 필터/정렬/검색/시스템선택 적용 시 flat 목록 -->
        <template v-else>
          <div v-if="displayedBookmarks.length === 0" class="text-center py-24 text-gray-400">
            <p class="text-4xl mb-4">🔍</p>
            <p class="text-base">조건에 맞는 사이트가 없습니다</p>
            <button @click="clearAll" class="mt-4 px-4 py-2 text-sm text-blue-500 border border-blue-300 rounded-lg hover:bg-blue-50 transition-colors">
              필터·검색 초기화
            </button>
          </div>
          <template v-else>
            <!-- 시스템 선택 + flat 목록이면 시스템 내 카테고리별 묶기 -->
            <template v-if="selectedSystem && !searchQuery.trim() && activeFilterCount === 0 && sortKey === 'none'">
              <section v-for="cat in catsInSelectedSystem" :key="cat" class="mb-8">
                <div class="flex items-center gap-2 mb-3">
                  <span class="text-base">{{ store.categoryIcons[cat] ?? '🏷️' }}</span>
                  <h4 class="text-sm font-bold text-gray-500 uppercase tracking-wider">{{ cat }}</h4>
                  <span class="text-xs text-gray-400">({{ displayedBookmarks.filter(b => b.category === cat).length }})</span>
                </div>
                <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                  <BookmarkCard v-for="bm in displayedBookmarks.filter(b => b.category === cat)" :key="bm.id" :bookmark="bm" />
                </div>
              </section>
            </template>
            <!-- 그 외 flat -->
            <div v-else class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              <BookmarkCard v-for="bm in displayedBookmarks" :key="bm.id" :bookmark="bm" />
            </div>
          </template>
        </template>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onBeforeUnmount } from 'vue'
import { store } from '../store.js'
import SideBar from '../components/SideBar.vue'
import BookmarkCard from '../components/BookmarkCard.vue'

// ── 기본 상태 ────────────────────────────────────────────────
const selectedSystem  = ref(null)
const searchQuery     = ref('')
const sortKey         = ref('none')
const filterOpen      = ref(true)
const filterExpanded  = ref(false)
const exportMenuOpen  = ref(false)
const exportMenuRef   = ref(null)

const systemStats   = computed(() => store.getSystems())
const categoryStats = computed(() => store.getCategories())

// ── 필터 옵션 (데이터에서 동적 생성) ─────────────────────────
const filterOptions = computed(() => ({
  categories:     [...new Set(store.state.bookmarks.map(b => b.category).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'ko')),
  years:          [...new Set(store.state.bookmarks.map(b => b.builtYear).filter(Boolean))].sort().reverse(),
  builders:       [...new Set(store.state.bookmarks.map(b => b.builder).filter(Boolean))].sort(),
  managers:       [...new Set(store.state.bookmarks.map(b => b.manager).filter(Boolean))].sort(),
  managerVendors: [...new Set(store.state.bookmarks.map(b => b.managerVendor).filter(Boolean))].sort(),
}))

const activeFilters = reactive({ categories: ['관제시스템'], years: [], builders: [], managers: [], managerVendors: [] })

const activeFilterCount = computed(() =>
  activeFilters.categories.length + activeFilters.years.length +
  activeFilters.builders.length + activeFilters.managers.length +
  activeFilters.managerVendors.length
)

function toggleFilter(type, value) {
  const arr = activeFilters[type]
  const idx = arr.indexOf(value)
  if (idx === -1) arr.push(value)
  else arr.splice(idx, 1)
}

function clearFilters() {
  activeFilters.categories     = []
  activeFilters.years          = []
  activeFilters.builders       = []
  activeFilters.managers       = []
  activeFilters.managerVendors = []
}

function clearAll() {
  clearFilters()
  searchQuery.value = ''
  sortKey.value     = 'none'
}

// ── 정렬 ─────────────────────────────────────────────────────
const SORT_FNS = {
  none:      null,
  name_asc:  (a, b) => a.name.localeCompare(b.name, 'ko'),
  name_desc: (a, b) => b.name.localeCompare(a.name, 'ko'),
  year_desc: (a, b) => (b.builtYear ?? '').localeCompare(a.builtYear ?? ''),
  year_asc:  (a, b) => (a.builtYear ?? '').localeCompare(b.builtYear ?? ''),
  id_desc:   (a, b) => (b.id ?? 0) - (a.id ?? 0),
}

// ── 필터+검색+정렬 파이프라인 ─────────────────────────────────
const displayedBookmarks = computed(() => {
  let r = store.state.bookmarks

  // 시스템 (사이드바 네비게이션)
  if (selectedSystem.value) r = r.filter(b => b.system === selectedSystem.value)

  // 검색
  if (searchQuery.value.trim()) {
    const q = searchQuery.value.trim().toLowerCase()
    r = r.filter(b =>
      b.name.toLowerCase().includes(q) ||
      b.url.toLowerCase().includes(q) ||
      (b.system ?? '').toLowerCase().includes(q) ||
      (b.category ?? '').toLowerCase().includes(q) ||
      (b.builder ?? '').toLowerCase().includes(q) ||
      (b.manager ?? '').toLowerCase().includes(q) ||
      (b.builtYear ?? '').includes(q)
    )
  }

  // 다중 필터
  if (activeFilters.categories.length)     r = r.filter(b => activeFilters.categories.includes(b.category))
  if (activeFilters.years.length)          r = r.filter(b => activeFilters.years.includes(b.builtYear))
  if (activeFilters.builders.length)       r = r.filter(b => activeFilters.builders.includes(b.builder))
  if (activeFilters.managers.length)       r = r.filter(b => activeFilters.managers.includes(b.manager))
  if (activeFilters.managerVendors.length) r = r.filter(b => activeFilters.managerVendors.includes(b.managerVendor))

  // 정렬
  const fn = SORT_FNS[sortKey.value]
  if (fn) r = [...r].sort(fn)

  return r
})

// 전체 보기 + 검색/필터/정렬 없음 → 시스템별 섹션 그룹
const showGrouped = computed(() =>
  !selectedSystem.value &&
  !searchQuery.value.trim() &&
  activeFilterCount.value === 0 &&
  sortKey.value === 'none'
)

// 시스템 선택 시 해당 시스템 내 카테고리 목록 (표시 순)
const catsInSelectedSystem = computed(() => {
  if (!selectedSystem.value) return []
  const inSys = store.state.bookmarks.filter(b => b.system === selectedSystem.value)
  return [...new Set(inSys.map(b => b.category))].sort((a, b) => a.localeCompare(b, 'ko'))
})

const getBookmarksBySystem = (sys) =>
  store.state.bookmarks.filter(bm => bm.system === sys)

const onSelectSystem = (sys) => {
  selectedSystem.value = sys
  searchQuery.value    = ''
  clearFilters()
}

const currentSysIcon = computed(() =>
  systemStats.value.find(s => s.name === selectedSystem.value)?.icon ?? ''
)

const infoCompleteCount = computed(() =>
  store.state.bookmarks.filter(b => b.builtYear && b.builder && b.manager).length
)

// ── 내보내기 ─────────────────────────────────────────────────
function downloadFile(content, filename, mime) {
  const blob = new Blob([content], { type: mime })
  const url  = URL.createObjectURL(blob)
  const a    = Object.assign(document.createElement('a'), { href: url, download: filename })
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

function exportCSV() {
  const rows    = displayedBookmarks.value
  const headers = ['시스템', '카테고리', '사이트명', 'URL', '구축연도', '구축', '담당(직영)', '담당(업체)']
  const escape  = v => `"${String(v ?? '').replace(/"/g, '""')}"`
  const csv = [
    headers.join(','),
    ...rows.map(b => [b.system, b.category, b.name, b.url, b.builtYear, b.builder, b.manager, b.managerVendor].map(escape).join(','))
  ].join('\r\n')
  const date = new Date().toISOString().slice(0, 10)
  downloadFile('﻿' + csv, `iot-sites_${date}.csv`, 'text/csv;charset=utf-8')
}

function exportJSON() {
  const date = new Date().toISOString().slice(0, 10)
  downloadFile(
    JSON.stringify(displayedBookmarks.value, null, 2),
    `iot-sites_${date}.json`,
    'application/json'
  )
}

// 외부 클릭 시 내보내기 메뉴 닫기
function onDocClick(e) {
  if (exportMenuRef.value && !exportMenuRef.value.contains(e.target)) exportMenuOpen.value = false
}
onMounted(() => document.addEventListener('click', onDocClick, true))
onBeforeUnmount(() => document.removeEventListener('click', onDocClick, true))
</script>

<style scoped>
.filter-slide-enter-active,
.filter-slide-leave-active { transition: max-height 0.2s ease, opacity 0.2s ease; overflow: hidden; }
.filter-slide-enter-from,
.filter-slide-leave-to { max-height: 0; opacity: 0; }
.filter-slide-enter-to,
.filter-slide-leave-from { max-height: 300px; opacity: 1; }
</style>
