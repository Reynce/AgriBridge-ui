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
    },
    {
      path: "/shop/:merchantId",
      name: "shop",
      component: () => import("../views/ShopView.vue"),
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
          meta: { requiresAuth: true },
        },
        {
          path: "traceability/:id",
          name: "TraceabilityManagement",
          component: () => import("../components/Merchant/Traceability.vue"),
          meta: { requiresAuth: true },
        },
        {
          path: "logistics",
          name: "LogisticsManagement",
          component: () => import("../components/Merchant/LogisticsManagement.vue"),
          meta: { requiresAuth: true },
        },
        {
          path: "production",
          name: "ProductionStatistics",
          component: () => import("../components/Merchant/ProductManagement.vue"),
          meta: { requiresAuth: true },
        },
        {
          path: "knowledge",
          name: "KnowledgeBaseQuery",
          component: () => import("../components/Merchant/Article.vue"),
          meta: { requiresAuth: true },
        },
        {
          path: "reviews",
          name: "MerchantReview",
          component: () => import("../components/Merchant/ReviewManagement.vue"),
          meta: { requiresAuth: true },
        },
        {
          path: "brand",
          name: "BrandManagement",
          component: () => import("../components/Merchant/BrandManagement.vue"),
          meta: { requiresAuth: true },
        },
        {
          path: "service",
          name: "MerchantService",
          component: () => import("../views/MerchantServicePanel.vue"),
          meta: { requiresAuth: true },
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
          name: "KnowledgeManagement",
          component: () => import("../components/Backstage/article/index.vue"),
          meta: { requiresAuth: true, roles: ["ROLE_ADMIN"] },
        },
        {
          path: "reviews",
          name: "ReviewManagementAdmin",
          component: () => import("../components/Backstage/review/index.vue"),
          meta: { requiresAuth: true, roles: ["ROLE_ADMIN"] },
        },
        {
          path: "merchant",
          name: "MerchantManagement",
          component: () => import("../components/Backstage/merchant/index.vue"),
          meta: { requiresAuth: true, roles: ["ROLE_ADMIN"] },
        },
        {
          path: "categories",
          name: "Backstage_CategoryManagement",
          component: () => import("../components/Backstage/category/index.vue"),
          meta: { requiresAuth: true, roles: ["ROLE_ADMIN"] },
        },
        {
          path: "sysconfig",
          name: "SysConfigManagement",
          component: () => import("../components/Backstage/SysConfig/index.vue"),
          meta: { requiresAuth: true, roles: ["ROLE_ADMIN"] },
        },
      ],
    },
    // 客服界面
    {
      path: "/service",
      name: "Service",
      component: () => import("../views/ServicePanel.vue"),
      meta: { requiresAuth: true },
    },

    // 采购中心
    {
      path: "/request/center",
      component: () => import("../views/RequestCenterView.vue"),
      children: [
        {
          path: "",
          redirect: { name: "RequestCreate" },
        },
        {
          path: "create",
          name: "RequestCreate",
          component: () => import("@/views/buyer/CreatePurchase.vue"),
          meta: { requiresAuth: true },
        },
        {
          path: "my",
          name: "MyRequest",
          component: () => import("@/views/buyer/MyPurchaseList.vue"),
          meta: { requiresAuth: true },
        },
        {
          path: "detail/:id",
          name: "RequestDetail",
          component: () => import("@/views/buyer/PurchaseDetail.vue"),
          meta: { requiresAuth: true },
          props: true,
        },
      ],
    },

    {
      path: "/seller/quote",
      component: import("@/views/sellerQuote/SallerQuoteIndexView.vue"),
      children: [
        {
          path: "",
          redirect: { name: "RequestMarket" },
        },
        {
          path: "market",
          name: "RequestMarket",
          component: () => import("@/views/sellerQuote/PurchaseMarket.vue"),
        },
        {
          path: "my",
          name: "MyQuotes",
          component: () => import("@/views/sellerQuote/MyQuotesView.vue"),
          meta: { requiresAuth: true },
        },
        {
          path: "detail/:id",
          component: () => import("@/views/sellerQuote/QuoteDetail.vue"),
          props: true,
        },
      ],
    },

    // 申请商家
    {
      path: "/merchant/apply",
      name: "MerchantApply",
      component: () => import("../views/MerchantApplyView.vue"),
      meta: { requiresAuth: true },
    },
    // 编辑个人信息
    {
      path: "/editInfo",
      name: "EditInfo",
      component: () => import("../views/EditInfoView.vue"),
      meta: { requiresAuth: true },
    },
    // 用户中心
    {
      path: "/userInfo",
      name: "UserCenter",
      component: () => import("../views/UserCenter.vue"),
      meta: { requiresAuth: true },
    },

    // 测试页面
    {
      path: "/test",
      name: "Test",
      component: () => import("../components/Merchant/Traceability.vue"),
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
