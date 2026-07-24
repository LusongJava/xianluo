import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/login',
      name: 'Login',
      component: () => import('../views/login/index.vue'),
      meta: { title: '登录' }
    },
    {
      path: '/',
      component: () => import('../layouts/AdminLayout.vue'),
      redirect: '/dashboard',
      children: [
        {
          path: 'dashboard',
          name: 'Dashboard',
          component: () => import('../views/dashboard/index.vue'),
          meta: { title: '仪表盘' }
        },
        {
          path: 'users',
          name: 'Users',
          component: () => import('../views/users/index.vue'),
          meta: { title: '用户管理' }
        },
        {
          path: 'technicians',
          name: 'Technicians',
          component: () => import('../views/technicians/index.vue'),
          meta: { title: '技师管理' }
        },
        {
          path: 'services',
          name: 'Services',
          component: () => import('../views/services/index.vue'),
          meta: { title: '服务管理' }
        },
        {
          path: 'orders',
          name: 'Orders',
          component: () => import('../views/orders/index.vue'),
          meta: { title: '订单管理' }
        },
        {
          path: 'banners',
          name: 'Banners',
          component: () => import('../views/banners/index.vue'),
          meta: { title: 'Banner管理' }
        }
      ]
    }
  ]
})

// 路由守卫
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('admin_token')
  
  if (to.path === '/login') {
    if (token) {
      next('/')
    } else {
      next()
    }
  } else {
    if (token) {
      next()
    } else {
      next('/login')
    }
  }
})

export default router
