import { createRouter, createWebHashHistory, RouteRecordRaw } from 'vue-router'

const routes: Array<RouteRecordRaw> = [
  {
    path: '/',
    meta: {
      title: '智能手环模拟器'
    },
    component: () => import('@/pages/home/index.vue')
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

// 路由拦截
router.beforeEach((to: any, from: any, next: any) => {
  document.title = to.meta.title
  next()
})

export default router
