<!-- src/views/UserCenter.vue -->
<template>
  <div class="min-h-screen bg-gray-50">
    <Header />
    <!-- Main Content -->
    <div class="max-w-6xl mx-auto px-4 py-8" style="padding-top: 70px">
      <div class="flex flex-col md:flex-row gap-8">
        <!-- Left Sidebar -->
        <div class="w-full md:w-1/4">
          <div class="bg-white rounded-lg shadow-md overflow-hidden">
            <!-- User Profile -->
            <div class="p-6 text-center">
              <div
                class="relative mx-auto w-24 h-24 rounded-full overflow-hidden border-4 border-green-100"
              >
                <img
                  :src="
                    userStore.avatar || 'https://avatars.githubusercontent.com/u/9919?s=200&v=4'
                  "
                  alt="用户头像"
                  class="w-full h-full object-cover"
                />
              </div>
              <h2 class="mt-4 text-xl font-semibold text-gray-800">{{ userStore.username }}</h2>
              <p class="text-gray-500">@{{ userStore.account }}</p>

              <div class="mt-4 flex flex-wrap justify-center gap-2">
                <span
                  v-for="role in userStore.roleVOS"
                  :key="role.roleKey"
                  class="px-3 py-1 bg-green-50 text-green-600 text-sm rounded-full"
                >
                  {{ role.roleName }}
                </span>
              </div>
            </div>

            <!-- Navigation -->
            <div class="border-t border-gray-100">
              <router-link
                v-for="(nav, index) in navigations"
                :key="index"
                :to="nav.route"
                class="w-full px-6 py-3 text-left flex items-center hover:bg-green-50 transition-colors"
                :class="{ 'bg-green-50 text-green-600': $route.path === nav.route }"
              >
                <i :class="nav.icon" class="mr-3 text-lg"></i>
                <span>{{ nav.name }}</span>
              </router-link>
            </div>
          </div>
        </div>

        <!-- Right Content -->
        <div class="w-full md:w-3/4">
          <div class="bg-white rounded-lg shadow-md overflow-hidden">
            <!-- Profile Info -->
            <div class="p-6 border-b border-gray-100">
              <h3 class="text-lg font-semibold text-gray-800 mb-4">个人信息</h3>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div class="flex items-start">
                  <div class="bg-green-100 p-3 rounded-full mr-4">
                    <i class="fas fa-envelope text-green-600"></i>
                  </div>
                  <div>
                    <p class="text-sm text-gray-500">邮箱</p>
                    <p class="text-gray-800">{{ userStore.email || "未设置" }}</p>
                  </div>
                </div>

                <div class="flex items-start">
                  <div class="bg-green-100 p-3 rounded-full mr-4">
                    <i class="fas fa-phone-alt text-green-600"></i>
                  </div>
                  <div>
                    <p class="text-sm text-gray-500">手机号码</p>
                    <p class="text-gray-800">{{ userStore.phone || "未设置" }}</p>
                  </div>
                </div>
              </div>
            </div>

            <!-- Quick Actions -->
            <div class="p-6">
              <h3 class="text-lg font-semibold text-gray-800 mb-4">快捷操作</h3>

              <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                <router-link
                  v-for="(action, index) in actions"
                  :key="index"
                  :to="action.route"
                  class="bg-green-50 hover:bg-green-100 transition-colors rounded-lg p-4 flex flex-col items-center"
                >
                  <div class="bg-green-100 p-3 rounded-full mb-3">
                    <i :class="action.icon" class="text-green-600"></i>
                  </div>
                  <span class="text-sm font-medium text-gray-700">{{ action.name }}</span>
                </router-link>
              </div>
            </div>
          </div>

          <!-- Recent Activities (静态示例，可后续对接 API) -->
          <div class="mt-6 bg-white rounded-lg shadow-md overflow-hidden">
            <div class="p-6">
              <h3 class="text-lg font-semibold text-gray-800 mb-4">最近活动</h3>

              <div class="space-y-4">
                <div class="flex items-start">
                  <div class="bg-green-100 p-2 rounded-full mr-4">
                    <i class="fas fa-shopping-cart text-green-600 text-sm"></i>
                  </div>
                  <div>
                    <p class="text-sm text-gray-800">
                      您已下单购买 <span class="text-green-600 font-medium">5kg 有机苹果</span>
                    </p>
                    <p class="text-xs text-gray-500 mt-1">2023-06-15 14:30</p>
                  </div>
                </div>

                <div class="flex items-start">
                  <div class="bg-green-100 p-2 rounded-full mr-4">
                    <i class="fas fa-truck text-green-600 text-sm"></i>
                  </div>
                  <div>
                    <p class="text-sm text-gray-800">
                      您的订单 <span class="text-green-600 font-medium">#20230615001</span> 已发货
                    </p>
                    <p class="text-xs text-gray-500 mt-1">2023-06-16 09:15</p>
                  </div>
                </div>

                <div class="flex items-start">
                  <div class="bg-green-100 p-2 rounded-full mr-4">
                    <i class="fas fa-check-circle text-green-600 text-sm"></i>
                  </div>
                  <div>
                    <p class="text-sm text-gray-800">
                      您的订单 <span class="text-green-600 font-medium">#20230615001</span> 已完成
                    </p>
                    <p class="text-xs text-gray-500 mt-1">2023-06-18 16:45</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { useUserStore } from "@/stores/userStore";
import { useRouter } from "vue-router";
import Header from "@/components/Common/Header.vue";

const userStore = useUserStore();
const router = useRouter();

// 导航菜单（使用 router-link）
const navigations = [
  { name: "个人资料", icon: "fas fa-user", route: "/editInfo" },
  { name: "我的订单", icon: "fas fa-shopping-bag", route: "/order" },
  { name: "我的地址", icon: "fas fa-map-marker-alt", route: "/address" },
  { name: "安全设置", icon: "fas fa-lock", route: "/editInfo" }, // 可复用编辑页
];

// 快捷操作
const actions = [
  { name: "编辑信息", icon: "fas fa-user-edit", route: "/editInfo" },
  { name: "申请商家", icon: "fas fa-store", route: "/merchant/apply" },
  { name: "我的订单", icon: "fas fa-clipboard-list", route: "/order" },
  { name: "我的地址", icon: "fas fa-map-marked-alt", route: "/address" },
];
</script>

<style scoped>
.bg-green-50 {
  background-color: #f0fdf4;
}
.bg-green-100 {
  background-color: #dcfce7;
}
.text-green-600 {
  color: #16a34a;
}
.border-green-100 {
  border-color: #dcfce7;
}
</style>
