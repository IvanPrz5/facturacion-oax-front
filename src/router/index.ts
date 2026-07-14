// Composables
import { createRouter, createWebHistory } from 'vue-router'
import Inicio from '../views/Inicio.vue'
import Login from '../views/Login.vue'
import Reporte from '../views/Reporte.vue'


const routes = [
  {
    path: '/',
    name: 'Home',
    component: Login,
  },
  {
    path:"/inicio",
    name:"inicio",
    component: Inicio,
  },
  {
    path:"/reporte",
    name:"reporte",
    component: Reporte,
  }
  
]

const router = createRouter({
  history: createWebHistory(process.env.BASE_URL),
  routes,
})

export default router
