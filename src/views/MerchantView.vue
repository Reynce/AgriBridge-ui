<template>
  <Header />
  <div class="min-h-screen bg-gray-50 flex flex-col">
    <!-- 固定头部高度，避免遮挡内容 -->
    <div class="fixed top-0 left-0 right-0 h-16 z-10 bg-white shadow-md"></div>

    <div class="flex flex-1">
      <!-- 固定侧边栏 -->
      <aside
        class="fixed top-16 left-0 w-50 h-[calc(100vh-4rem)] bg-green-700 text-white flex flex-col overflow-y-auto"
      >
        <nav class="mt-6 flex-1">
          <ul class="space-y-1 px-4">
            <li>
              <router-link
                :to="{ name: 'ProductManagement' }"
                class="flex items-center space-x-3 p-3 rounded-lg"
                :class="
                  isActiveRoute('ProductManagement')
                    ? 'bg-white text-green-700'
                    : 'hover:bg-green-600 transition-colors'
                "
              >
                <i class="fas fa-box-open"></i>
                <span>产品管理</span>
              </router-link>
            </li>
            <li>
              <router-link
                :to="{ name: 'LogisticsManagement' }"
                class="flex items-center space-x-3 p-3 rounded-lg"
                :class="
                  isActiveRoute('LogisticsManagement')
                    ? 'bg-white text-green-700'
                    : 'hover:bg-green-600 transition-colors'
                "
              >
                <i class="fas fa-truck"></i>
                <span>订单物流</span>
              </router-link>
            </li>
            <!-- <li>
              <router-link
                :to="{ name: 'ProductionStatistics' }"
                class="flex items-center space-x-3 p-3 rounded-lg"
                :class="
                  isActiveRoute('ProductionStatistics')
                    ? 'bg-white text-green-700'
                    : 'hover:bg-green-600 transition-colors'
                "
              >
                <i class="fas fa-chart-line"></i>
                <span>生产记录与统计</span>
              </router-link>
            </li> -->
            <li>
              <router-link
                :to="{ name: 'KnowledgeBaseQuery' }"
                class="flex items-center space-x-3 p-3 rounded-lg"
                :class="
                  isActiveRoute('KnowledgeBaseQuery')
                    ? 'bg-white text-green-700'
                    : 'hover:bg-green-600 transition-colors'
                "
              >
                <i class="fas fa-book"></i>
                <span>农业知识库查询</span>
              </router-link>
            </li>
            <li>
              <router-link
                :to="{ name: 'MerchantReview' }"
                class="flex items-center space-x-3 p-3 rounded-lg"
                :class="
                  isActiveRoute('MerchantReview')
                    ? 'bg-white text-green-700'
                    : 'hover:bg-green-600 transition-colors'
                "
              >
                <i class="fas fa-star"></i>
                <span>评价管理</span>
              </router-link>
            </li>
            <li>
              <router-link
                :to="{ name: 'BrandManagement' }"
                class="flex items-center space-x-3 p-3 rounded-lg"
                :class="
                  isActiveRoute('BrandManagement')
                    ? 'bg-white text-green-700'
                    : 'hover:bg-green-600 transition-colors'
                "
              >
                <i class="fas fa-store"></i>
                <span>品牌管理</span>
              </router-link>
            </li>
            <li>
              <router-link
                :to="{ name: 'MerchantService' }"
                class="flex items-center space-x-3 p-3 rounded-lg"
                :class="
                  isActiveRoute('MerchantService')
                    ? 'bg-white text-green-700'
                    : 'hover:bg-green-600 transition-colors'
                "
              >
                <i class="fas fa-headset"></i>
                <span>客服中心</span>
              </router-link>
            </li>
          </ul>
        </nav>
      </aside>

      <!-- 主内容区域，可滚动 -->
      <main class="ml-64 pt-16 flex-1 p-6 overflow-y-auto max-h-screen">
        <router-view></router-view>
      </main>
    </div>
  </div>
</template>

<script lang="ts" setup>
import Header from "@/components/Common/Header.vue";
import { useRoute } from "vue-router";

const route = useRoute();

// 检查当前路由是否激活
const isActiveRoute = (routeName: string) => {
  return route.name === routeName;
};
</script>

<style scoped>
/* 保持原有的样式 */
.bg-green-700 {
  background-color: #166534;
}

.bg-green-600 {
  background-color: #15803d;
}

.hover\:bg-green-600:hover {
  background-color: #166534;
}

.hover\:bg-green-500:hover {
  background-color: #15803d;
}

.text-green-600 {
  color: #15803d;
}

.border-green-600 {
  border-color: #15803d;
}

.bg-green-100 {
  background-color: #dcfce7;
}

.text-green-800 {
  color: #166534;
}

.text-green-700 {
  color: #15803d;
}

.hover\:bg-green-200:hover {
  background-color: #bbf7d0;
}

.hover\:bg-green-800:hover {
  background-color: #166534;
}

/* 添加活动状态样式 */
.router-link-active,
.router-link-exact-active {
  background-color: white !important;
  color: #166534 !important;
}

/* Additional custom styles */
.rounded-button {
  border-radius: 0.5rem;
}

.whitespace-nowrap {
  white-space: nowrap;
}
</style>
