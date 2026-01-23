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

      <!-- 客服 -->
      <li class="sidebar-item">
        <a href="javascript:void(0)" class="sidebar-link" @click="openCustomerService">
          <div class="icon-container">
            <i class="fas fa-headset sidebar-icon"></i>
          </div>
          <span class="icon-text">客服</span>
        </a>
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
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useUserStore } from "@/stores/userStore"; // 如果需要获取用户信息

// 购物车商品数量（可以根据实际业务调整）
const cartItemCount = ref(0);

// 打开客服功能
const openCustomerService = () => {
  // 这里可以打开聊天窗口或弹出客服联系信息
  alert("打开客服功能");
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
  z-index: 9999;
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
  color: #409eff;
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
  background-color: #409eff;
  color: white;
  box-shadow: 0 4px 15px rgba(64, 158, 255, 0.3);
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
  color: #409eff;
}
</style>
