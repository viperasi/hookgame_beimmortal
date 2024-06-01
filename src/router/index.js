import { createRouter, createWebHistory } from 'vue-router'
import layout from '../layout/index.vue'
import gameRoutes from './routes'

const routes = [
    {
        path: '/',
        redirect: '/index'
    },
    {
        path: '/index',
        component: () => import('../pages/index.vue')
    },
    {
        path: '/game',
        component: layout,
        children: [
            {
                path: '/main',
                name: 'Main',
                component: () => import('../pages/main.vue')
            },
            ...gameRoutes,
        ]
    },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

export default router