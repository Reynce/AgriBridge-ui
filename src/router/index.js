// src/router/index.js (完整版本)
import { createRouter, createWebHistory } from "vue-router";
import { useUserStore } from "@/stores/userStore";
import { ElMessage } from "element-plus";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      name: "home",
      component: () => import("../views/HomeView.vue"),
    },
    {
      path: "/login",
      name: "login",
      component: () => import("../views/login.vue"),
    },
    {
      path: "/register",
      name: "register",
      component: () => import("../views/register.vue"),
    },
    {
      path: "/address",
      name: "address",
      component: () => import("../views/AddressView.vue"),
      meta: { requiresAuth: true }, // 需要认证
    },
    {
      path: "/favorite",
      name: "favorite",
      component: () => import("../views/FavoritesView.vue"),
      meta: { requiresAuth: true }, // 需要认证
    },
    {
      path: "/cart",
      name: "cart",
      component: () => import("../views/CartView.vue"),
      meta: { requiresAuth: true },
    },
    {
      path: "/product/:id",
      name: "product",
      component: () => import("../views/ProductDetailView.vue"),
      meta: { requiresAuth: true },
    },
    {
      path: "/pay",
      name: "pay",
      component: () => import("../views/PayView.vue"),
      meta: { requiresAuth: true },
    },
  ],
});

// 全局前置守卫
router.beforeEach(async (to, from, next) => {
  const userStore = useUserStore();

  // 检查是否有token，但用户信息为空（需要获取用户信息）
  if (!userStore.id && userStore.token) {
    try {
      // 获取用户信息
      await userStore.fetchUserInfo();
      // console.log('用户信息已加载:', userStore.userInfo)
    } catch (error) {
      console.error("获取用户信息失败，可能token无效:", error);
      // 如果获取失败，可能token无效，清除用户信息
      await userStore.logout();
    }
  }

  // 对于需要认证的路由，检查用户是否已登录
  // 特别处理根路径，不进行跳转，允许所有用户访问
  if (to.path === "/") {
    next();
  } else {
    // 检查路由是否需要认证
    const requiresAuth = to.matched.some((record) => record.meta?.requiresAuth);
    if (requiresAuth && !userStore.isLogin) {
      // 重定向到登录页面
      next("/login");
      ElMessage.warning("请先登录!");
    } else {
      next();
    }
  }
});

export default router;
