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
    {
      path: "/order",
      name: "order",
      component: () => import("../views/OrderView.vue"),
      meta: { requiresAuth: true },
    },
    {
      path: "/payOrder/:orderId",
      name: "PayOrderForUnpaid",
      component: () => import("../views/PayOrderView.vue"),
      props: true, // 启用props传参
    },
    // 商家中心
    {
      path: "/merchant",
      name: "MerchantCenter",
      component: () => import("../views/MerchantView.vue"),
      children: [
        // 添加子路由配置
        {
          path: "",
          name: "default",
          redirect: { name: "ProductManagement" },
        },
        {
          path: "productManage",
          name: "ProductManagement",
          component: () => import("../components/Merchant/ProductManagement.vue"),
        },
        {
          path: "traceability",
          name: "TraceabilityManagement",
          component: () => import("../components/Merchant/ProductManagement.vue"),
        },
        {
          path: "logistics",
          name: "LogisticsManagement",
          component: () => import("../components/Merchant/LogisticsManagement.vue"),
        },
        {
          path: "production",
          name: "ProductionStatistics",
          component: () => import("../components/Merchant/ProductManagement.vue"),
        },
        {
          path: "knowledge",
          name: "KnowledgeBaseQuery",
          component: () => import("../components/Merchant/Article.vue"),
        },
      ],
    },

    // 后台管理
    {
      path: "/backstage",
      name: "Backstage",
      component: () => import("../views/BackstageView.vue"),
      children: [
        // 默认重定向到数据分析（首页）
        {
          path: "",
          redirect: { name: "Backstage_Dashboard" },
        },
        {
          path: "dashboard",
          name: "Backstage_Dashboard",
          component: () => import("../components/Backstage/dashboard/index.vue"),
          meta: { title: "数据分析" },
        },
        {
          path: "users",
          name: "Backstage_UserManagement",
          component: () => import("../components/Backstage/userBackstage/index.vue"),
          meta: { title: "用户管理" },
        },
        {
          path: "products",
          name: "Backstage_ProductManagement",
          component: () => import("../components/Backstage/product/index.vue"),
          meta: { title: "商品管理" },
        },
        {
          path: "orders",
          name: "Backstage_OrderManagement",
          component: () => import("../components/Backstage/order/index.vue"),
          meta: { title: "订单管理" },
        },
        {
          path: "knowledge",
          name: "Backstage_KnowledgeBase",
          component: () => import("../components/Backstage/article/index.vue"),
          meta: { title: "知识库管理", requiresAuth: true },
        },
      ],
    },
    // 测试页面
    {
      path: "/service",
      name: "Service",
      component: () => import("../views/ServiceView.vue"),
    },
    {
      path: "/merchant/chat",
      name: "MerchantChat",
      component: () => import("@/views/MerchantChatView.vue"),
      meta: {
        requiresAuth: true,
        roles: ["ROLE_PRODUCER"], // 只有商家角色可以访问
      },
    },
    // 测试页面
    {
      path: "/test",
      name: "Test",
      component: () => import("../components/Logistics/LogisticsMap.vue"),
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
