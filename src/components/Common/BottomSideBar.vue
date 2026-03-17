<!-- src/components/Common/BottomSideBar.vue -->
<template>
  <div class="fixed-sidebar">
    <ul class="sidebar-menu">
      <!-- 地址 -->
      <li class="sidebar-item">
        <router-link to="/address" class="sidebar-link">
          <div class="icon-container">
            <i class="fas fa-map-marker-alt sidebar-icon"></i>
          </div>
          <span class="icon-text">地址</span>
        </router-link>
      </li>

      <!-- 客服 - 修改为触发弹窗 -->
      <li class="sidebar-item">
        <a href="javascript:void(0)" class="sidebar-link" @click="openCustomerService">
          <div class="icon-container">
            <i class="fas fa-headset sidebar-icon"></i>
          </div>
          <span class="icon-text">客服</span>
        </a>
      </li>

      <!-- 收藏 -->
      <li class="sidebar-item">
        <router-link to="/favorite" class="sidebar-link">
          <div class="icon-container">
            <i class="fas fa-star sidebar-icon"></i>
          </div>
          <span class="icon-text">收藏</span>
        </router-link>
      </li>

      <!-- 购物车 -->
      <li class="sidebar-item">
        <router-link to="/cart" class="sidebar-link">
          <div class="icon-container">
            <i class="fas fa-shopping-cart sidebar-icon">
              <span v-if="cartItemCount > 0" class="cart-badge">{{ cartItemCount }}</span>
            </i>
          </div>
          <span class="icon-text">购物车</span>
        </router-link>
      </li>
    </ul>

    <!-- 客服聊天弹窗 -->
    <CustomerServiceChat
      v-model="showCustomerService"
      :user-id="currentUserId"
      @close="showCustomerService = false"
    />
  </div>
</template>

<script setup>
import CustomerServiceChat from "@/components/Chat/CustomerServiceChat.vue";
import { ref, onMounted, computed } from "vue";
import { useUserStore } from "@/stores/userStore";
import { ElMessage } from "element-plus";

const userStore = useUserStore();

// 购物车商品数量
const cartItemCount = ref(0);

// 客服弹窗控制
const showCustomerService = ref(false);

// 使用计算属性确保获取最新的用户ID
const currentUserId = computed(() => {
  return userStore.id?.toString() || "";
});

// 打开客服弹窗
const openCustomerService = () => {
  // 检查用户是否已登录
  if (!userStore.isLogin) {
    ElMessage.warning("请先登录后再联系客服");
    return;
  }

  // 检查用户ID是否有效
  if (!currentUserId.value) {
    ElMessage.error("用户信息异常，请重新登录");
    return;
  }

  showCustomerService.value = true;
};

// 可以在这里添加获取购物车数量的逻辑
onMounted(() => {
  // 示例：获取购物车数量
  // getCartItemCount(); // 根据实际API调整
});
</script>

<style scoped>
.fixed-sidebar {
  position: fixed;
  right: 20px;
  bottom: 200px;
  z-index: 99;
}

.sidebar-menu {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

.sidebar-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.sidebar-link {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-decoration: none;
  color: #666;
  transition: all 0.3s ease;
  cursor: pointer;
}

.sidebar-link:hover {
  color: #059669; /* 改为绿色 */
  transform: translateY(-2px);
}

.icon-container {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background-color: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  position: relative;
}

.sidebar-link:hover .icon-container {
  background-color: #059669; /* 绿色主题 */
  color: white;
  box-shadow: 0 4px 15px rgba(5, 150, 105, 0.3); /* 绿色阴影 */
}

.sidebar-icon {
  font-size: 20px;
  color: inherit;
  position: relative;
}

.cart-badge {
  position: absolute;
  top: -5px;
  right: -5px;
  background-color: #f56c6c;
  color: white;
  border-radius: 10px;
  font-size: 12px;
  width: 18px;
  height: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
}

.icon-text {
  margin-top: 5px;
  font-size: 12px;
  color: #666;
  transition: all 0.3s ease;
}

.sidebar-link:hover .icon-text {
  color: #059669; /* 绿色主题 */
}
</style>
