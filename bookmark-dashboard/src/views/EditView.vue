<template>
  <div class="flex overflow-hidden" style="height: calc(100vh - 3.5rem)">

    <!-- ① 시스템 사이드바 -->
    <aside class="w-52 shrink-0 bg-white border-r border-gray-200 flex flex-col overflow-hidden">
      <div class="px-4 py-3 border-b border-gray-100 flex items-center justify-between shrink-0">
        <span class="text-xs font-bold text-gray-500 uppercase tracking-wider">시스템</span>
        <button @click="openAddSys" title="추가"
          class="w-6 h-6 flex items-center justify-center rounded text-gray-400 hover:bg-blue-50 hover:text-blue-600 text-lg leading-none transition-colors">+</button>
      </div>
      <nav class="flex-1 overflow-y-auto py-1.5">
        <button @click="selectedSys = null; closePanel()"
          class="w-full text-left flex items-center justify-between px-4 py-2 text-sm transition-colors"
          :class="selectedSys === null ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-gray-600 hover:bg-gray-50'">
          <span>전체</span>
          <span class="text-xs rounded-full px-2 py-0.5"
            :class="selectedSys === null ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-500'">
            {{ store.state.bookmarks.length }}
          </span>
        </button>
        <!-- 시스템 항목: 드래그 드랍 타겟 -->
        <button v-for="sys in systemStats" :key="sys.name" @click="selectSys(sys.name)"
          @dragover.prevent
          @dragenter.prevent="dragOverSys = sys.name"
          @dragleave="onSidebarDragLeave($event)"
          @drop.prevent="dropToSys(sys.name, $event)"
          class="w-full text-left flex items-center justify-between px-4 py-2 text-sm transition-all duration-100 relative"
          :class="[
            dragOverSys === sys.name
              ? 'bg-green-100 text-green-800 font-semibold ring-1 ring-inset ring-green-300'
              : selectedSys === sys.name
                ? 'bg-blue-50 text-blue-700 font-semibold'
                : 'text-gray-600 hover:bg-gray-50'
          ]">
          <span class="truncate">{{ sys.icon }} {{ sys.name }}</span>
          <span v-if="dragOverSys === sys.name" class="text-green-600 font-bold text-base shrink-0">↓</span>
          <span v-else class="text-xs rounded-full px-2 py-0.5 shrink-0"
            :class="selectedSys === sys.name ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-500'">
            {{ sys.count }}
          </span>
        </button>
      </nav>
    </aside>

    <!-- ② 메인 영역 -->
    <div class="flex-1 flex flex-col overflow-hidden bg-gray-50">

      <!-- 탭 바 -->
      <div class="bg-white border-b border-gray-200 shrink-0">
        <div class="flex items-center px-5">
          <button v-for="tab in tabs" :key="tab.key" @click="switchTab(tab.key)"
            class="px-5 py-3 text-sm font-medium border-b-2 transition-colors"
            :class="activeTab === tab.key ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'">
            {{ tab.label }}
          </button>
          <div class="ml-auto flex items-center gap-2 pb-1">
            <button @click="exportBookmarksJS"
              class="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors"
              title="현재 데이터를 bookmarks.js로 다운로드 → 파일 교체 후 npm run build">
              📥 데이터 내보내기
            </button>
          </div>
        </div>

        <!-- 사이트 탭 서브헤더 -->
        <div v-if="activeTab === 'sites'" class="flex items-center gap-2 px-5 py-2.5 border-t border-gray-100">
          <div class="flex items-center gap-1.5 min-w-0">
            <h2 class="text-sm font-bold text-gray-800 truncate">{{ selectedSys ?? '전체 사이트' }}</h2>
            <template v-if="selectedSys">
              <button @click="openRenameSys(selectedSys)" class="text-gray-400 hover:text-blue-500 transition-colors text-xs" title="이름 변경">✏️</button>
              <button @click="confirmDeleteSys(selectedSys)" class="text-gray-400 hover:text-red-500 transition-colors text-xs" title="삭제">🗑️</button>
            </template>
            <span class="text-xs text-gray-400">{{ visibleBookmarks.length }}개</span>
          </div>
          <div class="ml-auto flex items-center gap-2">
            <button v-if="selectedSys" @click="openBatch(selectedSys)"
              class="flex items-center gap-1 px-3 py-1.5 bg-amber-500 text-white text-xs font-semibold rounded-lg hover:bg-amber-600 transition-colors shrink-0">
              ⚡ 일괄 입력
            </button>
            <div class="relative w-56">
              <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
              </svg>
              <input v-model="search" type="text" placeholder="검색..."
                class="w-full pl-9 pr-7 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white" />
              <button v-if="search" @click="search = ''" class="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs">x</button>
            </div>
            <button @click="openAdd"
              class="flex items-center gap-1 px-3 py-1.5 bg-blue-600 text-white text-xs font-semibold rounded-lg hover:bg-blue-700 transition-colors shrink-0">
              + 사이트 추가
            </button>
          </div>
        </div>
      </div>

      <!-- ── 사이트 목록 탭 ── -->
      <div v-if="activeTab === 'sites'" class="flex flex-1 overflow-hidden">
        <div class="flex-1 overflow-y-auto p-4">
          <!-- 전체 보기: 시스템별 섹션 -->
          <template v-if="!selectedSys && !search">
            <section v-for="sys in systemStats" :key="sys.name" class="mb-7 rounded-xl p-2 -mx-2 transition-colors"
              :class="sectionDragOverSys === sys.name ? 'bg-green-50' : ''"
              @dragover.prevent="sectionDragOverSys = sys.name"
              @dragleave="onSectionDragLeave($event)"
              @drop.prevent="dropToSys(sys.name, $event)">
              <div class="flex items-center gap-2 mb-3 px-1">
                <span class="text-base">{{ sys.icon }}</span>
                <h3 class="text-xs font-bold text-gray-500 uppercase tracking-wider">{{ sys.name }}</h3>
                <span class="text-xs text-gray-400">({{ sys.count }})</span>
                <button @click.stop="openBatch(sys.name)"
                  class="ml-auto flex items-center gap-1 px-2.5 py-1 bg-amber-100 text-amber-700 text-xs font-semibold rounded-lg hover:bg-amber-200 transition-colors">
                  ⚡ 일괄 입력
                </button>
              </div>
              <div :class="gridClass">
                <SiteCard v-for="bm in getBySys(sys.name)" :key="bm.id"
                  :bm="bm" :active="panel.bm?.id === bm.id"
                  @select="openPanel(bm)" @delete="confirmDeleteBm(bm)" />
              </div>
            </section>
          </template>
          <!-- 시스템 선택 or 검색 결과 -->
          <template v-else>
            <div v-if="visibleBookmarks.length === 0" class="text-center py-24 text-gray-400">
              <p class="text-4xl mb-3">🔍</p>
              <p class="text-sm">결과가 없습니다</p>
            </div>
            <div v-else :class="gridClass">
              <SiteCard v-for="bm in visibleBookmarks" :key="bm.id"
                :bm="bm" :active="panel.bm?.id === bm.id"
                @select="openPanel(bm)" @delete="confirmDeleteBm(bm)" />
            </div>
          </template>
        </div>

        <!-- 우측 편집 패널 -->
        <transition name="panel-slide">
          <aside v-if="panel.open" class="w-80 shrink-0 bg-white border-l border-gray-200 flex flex-col overflow-hidden shadow-xl">
            <div class="flex items-center justify-between px-5 py-4 border-b border-gray-200 shrink-0">
              <h3 class="text-sm font-bold text-gray-800">{{ panel.isNew ? '사이트 추가' : '사이트 수정' }}</h3>
              <button @click="closePanel" class="w-7 h-7 flex items-center justify-center rounded-md text-gray-400 hover:bg-gray-100 transition-colors text-lg">&times;</button>
            </div>
            <div class="flex-1 overflow-y-auto px-5 py-4 space-y-5">
              <!-- 사이트명 -->
              <div>
                <label class="block text-xs font-semibold text-gray-500 mb-1.5">사이트명 <span class="text-red-400">*</span></label>
                <input v-model="form.name" type="text"
                  class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="사이트 이름" />
              </div>
              <!-- URL -->
              <div>
                <label class="block text-xs font-semibold text-gray-500 mb-1.5">URL <span class="text-red-400">*</span></label>
                <input v-model="form.url" type="url"
                  class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="http://..." />
                <a v-if="form.url" :href="form.url" target="_blank" rel="noopener noreferrer"
                  class="text-xs text-blue-500 hover:underline mt-1 block truncate">{{ form.url }}</a>
              </div>
              <!-- 시스템 -->
              <div>
                <label class="block text-xs font-semibold text-gray-500 mb-1.5">시스템 <span class="text-red-400">*</span></label>
                <select v-model="form.system"
                  class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">선택하세요</option>
                  <option v-for="s in allSystems" :key="s" :value="s">{{ s }}</option>
                  <option value="__new__">+ 새 시스템 입력</option>
                </select>
                <input v-if="form.system === '__new__'" v-model="form.newSystem" type="text"
                  class="w-full mt-2 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="새 시스템명" />
              </div>
              <!-- 카테고리 -->
              <div>
                <label class="block text-xs font-semibold text-gray-500 mb-1.5">카테고리 <span class="text-red-400">*</span></label>
                <select v-model="form.category"
                  class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">선택하세요</option>
                  <option v-for="c in allCategories" :key="c" :value="c">{{ c }}</option>
                  <option value="__new__">+ 새 카테고리 입력</option>
                </select>
                <input v-if="form.category === '__new__'" v-model="form.newCategory" type="text"
                  class="w-full mt-2 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="새 카테고리명" />
              </div>
              <!-- 구축연도 / 담당(직영) / 구축업체 / 담당(업체) 2×2 그리드 -->
              <div class="grid grid-cols-2 gap-3">
                <!-- 구축연도 -->
                <div>
                  <label class="block text-xs font-semibold text-gray-500 mb-1.5">구축연도</label>
                  <input v-model="form.builtYear" type="text" maxlength="10"
                    class="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="직접 입력" />
                  <div class="flex flex-wrap gap-1 mt-1.5">
                    <button v-for="y in store.state.masters.years" :key="y"
                      @click="form.builtYear = (form.builtYear === y ? '' : y)"
                      class="px-2 py-0.5 text-xs rounded-full border transition-colors"
                      :class="form.builtYear === y
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400 hover:text-blue-600'">
                      {{ y }}
                    </button>
                  </div>
                </div>
                <!-- 담당(직영) -->
                <div>
                  <label class="block text-xs font-semibold text-gray-500 mb-1.5">담당(직영)</label>
                  <input v-model="form.manager" type="text"
                    class="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="직접 입력 또는 선택" />
                  <div v-if="store.state.masters.managers.length" class="flex flex-wrap gap-1 mt-1.5">
                    <button v-for="m in store.state.masters.managers" :key="m"
                      @click="form.manager = (form.manager === m ? '' : m)"
                      class="px-2 py-0.5 text-xs rounded-full border transition-colors"
                      :class="form.manager === m
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400 hover:text-blue-600'">
                      {{ m }}
                    </button>
                  </div>
                  <p v-else class="text-xs text-gray-400 mt-1.5">마스터 탭에서 등록하세요</p>
                </div>
                <!-- 구축업체 -->
                <div>
                  <label class="block text-xs font-semibold text-gray-500 mb-1.5">구축업체</label>
                  <input v-model="form.builder" type="text"
                    class="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="직접 입력 또는 선택" />
                  <div v-if="store.state.masters.builders.length" class="flex flex-wrap gap-1 mt-1.5">
                    <button v-for="b in store.state.masters.builders" :key="b"
                      @click="form.builder = (form.builder === b ? '' : b)"
                      class="px-2 py-0.5 text-xs rounded-full border transition-colors"
                      :class="form.builder === b
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400 hover:text-blue-600'">
                      {{ b }}
                    </button>
                  </div>
                  <p v-else class="text-xs text-gray-400 mt-1.5">마스터 탭에서 등록하세요</p>
                </div>
                <!-- 담당(업체) -->
                <div>
                  <label class="block text-xs font-semibold text-gray-500 mb-1.5">담당(업체)</label>
                  <input v-model="form.managerVendor" type="text"
                    class="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="직접 입력 또는 선택" />
                  <div v-if="store.state.masters.managerVendors.length" class="flex flex-wrap gap-1 mt-1.5">
                    <button v-for="mv in store.state.masters.managerVendors" :key="mv"
                      @click="form.managerVendor = (form.managerVendor === mv ? '' : mv)"
                      class="px-2 py-0.5 text-xs rounded-full border transition-colors"
                      :class="form.managerVendor === mv
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400 hover:text-blue-600'">
                      {{ mv }}
                    </button>
                  </div>
                  <p v-else class="text-xs text-gray-400 mt-1.5">마스터 탭에서 등록하세요</p>
                </div>
              </div>
            </div>
            <div class="px-5 py-4 border-t border-gray-200 flex gap-2 shrink-0">
              <template v-if="panel.isNew">
                <button @click="closePanel"
                  class="flex-1 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">취소</button>
                <button @click="saveForm" :disabled="!isFormValid"
                  class="flex-1 py-2 text-sm bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">추가</button>
              </template>
              <template v-else>
                <div class="flex items-center gap-1.5 px-1">
                  <svg class="w-3.5 h-3.5 text-green-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"/></svg>
                  <span class="text-xs text-green-500 font-medium">자동 저장</span>
                </div>
                <button @click="closePanel"
                  class="flex-1 py-2 text-sm bg-gray-800 text-white font-medium rounded-lg hover:bg-gray-900 transition-colors">닫기</button>
              </template>
            </div>
          </aside>
        </transition>
      </div>

      <!-- ── 마스터 데이터 탭 ── -->
      <div v-else-if="activeTab === 'masters'" class="flex-1 overflow-y-auto p-6">
        <div class="max-w-2xl mx-auto space-y-6">

          <!-- 시스템 마스터 -->
          <section class="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
            <div class="flex items-center justify-between px-5 py-3.5 border-b border-gray-100">
              <div>
                <h3 class="text-sm font-bold text-gray-800">🗂️ 시스템</h3>
                <p class="text-xs text-gray-400 mt-0.5">사이트를 그룹핑하는 시스템 단위 (사이드바 네비게이션)</p>
              </div>
              <span class="text-xs bg-gray-100 text-gray-500 rounded-full px-2 py-0.5">{{ store.getSystems().length }}개</span>
            </div>
            <div class="p-5">
              <div class="flex gap-2 mb-4">
                <input v-model="newSystem" type="text" @keydown.enter="addSystemEntry"
                  class="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="시스템명 입력 후 Enter" />
                <button @click="addSystemEntry" :disabled="!newSystem.trim()"
                  class="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">추가</button>
              </div>
              <p class="text-xs text-gray-400 mb-3 flex items-center gap-1">
                <svg class="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16V4m0 0L3 8m4-4l4 4M17 8v12m0 0l4-4m-4 4l-4-4"/></svg>
                드래그로 순서를 변경할 수 있습니다
              </p>
              <div v-if="store.getSystems().length" class="space-y-1.5">
                <div v-for="sys in store.getSystems()" :key="sys.name"
                  draggable="true"
                  @dragstart="sysDragSrc = sys.name"
                  @dragover.prevent="sysDragOver = sys.name"
                  @dragleave="sysDragLeave($event)"
                  @drop.prevent="dropSystem(sys.name)"
                  @dragend="sysDragSrc = null; sysDragOver = null"
                  class="flex items-center gap-2 px-3 py-2 rounded-lg border text-sm cursor-grab active:cursor-grabbing select-none transition-all"
                  :class="sysDragOver === sys.name
                    ? 'bg-blue-50 border-blue-300 shadow-sm'
                    : sysDragSrc === sys.name
                      ? 'opacity-40 border-gray-200 bg-gray-50'
                      : 'bg-gray-50 border-gray-200 hover:border-gray-300 hover:bg-white'">
                  <svg class="w-4 h-4 text-gray-300 shrink-0" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M9 5a1 1 0 110-2 1 1 0 010 2zm6 0a1 1 0 110-2 1 1 0 010 2zM9 12a1 1 0 110-2 1 1 0 010 2zm6 0a1 1 0 110-2 1 1 0 010 2zM9 19a1 1 0 110-2 1 1 0 010 2zm6 0a1 1 0 110-2 1 1 0 010 2z"/>
                  </svg>
                  <span class="text-base shrink-0">{{ sys.icon }}</span>
                  <span class="font-medium text-gray-800 flex-1 truncate">{{ sys.name }}</span>
                  <span class="text-xs text-gray-400 shrink-0 bg-gray-100 rounded-full px-2 py-0.5">{{ sys.count }}개</span>
                  <button v-if="sys.count === 0" @click.stop="store.removeSystemMaster(sys.name)"
                    class="w-5 h-5 flex items-center justify-center text-gray-300 hover:text-red-500 hover:bg-red-50 rounded transition-colors shrink-0"
                    title="빈 시스템 제거">&times;</button>
                  <span v-else class="w-5 h-5 flex items-center justify-center text-gray-200 text-xs shrink-0" title="사이트가 있는 시스템은 사이트 탭에서 삭제하세요">🔒</span>
                </div>
              </div>
              <p v-else class="text-sm text-gray-400 text-center py-4">사이트를 추가하면 시스템이 자동 생성됩니다</p>
            </div>
          </section>

          <!-- 카테고리 마스터 -->
          <section class="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
            <div class="flex items-center justify-between px-5 py-3.5 border-b border-gray-100">
              <div>
                <h3 class="text-sm font-bold text-gray-800">🏷️ 카테고리</h3>
                <p class="text-xs text-gray-400 mt-0.5">시스템의 성격·유형 분류 (필터링 용도)</p>
              </div>
              <span class="text-xs bg-gray-100 text-gray-500 rounded-full px-2 py-0.5">{{ store.getCategories().length }}개</span>
            </div>
            <div class="p-5">
              <div class="flex gap-2 mb-4">
                <input v-model="newCategory" type="text" @keydown.enter="addCategoryEntry"
                  class="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="카테고리명 입력 후 Enter" />
                <button @click="addCategoryEntry" :disabled="!newCategory.trim()"
                  class="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">추가</button>
              </div>
              <p class="text-xs text-gray-400 mb-3 flex items-center gap-1">
                <svg class="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16V4m0 0L3 8m4-4l4 4M17 8v12m0 0l4-4m-4 4l-4-4"/></svg>
                드래그로 순서를 변경할 수 있습니다
              </p>
              <div v-if="store.getCategories().length" class="space-y-1.5">
                <div v-for="cat in store.getCategories()" :key="cat.name"
                  draggable="true"
                  @dragstart="catDragSrc = cat.name"
                  @dragover.prevent="catDragOver = cat.name"
                  @dragleave="catDragLeave($event)"
                  @drop.prevent="dropCategory(cat.name)"
                  @dragend="catDragSrc = null; catDragOver = null"
                  class="flex items-center gap-2 px-3 py-2 rounded-lg border text-sm cursor-grab active:cursor-grabbing select-none transition-all"
                  :class="catDragOver === cat.name
                    ? 'bg-blue-50 border-blue-300 shadow-sm'
                    : catDragSrc === cat.name
                      ? 'opacity-40 border-gray-200 bg-gray-50'
                      : 'bg-gray-50 border-gray-200 hover:border-gray-300 hover:bg-white'">
                  <svg class="w-4 h-4 text-gray-300 shrink-0" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M9 5a1 1 0 110-2 1 1 0 010 2zm6 0a1 1 0 110-2 1 1 0 010 2zM9 12a1 1 0 110-2 1 1 0 010 2zm6 0a1 1 0 110-2 1 1 0 010 2zM9 19a1 1 0 110-2 1 1 0 010 2zm6 0a1 1 0 110-2 1 1 0 010 2z"/>
                  </svg>
                  <span class="text-base shrink-0">{{ cat.icon }}</span>
                  <span class="font-medium text-gray-800 flex-1 truncate">{{ cat.name }}</span>
                  <span class="text-xs text-gray-400 shrink-0 bg-gray-100 rounded-full px-2 py-0.5">{{ cat.count }}개</span>
                  <button v-if="cat.count === 0" @click.stop="store.removeCategoryMaster(cat.name)"
                    class="w-5 h-5 flex items-center justify-center text-gray-300 hover:text-red-500 hover:bg-red-50 rounded transition-colors shrink-0"
                    title="빈 카테고리 제거">&times;</button>
                  <span v-else class="w-5 h-5 flex items-center justify-center text-gray-200 text-xs shrink-0" title="사이트가 있는 카테고리는 사이트를 먼저 변경하세요">🔒</span>
                </div>
              </div>
              <p v-else class="text-sm text-gray-400 text-center py-4">사이트를 추가하면 카테고리가 자동 생성됩니다</p>
            </div>
          </section>

          <!-- 구축 마스터 -->
          <section class="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
            <div class="flex items-center justify-between px-5 py-3.5 border-b border-gray-100">
              <div>
                <h3 class="text-sm font-bold text-gray-800">🔧 구축</h3>
                <p class="text-xs text-gray-400 mt-0.5">시스템을 구축한 업체</p>
              </div>
              <span class="text-xs bg-gray-100 text-gray-500 rounded-full px-2 py-0.5">{{ store.state.masters.builders.length }}개</span>
            </div>
            <div class="p-5">
              <div class="flex gap-2 mb-4">
                <input v-model="newBuilder" type="text" @keydown.enter="addBuilderEntry"
                  class="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="업체명 입력 후 Enter" />
                <button @click="addBuilderEntry" :disabled="!newBuilder.trim()"
                  class="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">추가</button>
              </div>
              <div v-if="store.state.masters.builders.length" class="flex flex-wrap gap-2">
                <span v-for="b in store.state.masters.builders" :key="b"
                  class="flex items-center gap-1 pl-3 pr-2 py-1.5 bg-gray-50 border border-gray-200 rounded-full text-sm text-gray-700 group hover:border-red-200 hover:bg-red-50 transition-colors">
                  {{ b }}
                  <button @click="store.removeMaster('builders', b)"
                    class="w-4 h-4 flex items-center justify-center text-gray-400 group-hover:text-red-500 transition-colors font-bold text-base leading-none">&times;</button>
                </span>
              </div>
              <p v-else class="text-sm text-gray-400 text-center py-4">등록된 업체가 없습니다</p>
            </div>
          </section>

          <!-- 담당(직영) -->
          <section class="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
            <div class="flex items-center justify-between px-5 py-3.5 border-b border-gray-100">
              <div>
                <h3 class="text-sm font-bold text-gray-800">👤 담당(직영)</h3>
                <p class="text-xs text-gray-400 mt-0.5">내부 직영 담당자</p>
              </div>
              <span class="text-xs bg-gray-100 text-gray-500 rounded-full px-2 py-0.5">{{ store.state.masters.managers.length }}개</span>
            </div>
            <div class="p-5">
              <div class="flex gap-2 mb-4">
                <input v-model="newManager" type="text" @keydown.enter="addManagerEntry"
                  class="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="담당자 이름 입력 후 Enter" />
                <button @click="addManagerEntry" :disabled="!newManager.trim()"
                  class="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">추가</button>
              </div>
              <div v-if="store.state.masters.managers.length" class="flex flex-wrap gap-2">
                <span v-for="m in store.state.masters.managers" :key="m"
                  class="flex items-center gap-1 pl-3 pr-2 py-1.5 bg-gray-50 border border-gray-200 rounded-full text-sm text-gray-700 group hover:border-red-200 hover:bg-red-50 transition-colors">
                  {{ m }}
                  <button @click="store.removeMaster('managers', m)"
                    class="w-4 h-4 flex items-center justify-center text-gray-400 group-hover:text-red-500 transition-colors font-bold text-base leading-none">&times;</button>
                </span>
              </div>
              <p v-else class="text-sm text-gray-400 text-center py-4">등록된 담당자가 없습니다</p>
            </div>
          </section>

          <!-- 담당(업체) -->
          <section class="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
            <div class="flex items-center justify-between px-5 py-3.5 border-b border-gray-100">
              <div>
                <h3 class="text-sm font-bold text-gray-800">🤝 담당(업체)</h3>
                <p class="text-xs text-gray-400 mt-0.5">업체 측 담당자</p>
              </div>
              <span class="text-xs bg-gray-100 text-gray-500 rounded-full px-2 py-0.5">{{ (store.state.masters.managerVendors ?? []).length }}개</span>
            </div>
            <div class="p-5">
              <div class="flex gap-2 mb-4">
                <input v-model="newManagerVendor" type="text" @keydown.enter="addManagerVendorEntry"
                  class="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="업체 담당자 이름 입력 후 Enter" />
                <button @click="addManagerVendorEntry" :disabled="!newManagerVendor.trim()"
                  class="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">추가</button>
              </div>
              <div v-if="store.state.masters.managerVendors?.length" class="flex flex-wrap gap-2">
                <span v-for="mv in store.state.masters.managerVendors" :key="mv"
                  class="flex items-center gap-1 pl-3 pr-2 py-1.5 bg-gray-50 border border-gray-200 rounded-full text-sm text-gray-700 group hover:border-red-200 hover:bg-red-50 transition-colors">
                  {{ mv }}
                  <button @click="store.removeMaster('managerVendors', mv)"
                    class="w-4 h-4 flex items-center justify-center text-gray-400 group-hover:text-red-500 transition-colors font-bold text-base leading-none">&times;</button>
                </span>
              </div>
              <p v-else class="text-sm text-gray-400 text-center py-4">등록된 업체 담당자가 없습니다</p>
            </div>
          </section>

          <!-- 구축연도 -->
          <section class="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
            <div class="flex items-center justify-between px-5 py-3.5 border-b border-gray-100">
              <div>
                <h3 class="text-sm font-bold text-gray-800">📅 구축연도</h3>
                <p class="text-xs text-gray-400 mt-0.5">자주 사용하는 연도 미리 등록</p>
              </div>
              <span class="text-xs bg-gray-100 text-gray-500 rounded-full px-2 py-0.5">{{ store.state.masters.years.length }}개</span>
            </div>
            <div class="p-5">
              <div class="flex gap-2 mb-4">
                <input v-model="newYear" type="text" maxlength="10" @keydown.enter="addYearEntry"
                  class="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="연도 입력 (예: 2024)" />
                <button @click="addYearEntry" :disabled="!newYear.trim()"
                  class="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">추가</button>
              </div>
              <div v-if="store.state.masters.years.length" class="flex flex-wrap gap-2">
                <span v-for="y in store.state.masters.years" :key="y"
                  class="flex items-center gap-1 pl-3 pr-2 py-1.5 bg-gray-50 border border-gray-200 rounded-full text-sm text-gray-700 group hover:border-red-200 hover:bg-red-50 transition-colors">
                  {{ y }}
                  <button @click="store.removeMaster('years', y)"
                    class="w-4 h-4 flex items-center justify-center text-gray-400 group-hover:text-red-500 transition-colors font-bold text-base leading-none">&times;</button>
                </span>
              </div>
            </div>
          </section>

        </div>
      </div>

    </div>

    <!-- ── 일괄 입력 모달 ── -->
    <Teleport to="body">
      <div v-if="batchModal.open" class="fixed inset-0 z-50 flex items-center justify-center bg-black/40" @click.self="batchModal.open = false">
        <div class="bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4">
          <div class="flex items-center justify-between px-5 py-4 border-b">
            <div>
              <h3 class="text-sm font-bold text-gray-800">⚡ 일괄 입력</h3>
              <p class="text-xs text-gray-400 mt-0.5">{{ batchModal.system }} 시스템 전체 적용</p>
            </div>
            <button @click="batchModal.open = false" class="text-gray-400 hover:text-gray-600 text-xl leading-none">&times;</button>
          </div>
          <div class="px-5 py-4 space-y-5">
            <!-- 카테고리 -->
            <div class="flex items-start gap-3">
              <input type="checkbox" v-model="batchModal.applyCategory" id="b-cat"
                class="mt-2.5 w-4 h-4 rounded accent-blue-600 cursor-pointer" />
              <div class="flex-1">
                <label for="b-cat" class="block text-xs font-semibold text-gray-600 mb-1.5 cursor-pointer">카테고리</label>
                <select v-model="batchModal.category"
                  :disabled="!batchModal.applyCategory"
                  class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 disabled:text-gray-400"
                  @change="batchModal.applyCategory = true">
                  <option value="">선택하세요</option>
                  <option v-for="c in allCategories" :key="c" :value="c">{{ c }}</option>
                </select>
              </div>
            </div>
            <!-- 구축연도 -->
            <div class="flex items-start gap-3">
              <input type="checkbox" v-model="batchModal.applyYear" id="b-year"
                class="mt-2.5 w-4 h-4 rounded accent-blue-600 cursor-pointer" />
              <div class="flex-1">
                <label for="b-year" class="block text-xs font-semibold text-gray-600 mb-1.5 cursor-pointer">구축연도</label>
                <input v-model="batchModal.builtYear" type="text"
                  :disabled="!batchModal.applyYear"
                  class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 disabled:text-gray-400"
                  placeholder="직접 입력" />
                <div class="flex flex-wrap gap-1.5 mt-2">
                  <button v-for="y in store.state.masters.years" :key="y"
                    @click="batchModal.builtYear = y; batchModal.applyYear = true"
                    class="px-2.5 py-0.5 text-xs rounded-full border transition-colors"
                    :class="batchModal.builtYear === y && batchModal.applyYear
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400 hover:text-blue-600'">
                    {{ y }}
                  </button>
                </div>
              </div>
            </div>
            <!-- 구축 -->
            <div class="flex items-start gap-3">
              <input type="checkbox" v-model="batchModal.applyBuilder" id="b-builder"
                class="mt-2.5 w-4 h-4 rounded accent-blue-600 cursor-pointer" />
              <div class="flex-1">
                <label for="b-builder" class="block text-xs font-semibold text-gray-600 mb-1.5 cursor-pointer">구축</label>
                <input v-model="batchModal.builder" type="text"
                  :disabled="!batchModal.applyBuilder"
                  class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 disabled:text-gray-400"
                  placeholder="직접 입력 또는 아래서 선택" />
                <div v-if="store.state.masters.builders.length" class="flex flex-wrap gap-1.5 mt-2">
                  <button v-for="b in store.state.masters.builders" :key="b"
                    @click="batchModal.builder = b; batchModal.applyBuilder = true"
                    class="px-2.5 py-0.5 text-xs rounded-full border transition-colors"
                    :class="batchModal.builder === b && batchModal.applyBuilder
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400 hover:text-blue-600'">
                    {{ b }}
                  </button>
                </div>
              </div>
            </div>
            <!-- 담당(직영) -->
            <div class="flex items-start gap-3">
              <input type="checkbox" v-model="batchModal.applyManager" id="b-manager"
                class="mt-2.5 w-4 h-4 rounded accent-blue-600 cursor-pointer" />
              <div class="flex-1">
                <label for="b-manager" class="block text-xs font-semibold text-gray-600 mb-1.5 cursor-pointer">담당(직영)</label>
                <input v-model="batchModal.manager" type="text"
                  :disabled="!batchModal.applyManager"
                  class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 disabled:text-gray-400"
                  placeholder="직접 입력 또는 아래서 선택" />
                <div v-if="store.state.masters.managers.length" class="flex flex-wrap gap-1.5 mt-2">
                  <button v-for="m in store.state.masters.managers" :key="m"
                    @click="batchModal.manager = m; batchModal.applyManager = true"
                    class="px-2.5 py-0.5 text-xs rounded-full border transition-colors"
                    :class="batchModal.manager === m && batchModal.applyManager
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400 hover:text-blue-600'">
                    {{ m }}
                  </button>
                </div>
              </div>
            </div>
            <!-- 담당(업체) -->
            <div class="flex items-start gap-3">
              <input type="checkbox" v-model="batchModal.applyManagerVendor" id="b-mv"
                class="mt-2.5 w-4 h-4 rounded accent-blue-600 cursor-pointer" />
              <div class="flex-1">
                <label for="b-mv" class="block text-xs font-semibold text-gray-600 mb-1.5 cursor-pointer">담당(업체)</label>
                <input v-model="batchModal.managerVendor" type="text"
                  :disabled="!batchModal.applyManagerVendor"
                  class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 disabled:text-gray-400"
                  placeholder="직접 입력 또는 아래서 선택" />
                <div v-if="store.state.masters.managerVendors?.length" class="flex flex-wrap gap-1.5 mt-2">
                  <button v-for="mv in store.state.masters.managerVendors" :key="mv"
                    @click="batchModal.managerVendor = mv; batchModal.applyManagerVendor = true"
                    class="px-2.5 py-0.5 text-xs rounded-full border transition-colors"
                    :class="batchModal.managerVendor === mv && batchModal.applyManagerVendor
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400 hover:text-blue-600'">
                    {{ mv }}
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div class="px-5 py-4 border-t flex justify-between items-center">
            <p class="text-xs text-gray-400">체크한 항목만 덮어씁니다</p>
            <div class="flex gap-2">
              <button @click="batchModal.open = false"
                class="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50">취소</button>
              <button @click="saveBatch"
                :disabled="!batchModal.applyYear && !batchModal.applyBuilder && !batchModal.applyManager && !batchModal.applyManagerVendor && !batchModal.applyCategory"
                class="px-4 py-2 text-sm bg-amber-500 text-white font-medium rounded-lg hover:bg-amber-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                일괄 적용
              </button>
            </div>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- 시스템 이름변경/추가 모달 -->
    <Teleport to="body">
      <div v-if="sysModal.open" class="fixed inset-0 z-50 flex items-center justify-center bg-black/40" @click.self="sysModal.open = false">
        <div class="bg-white rounded-2xl shadow-2xl w-full max-w-xs mx-4">
          <div class="flex items-center justify-between px-5 py-4 border-b">
            <h3 class="text-sm font-bold text-gray-800">{{ sysModal.isNew ? '시스템 추가' : '이름 변경' }}</h3>
            <button @click="sysModal.open = false" class="text-gray-400 hover:text-gray-600 text-lg">&times;</button>
          </div>
          <div class="px-5 py-4">
            <input v-model="sysModal.newName" type="text" @keydown.enter="saveSysModal"
              class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              :placeholder="sysModal.isNew ? '시스템명 입력' : sysModal.oldName" />
          </div>
          <div class="px-5 py-4 border-t flex justify-end gap-2">
            <button @click="sysModal.open = false" class="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50">취소</button>
            <button @click="saveSysModal" :disabled="!sysModal.newName.trim()"
              class="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-40">저장</button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- 삭제 확인 모달 -->
    <Teleport to="body">
      <div v-if="deleteConfirm.open" class="fixed inset-0 z-50 flex items-center justify-center bg-black/40" @click.self="deleteConfirm.open = false">
        <div class="bg-white rounded-2xl shadow-2xl w-full max-w-xs mx-4">
          <div class="px-5 py-5">
            <h3 class="text-sm font-bold text-gray-800 mb-2">삭제 확인</h3>
            <p class="text-sm text-gray-600">
              <span class="font-semibold text-gray-900">{{ deleteConfirm.label }}</span>
              {{ deleteConfirm.isSys ? ' 시스템과 소속 사이트 전체를 삭제할까요?' : '을(를) 삭제할까요?' }}
            </p>
          </div>
          <div class="px-5 py-4 border-t flex justify-end gap-2">
            <button @click="deleteConfirm.open = false" class="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50">취소</button>
            <button @click="doDelete" class="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700">삭제</button>
          </div>
        </div>
      </div>
    </Teleport>

  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, nextTick } from 'vue'
import { store } from '../store.js'
import SiteCard from '../components/SiteCard.vue'

const tabs = [
  { key: 'sites',   label: '목록' },
  { key: 'masters', label: '마스터 데이터' },
]
const activeTab = ref('sites')

function switchTab(key) {
  activeTab.value = key
  closePanel()
}

const selectedSys = ref(null)
const search = ref('')
const systemStats   = computed(() => store.getSystems())
const allSystems    = computed(() => [...new Set(store.state.bookmarks.map(b => b.system).filter(Boolean))].sort())
const allCategories = computed(() => [...new Set(store.state.bookmarks.map(b => b.category).filter(Boolean))].sort())

const getBySys = (sys) => store.state.bookmarks.filter(b => b.system === sys)

const visibleBookmarks = computed(() => {
  let r = store.state.bookmarks
  if (selectedSys.value) r = r.filter(b => b.system === selectedSys.value)
  if (search.value.trim()) {
    const q = search.value.trim().toLowerCase()
    r = r.filter(b =>
      b.name.toLowerCase().includes(q) ||
      b.url.toLowerCase().includes(q) ||
      (b.system ?? '').toLowerCase().includes(q) ||
      (b.category ?? '').toLowerCase().includes(q) ||
      (b.builder ?? '').toLowerCase().includes(q) ||
      (b.manager ?? '').toLowerCase().includes(q)
    )
  }
  return r
})

function selectSys(name) {
  selectedSys.value = name
  search.value = ''
  closePanel()
}

const gridClass = computed(() =>
  panel.open
    ? 'grid grid-cols-2 gap-3'
    : 'grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3'
)

// ── 드래그 앤 드랍 ──────────────────────────────────────────
const dragOverSys        = ref(null)
const sectionDragOverSys = ref(null)

function onSidebarDragLeave(event) {
  if (!event.currentTarget.contains(event.relatedTarget)) dragOverSys.value = null
}

function onSectionDragLeave(event) {
  if (!event.currentTarget.contains(event.relatedTarget)) sectionDragOverSys.value = null
}

function dropToSys(sysName, event) {
  const id = Number(event.dataTransfer.getData('text/plain'))
  if (id && sysName) {
    const bm = store.state.bookmarks.find(b => b.id === id)
    if (bm && bm.system !== sysName) {
      store.updateBookmark(id, { system: sysName })
      if (panel.bm?.id === id) {
        panel.bm = store.state.bookmarks.find(b => b.id === id)
        form.system = sysName
      }
    }
  }
  dragOverSys.value = null
  sectionDragOverSys.value = null
}

// ── 편집 패널 ────────────────────────────────────────────────
const panel = reactive({ open: false, isNew: false, bm: null })
const form  = reactive({ id: null, name: '', url: '', system: '', newSystem: '', category: '', newCategory: '', builtYear: '', builder: '', manager: '', managerVendor: '' })

const isFormValid = computed(() => {
  const sys = form.system === '__new__' ? form.newSystem.trim() : form.system
  const cat = form.category === '__new__' ? form.newCategory.trim() : form.category
  return form.name.trim() && form.url.trim() && sys && cat
})

function openPanel(bm) {
  _panelJustOpened = true
  Object.assign(form, { ...bm, newSystem: '', newCategory: '' })
  panel.bm    = bm
  panel.isNew = false
  panel.open  = true
  nextTick(() => { _panelJustOpened = false })
}

function openAdd() {
  Object.assign(form, {
    id: null, name: '', url: '',
    system: selectedSys.value ?? '', newSystem: '',
    category: '', newCategory: '', builtYear: '', builder: '', manager: '', managerVendor: ''
  })
  panel.bm    = null
  panel.isNew = true
  panel.open  = true
}

function closePanel() {
  panel.open = false
  panel.bm   = null
}

// ── 자동 저장 ────────────────────────────────────────────────
let _panelJustOpened = false
let _autoSaveTimer   = null

function _buildPayload() {
  const resolvedSys = form.system   === '__new__' ? form.newSystem.trim()   : form.system
  const resolvedCat = form.category === '__new__' ? form.newCategory.trim() : form.category
  return {
    name: form.name.trim(), url: form.url.trim(),
    system: resolvedSys, category: resolvedCat,
    builtYear: form.builtYear.trim(), builder: form.builder.trim(),
    manager: form.manager.trim(), managerVendor: form.managerVendor.trim(),
  }
}

function _persistPayload(payload) {
  if (payload.builder)       store.addMaster('builders',       payload.builder)
  if (payload.manager)       store.addMaster('managers',       payload.manager)
  if (payload.managerVendor) store.addMaster('managerVendors', payload.managerVendor)
  if (payload.builtYear)     store.addMaster('years',          payload.builtYear)
}

watch(form, () => {
  if (_panelJustOpened || !panel.open || panel.isNew || !isFormValid.value) return
  clearTimeout(_autoSaveTimer)
  _autoSaveTimer = setTimeout(() => {
    if (!panel.open || panel.isNew || !isFormValid.value) return
    const payload = _buildPayload()
    store.updateBookmark(form.id, payload)
    _persistPayload(payload)
  }, 300)
}, { deep: true })

function saveForm() {
  if (!isFormValid.value) return
  const payload = _buildPayload()
  if (panel.isNew) {
    store.addBookmark(payload)
    _persistPayload(payload)
  }
  closePanel()
}

// ── 일괄 입력 ────────────────────────────────────────────────
const batchModal = reactive({
  open: false, system: '',
  category: '', builtYear: '', builder: '', manager: '', managerVendor: '',
  applyCategory: false, applyYear: false, applyBuilder: false, applyManager: false, applyManagerVendor: false,
})

function openBatch(sysName) {
  Object.assign(batchModal, {
    open: true, system: sysName,
    category: '', builtYear: '', builder: '', manager: '', managerVendor: '',
    applyCategory: false, applyYear: false, applyBuilder: false, applyManager: false, applyManagerVendor: false,
  })
}

function saveBatch() {
  store.batchUpdateSystem(batchModal.system, {
    category:      batchModal.category,
    builtYear:     batchModal.builtYear.trim(),
    builder:       batchModal.builder.trim(),
    manager:            batchModal.manager.trim(),
    managerVendor:      batchModal.managerVendor.trim(),
    applyCategory:      batchModal.applyCategory,
    applyYear:          batchModal.applyYear,
    applyBuilder:       batchModal.applyBuilder,
    applyManager:       batchModal.applyManager,
    applyManagerVendor: batchModal.applyManagerVendor,
  })
  if (batchModal.applyBuilder && batchModal.builder.trim())
    store.addMaster('builders', batchModal.builder.trim())
  if (batchModal.applyManager && batchModal.manager.trim())
    store.addMaster('managers', batchModal.manager.trim())
  if (batchModal.applyManagerVendor && batchModal.managerVendor.trim())
    store.addMaster('managerVendors', batchModal.managerVendor.trim())
  if (batchModal.applyYear && batchModal.builtYear.trim())
    store.addMaster('years', batchModal.builtYear.trim())
  batchModal.open = false
}

// ── 마스터 데이터 입력 ───────────────────────────────────────
const newBuilder       = ref('')
const newManager       = ref('')
const newManagerVendor = ref('')
const newYear          = ref('')
const newSystem        = ref('')
const newCategory      = ref('')

const sysDragSrc  = ref(null)
const sysDragOver = ref(null)
const catDragSrc  = ref(null)
const catDragOver = ref(null)

function addBuilderEntry()       { store.addMaster('builders',       newBuilder.value);       newBuilder.value       = '' }
function addManagerEntry()       { store.addMaster('managers',       newManager.value);       newManager.value       = '' }
function addManagerVendorEntry() { store.addMaster('managerVendors', newManagerVendor.value); newManagerVendor.value = '' }
function addYearEntry()          { store.addMaster('years',          newYear.value);          newYear.value          = '' }
function addSystemEntry()        { store.addSystem(newSystem.value);                          newSystem.value        = '' }
function addCategoryEntry()      { store.addCategory(newCategory.value);                      newCategory.value      = '' }

function sysDragLeave(e) {
  if (!e.currentTarget.contains(e.relatedTarget)) sysDragOver.value = null
}
function dropSystem(targetName) {
  const src = sysDragSrc.value
  if (!src || src === targetName) return
  const names     = store.getSystems().map(s => s.name)
  const from      = names.indexOf(src)
  const to        = names.indexOf(targetName)
  const reordered = [...names]
  reordered.splice(from, 1)
  reordered.splice(to, 0, src)
  store.setSystemOrder(reordered)
  sysDragSrc.value  = null
  sysDragOver.value = null
}

function catDragLeave(e) {
  if (!e.currentTarget.contains(e.relatedTarget)) catDragOver.value = null
}
function dropCategory(targetName) {
  const src = catDragSrc.value
  if (!src || src === targetName) return
  const names     = store.getCategories().map(c => c.name)
  const from      = names.indexOf(src)
  const to        = names.indexOf(targetName)
  const reordered = [...names]
  reordered.splice(from, 1)
  reordered.splice(to, 0, src)
  store.setCategoryOrder(reordered)
  catDragSrc.value  = null
  catDragOver.value = null
}

// ── 시스템 모달 ──────────────────────────────────────────────
const sysModal = reactive({ open: false, isNew: false, oldName: '', newName: '' })
function openAddSys()         { Object.assign(sysModal, { isNew: true,  oldName: '', newName: '', open: true }) }
function openRenameSys(name)  { Object.assign(sysModal, { isNew: false, oldName: name, newName: '', open: true }) }
function saveSysModal() {
  const n = sysModal.newName.trim()
  if (!n) return
  if (sysModal.isNew) {
    store.addSystem(n)
  } else {
    store.renameSystem(sysModal.oldName, n)
    if (selectedSys.value === sysModal.oldName) selectedSys.value = n
  }
  sysModal.open = false
}

// ── 데이터 내보내기 ─────────────────────────────────────────────
function exportBookmarksJS() {
  const bms = store.state.bookmarks
  const allSystems    = [...new Set(bms.map(b => b.system).filter(Boolean))]
  const allCategories = [...new Set(bms.map(b => b.category).filter(Boolean))]

  const sysIconsEntries = allSystems.map(s =>
    `  ${JSON.stringify(s)}: ${JSON.stringify(store.systemIcons[s] ?? '🌐')},`
  ).join('\n')

  const catIconsEntries = allCategories.map(c =>
    `  ${JSON.stringify(c)}: ${JSON.stringify(store.categoryIcons[c] ?? '🌐')},`
  ).join('\n')

  const colorMapEntries = allCategories.map(c =>
    `  ${JSON.stringify(c)}: ${JSON.stringify(store.colorMap[c] ?? 'bg-gray-100 text-gray-700')},`
  ).join('\n')

  const bmsEntries = bms.map(b =>
    `  { id: ${b.id}, system: ${JSON.stringify(b.system ?? '')}, category: ${JSON.stringify(b.category ?? '')}, ` +
    `name: ${JSON.stringify(b.name ?? '')}, url: ${JSON.stringify(b.url ?? '')}, ` +
    `builtYear: ${JSON.stringify(b.builtYear ?? '')}, builder: ${JSON.stringify(b.builder ?? '')}, ` +
    `manager: ${JSON.stringify(b.manager ?? '')}, managerVendor: ${JSON.stringify(b.managerVendor ?? '')} },`
  ).join('\n')

  const content =
    `export const defaultBookmarks = [\n${bmsEntries}\n]\n\n` +
    `export const systemIcons = {\n${sysIconsEntries}\n}\n\n` +
    `export const categoryIcons = {\n${catIconsEntries}\n}\n\n` +
    `export const colorMap = {\n${colorMapEntries}\n}\n`

  const blob = new Blob([content], { type: 'text/javascript;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = 'bookmarks.js'
  a.click()
  URL.revokeObjectURL(a.href)
}

// ── 삭제 확인 ────────────────────────────────────────────────
const deleteConfirm = reactive({ open: false, isSys: false, label: '', target: null, sysName: '' })
function confirmDeleteBm(bm)   { Object.assign(deleteConfirm, { isSys: false, label: bm.name, target: bm, sysName: '', open: true }) }
function confirmDeleteSys(name){ Object.assign(deleteConfirm, { isSys: true,  label: name, sysName: name, target: null, open: true }) }
function doDelete() {
  if (deleteConfirm.isSys) {
    if (selectedSys.value === deleteConfirm.sysName) { selectedSys.value = null; closePanel() }
    store.deleteSystem(deleteConfirm.sysName)
  } else {
    if (panel.bm?.id === deleteConfirm.target?.id) closePanel()
    store.deleteBookmark(deleteConfirm.target.id)
  }
  deleteConfirm.open = false
}
</script>

<style scoped>
.panel-slide-enter-active,
.panel-slide-leave-active {
  transition: width 0.2s ease, opacity 0.2s ease;
  overflow: hidden;
}
.panel-slide-enter-from,
.panel-slide-leave-to { width: 0; opacity: 0; }
.panel-slide-enter-to,
.panel-slide-leave-from { width: 20rem; opacity: 1; }
</style>
