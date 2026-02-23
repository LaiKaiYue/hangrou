import { createApp } from 'vue'
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import App from './App.vue'
import './assets/styles/reset.css'
import './assets/styles/variables.css'
import './assets/styles/common.css'

// 引入 Vant 及其樣式
import Vant from 'vant'
import 'vant/lib/index.css'

// 创建 Pinia 实例
const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)

// 创建 Vue 应用
const app = createApp(App)
app.use(pinia)
app.use(Vant)
app.mount('#app')
