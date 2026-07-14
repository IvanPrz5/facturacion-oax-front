/**
 * main.ts
 *
 * Bootstraps Vuetify and other plugins then mounts the App`
 */

// Components
import App from './App.vue'

// Composables
import { createApp } from 'vue'

// Plugins
import { registerPlugins } from '@/plugins'


import  Pagos   from "@/components/Pagos.vue"

const app = createApp(App)

registerPlugins(app)

app.component("Pagos", Pagos);
app.mount('#app')
