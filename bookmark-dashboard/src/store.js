import { reactive, watch } from 'vue'
import { defaultBookmarks, categoryIcons, systemIcons, colorMap } from './data/bookmarks.js'

const BM_KEY = 'iot-bookmarks'
const MASTERS_KEY = 'iot-masters'

function loadJSON(key) {
  try { const s = localStorage.getItem(key); return s ? JSON.parse(s) : null } catch { return null }
}

const savedBookmarks = loadJSON(BM_KEY)
const savedMasters   = loadJSON(MASTERS_KEY)

const DEFAULT_YEARS = ['2020', '2021', '2022', '2023', '2024', '2025', '2026']

function initMasters(bms) {
  if (savedMasters) return { categories: [], categoryOrder: [], systems: [], systemOrder: [], ...savedMasters }
  return {
    categories: [],
    categoryOrder: [],
    systems: [],
    systemOrder: [],
    builders:       [...new Set(bms.map(b => b.builder).filter(Boolean))].sort(),
    managers:       [...new Set(bms.map(b => b.manager).filter(Boolean))].sort(),
    managerVendors: [...new Set(bms.map(b => b.managerVendor).filter(Boolean))].sort(),
    years:          DEFAULT_YEARS,
  }
}

// 기존 데이터에 system 필드가 없으면 category 값으로 초기화
function migrateBookmarks(bms) {
  return bms.map(b => ({
    ...b,
    system:        b.system ?? b.category ?? '',
    managerVendor: b.managerVendor ?? '',
  }))
}

const initialBookmarks = migrateBookmarks(savedBookmarks ?? defaultBookmarks.map(b => ({ ...b })))

const state = reactive({
  bookmarks: initialBookmarks,
  masters:   initMasters(initialBookmarks),
})

watch(() => state.bookmarks, v => localStorage.setItem(BM_KEY, JSON.stringify(v)), { deep: true, flush: 'sync' })
watch(() => state.masters,   v => localStorage.setItem(MASTERS_KEY, JSON.stringify(v)), { deep: true, flush: 'sync' })

// 개발 서버에서만: 변경 시 bookmarks.js 자동 덮어쓰기
if (import.meta.env.DEV) {
  let _diskTimer = null
  watch(() => state.bookmarks, () => {
    clearTimeout(_diskTimer)
    _diskTimer = setTimeout(() => {
      fetch('/api/save-bookmarks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookmarks:     state.bookmarks,
          systemIcons,
          categoryIcons,
          colorMap,
        }),
      }).catch(() => {})
    }, 800)
  }, { deep: true })
}

let _nextId = Math.max(0, ...state.bookmarks.map(b => b.id ?? 0)) + 1

export const store = {
  state,
  colorMap,
  categoryIcons,
  systemIcons,

  getSystems() {
    const counts = {}
    for (const b of state.bookmarks) counts[b.system] = (counts[b.system] ?? 0) + 1
    for (const s of (state.masters.systems ?? [])) {
      if (!(s in counts)) counts[s] = 0
    }
    const allNames = Object.keys(counts)
    const order   = (state.masters.systemOrder ?? []).filter(n => n in counts)
    const ordered = [
      ...order,
      ...allNames.filter(n => !order.includes(n)).sort((a, b) => a.localeCompare(b, 'ko')),
    ]
    return ordered.map(name => ({ name, count: counts[name], icon: systemIcons[name] ?? '🌐' }))
  },

  addSystem(name) {
    const n = (name ?? '').trim()
    if (!n) return
    if (!state.masters.systems) state.masters.systems = []
    if (!state.masters.systems.includes(n)) state.masters.systems.push(n)
    if (!state.masters.systemOrder) state.masters.systemOrder = []
    if (!state.masters.systemOrder.includes(n)) state.masters.systemOrder.push(n)
  },

  removeSystemMaster(name) {
    if (!state.masters.systems) return
    const idx = state.masters.systems.indexOf(name)
    if (idx !== -1) state.masters.systems.splice(idx, 1)
    const oi = (state.masters.systemOrder ?? []).indexOf(name)
    if (oi !== -1) state.masters.systemOrder.splice(oi, 1)
  },

  setSystemOrder(names) {
    state.masters.systemOrder = [...names]
  },

  renameSystem(oldName, newName) {
    for (const b of state.bookmarks) if (b.system === oldName) b.system = newName
    const sys = state.masters.systems ?? []
    const idx = sys.indexOf(oldName)
    if (idx !== -1) sys.splice(idx, 1, newName)
    const order = state.masters.systemOrder ?? []
    const oi = order.indexOf(oldName)
    if (oi !== -1) order.splice(oi, 1, newName)
  },

  deleteSystem(name) {
    for (let i = state.bookmarks.length - 1; i >= 0; i--)
      if (state.bookmarks[i].system === name) state.bookmarks.splice(i, 1)
    const sys = state.masters.systems ?? []
    const idx = sys.indexOf(name)
    if (idx !== -1) sys.splice(idx, 1)
    const order = state.masters.systemOrder ?? []
    const oi = order.indexOf(name)
    if (oi !== -1) order.splice(oi, 1)
  },

  batchUpdateSystem(system, { builtYear, builder, manager, managerVendor, category, applyYear, applyBuilder, applyManager, applyManagerVendor, applyCategory }) {
    for (const bm of state.bookmarks) {
      if (bm.system !== system) continue
      if (applyYear)          bm.builtYear      = builtYear
      if (applyBuilder)       bm.builder        = builder
      if (applyManager)       bm.manager        = manager
      if (applyManagerVendor) bm.managerVendor  = managerVendor
      if (applyCategory)      bm.category       = category
    }
  },

  getCategories() {
    const counts = {}
    for (const b of state.bookmarks) counts[b.category] = (counts[b.category] ?? 0) + 1
    // 마스터에 등록된 빈 카테고리도 포함
    for (const c of (state.masters.categories ?? [])) {
      if (!(c in counts)) counts[c] = 0
    }
    const allNames = Object.keys(counts)
    // categoryOrder에 등록된 항목을 먼저, 나머지는 가나다 순
    const order   = (state.masters.categoryOrder ?? []).filter(n => n in counts)
    const ordered = [
      ...order,
      ...allNames.filter(n => !order.includes(n)).sort((a, b) => a.localeCompare(b, 'ko')),
    ]
    return ordered.map(name => ({ name, count: counts[name], icon: categoryIcons[name] ?? '🌐' }))
  },

  addCategory(name) {
    const n = (name ?? '').trim()
    if (!n) return
    if (!state.masters.categories) state.masters.categories = []
    if (!state.masters.categories.includes(n)) state.masters.categories.push(n)
    if (!state.masters.categoryOrder) state.masters.categoryOrder = []
    if (!state.masters.categoryOrder.includes(n)) state.masters.categoryOrder.push(n)
  },

  removeCategoryMaster(name) {
    if (!state.masters.categories) return
    const idx = state.masters.categories.indexOf(name)
    if (idx !== -1) state.masters.categories.splice(idx, 1)
    const oi = (state.masters.categoryOrder ?? []).indexOf(name)
    if (oi !== -1) state.masters.categoryOrder.splice(oi, 1)
  },

  setCategoryOrder(names) {
    state.masters.categoryOrder = [...names]
  },

  updateBookmark(id, payload) {
    const idx = state.bookmarks.findIndex(b => b.id === id)
    if (idx !== -1) state.bookmarks[idx] = { ...state.bookmarks[idx], ...payload }
  },

  addBookmark(payload) {
    state.bookmarks.push({ id: _nextId++, ...payload })
  },

  deleteBookmark(id) {
    const idx = state.bookmarks.findIndex(b => b.id === id)
    if (idx !== -1) state.bookmarks.splice(idx, 1)
  },

  renameCategory(oldName, newName) {
    for (const b of state.bookmarks) if (b.category === oldName) b.category = newName
    const cats = state.masters.categories ?? []
    const idx = cats.indexOf(oldName)
    if (idx !== -1) cats.splice(idx, 1, newName)
    const order = state.masters.categoryOrder ?? []
    const oi = order.indexOf(oldName)
    if (oi !== -1) order.splice(oi, 1, newName)
  },

  deleteCategory(name) {
    for (let i = state.bookmarks.length - 1; i >= 0; i--)
      if (state.bookmarks[i].category === name) state.bookmarks.splice(i, 1)
    const cats = state.masters.categories ?? []
    const idx = cats.indexOf(name)
    if (idx !== -1) cats.splice(idx, 1)
    const order = state.masters.categoryOrder ?? []
    const oi = order.indexOf(name)
    if (oi !== -1) order.splice(oi, 1)
  },

  addMaster(type, value) {
    const v = String(value ?? '').trim()
    if (!v) return
    if (!state.masters[type]) state.masters[type] = []
    if (!state.masters[type].includes(v)) state.masters[type].push(v)
  },

  removeMaster(type, value) {
    if (!state.masters[type]) return
    const idx = state.masters[type].indexOf(value)
    if (idx !== -1) state.masters[type].splice(idx, 1)
  },

  batchUpdateCategory(category, { builtYear, builder, manager, managerVendor, applyYear, applyBuilder, applyManager, applyManagerVendor }) {
    for (const bm of state.bookmarks) {
      if (bm.category !== category) continue
      if (applyYear)          bm.builtYear      = builtYear
      if (applyBuilder)       bm.builder        = builder
      if (applyManager)       bm.manager        = manager
      if (applyManagerVendor) bm.managerVendor  = managerVendor
    }
  },
}
