<template>
  <div>
    <Header />
    <div class="min-h-screen bg-gray-50 flex flex-col">
    <!-- 固定头部高度，避免遮挡内容 -->
    <div class="fixed top-0 left-0 right-0 h-16 z-10 bg-white shadow-md"></div>

    <div class="flex flex-1">
      <!-- 固定侧边栏 -->
      <aside
        class="fixed top-16 left-0 w-64 h-[calc(100vh-4rem)] bg-green-700 text-white flex flex-col overflow-y-auto"
      >
        <!-- BackstageView.vue 侧边栏修正 -->
        <nav class="mt-6 flex-1">
          <ul class="space-y-1 px-4">
            <!-- 数据看板 -->
            <li>
              <router-link
                :to="{ name: 'Backstage_Dashboard' }"
                class="flex items-center space-x-3 p-3 rounded-lg"
                :class="
                  isActiveRoute('Backstage_Dashboard')
                    ? 'bg-white text-green-700'
                    : 'hover:bg-green-600 transition-colors'
                "
              >
                <i class="fas fa-chart-line"></i>
                <span>数据看板</span>
              </router-link>
            </li>

            <!-- 用户管理 -->
            <li>
              <router-link
                :to="{ name: 'Backstage_UserManagement' }"
                class="flex items-center space-x-3 p-3 rounded-lg"
                :class="
                  isActiveRoute('Backstage_UserManagement')
                    ? 'bg-white text-green-700'
                    : 'hover:bg-green-600 transition-colors'
                "
              >
                <i class="fas fa-users"></i>
                <span>用户管理</span>
              </router-link>
            </li>

            <!-- 商品管理 -->
            <li>
              <router-link
                :to="{ name: 'Backstage_ProductManagement' }"
                class="flex items-center space-x-3 p-3 rounded-lg"
                :class="
                  isActiveRoute('Backstage_ProductManagement')
                    ? 'bg-white text-green-700'
                    : 'hover:bg-green-600 transition-colors'
                "
              >
                <i class="fas fa-box-open"></i>
                <span>商品管理</span>
              </router-link>
            </li>

            <!-- 订单管理 -->
            <li>
              <router-link
                :to="{ name: 'Backstage_OrderManagement' }"
                class="flex items-center space-x-3 p-3 rounded-lg"
                :class="
                  isActiveRoute('Backstage_OrderManagement')
                    ? 'bg-white text-green-700'
                    : 'hover:bg-green-600 transition-colors'
                "
              >
                <i class="fas fa-shopping-cart"></i>
                <span>订单管理</span>
              </router-link>
            </li>

            <!-- 商家管理 -->
            <li>
              <router-link
                :to="{ name: 'MerchantManagement' }"
                class="flex items-center space-x-3 p-3 rounded-lg"
                :class="
                  isActiveRoute('MerchantManagement')
                    ? 'bg-white text-green-700'
                    : 'hover:bg-green-600 transition-colors'
                "
              >
                <i class="fas fa-store"></i>
                <span>商家管理</span>
              </router-link>
            </li>

            <!-- 知识库管理 -->
            <li>
              <router-link
                :to="{ name: 'KnowledgeManagement' }"
                class="flex items-center space-x-3 p-3 rounded-lg"
                :class="
                  isActiveRoute('KnowledgeManagement')
                    ? 'bg-white text-green-700'
                    : 'hover:bg-green-600 transition-colors'
                "
              >
                <i class="fas fa-book"></i>
                <span>知识库管理</span>
              </router-link>
            </li>

            <!-- 评价管理 -->
            <li>
              <router-link
                :to="{ name: 'ReviewManagementAdmin' }"
                class="flex items-center space-x-3 p-3 rounded-lg"
                :class="
                  isActiveRoute('ReviewManagementAdmin')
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
                :to="{ name: 'Backstage_CategoryManagement' }"
                class="flex items-center space-x-3 p-3 rounded-lg"
                :class="
                  isActiveRoute('Backstage_CategoryManagement')
                    ? 'bg-white text-green-700'
                    : 'hover:bg-green-600 transition-colors'
                "
              >
                <i class="fas fa-sitemap"></i>
                <span>分类管理</span>
              </router-link>
            </li>

            <!-- 系统配置 -->
            <li>
              <router-link
                :to="{ name: 'SysConfigManagement' }"
                class="flex items-center space-x-3 p-3 rounded-lg"
                :class="
                  isActiveRoute('SysConfigManagement')
                    ? 'bg-white text-green-700'
                    : 'hover:bg-green-600 transition-colors'
                "
              >
                <i class="fas fa-cog"></i>
                <span>系统配置</span>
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
