import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import { router } from './router.js'

// localStorage는 origin 단위로 분리됨
// 127.0.0.1 접속 시 localhost로 통일하여 같은 저장소 사용
if (location.hostname === '127.0.0.1') {
  location.replace(location.href.replace('127.0.0.1', 'localhost'))
} else {
  createApp(App).use(router).mount('#app')
}
