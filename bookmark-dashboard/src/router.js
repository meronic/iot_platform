import { createRouter, createWebHashHistory } from 'vue-router'
import DashboardView from './views/DashboardView.vue'
import EditView from './views/EditView.vue'

const routes = [
  { path: '/', component: DashboardView },
  { path: '/edit', component: EditView },
]

export const router = createRouter({
  history: createWebHashHistory(),
  routes,
})
