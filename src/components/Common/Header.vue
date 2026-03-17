<template>
  <header class="agri-header">
    <div class="menu-icon" @click="sidebarVisible = true">
      <svg width="28" height="28" viewBox="0 0 28 28">
        <rect y="6" width="28" height="2" rx="1" fill="#fff" />
        <rect y="13" width="28" height="2" rx="1" fill="#fff" />
        <rect y="20" width="28" height="2" rx="1" fill="#fff" />
      </svg>
    </div>
    <div class="logo" @click="handleLogoClick">
      <h2 style="color: aquamarine">助农销售服务平台</h2>
      <img src="@/assets/images/agri-logo.svg" alt="Agri Logo" style="height: 40px" />
    </div>
    <div class="header-right">
      <template v-if="!isLogin">
        <el-button type="primary" @click="goLogin">登录</el-button>
      </template>
      <template v-else>
        <div
          class="user-dropdown-wrapper"
          @mouseenter="dropdownVisible = true"
          @mouseleave="dropdownVisible = false"
          style="display: inline-flex; align-items: center"
        >
          <img
            :src="getImageUrl(user.avatar)"
            alt="avatar"
            style="width: 32px; height: 32px; border-radius: 50%; margin-right: 8px"
          />
          <span class="user-info">
            {{ user.username }}
          </span>
          <el-dropdown :visible="dropdownVisible" trigger="manual">
            <span class="el-dropdown-link"> </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item
                  v-for="item in menuList"
                  :key="item.path"
                  @click="goPage(item.path)"
                >
                  {{ item.label }}
                </el-dropdown-item>
                <el-dropdown-item divided @click="logout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
          <el-button type="danger" size="small" style="margin-left: 12px" @click="logout"
            >退出登录</el-button
          >
        </div>
      </template>
    </div>
    <template v-if="sidebarVisible">
      <div class="sidebar-mask" @click="sidebarVisible = false"></div>
      <aside class="agri-sidebar">
        <div class="sidebar-header">
          <img :src="getImageUrl(user.avatar)" class="avatar" />
          <div class="sidebar-user-info">
            <div class="sidebar-username">{{ user.username || "未登录" }}</div>
            <div class="sidebar-roles">
              <!-- 显示用户的所有角色 -->
              <span v-for="role in user.roleVOS" :key="role.roleKey" class="role-badge">
                {{ role.roleName }}
              </span>
            </div>
          </div>
        </div>
        <div class="sidebar-menu">
          <div
            class="sidebar-menu-item"
            v-for="item in commonMenu"
            :key="item.path"
            @click="goPage(item.path)"
          >
            {{ item.label }}
          </div>
          <div
            class="sidebar-menu-item"
            v-for="item in menuList"
            :key="item.path"
            @click="goPage(item.path)"
          >
            {{ item.label }}
          </div>
        </div>
      </aside>
    </template>
  </header>
</template>

<script setup>
import { useRouter } from "vue-router";
import { ref, computed } from "vue";
import { ElButton, ElDropdown, ElDropdownMenu, ElDropdownItem, ElMessage } from "element-plus";
import { useUserStore } from "@/stores/userStore";

const router = useRouter();
const userStore = useUserStore();
const user = computed(() => userStore.userInfo);
const isLogin = computed(() => userStore.isLogin); // 使用 store 中的 isLogin getter

// 通用菜单（所有用户都可访问）
const commonMenu = [
  { label: "个人中心", path: "/userinfo" },
  { label: "我的订单", path: "/order" },
  { label: "我的地址", path: "/address" },
  { label: "我的收藏", path: "/favorite" },
  { label: "求购发布", path: "/request/center" },
];

// 基于角色的菜单配置
const roleBasedMenu = {
  ROLE_ADMIN: [
    { label: "后台管理", path: "/backstage" },
    { label: "客服中心", path: "/service" },
  ],
  ROLE_PRODUCER: [
    { label: "商家中心", path: "/merchant" },
    { label: "求购广场", path: "/seller/quote" },
  ],
  ROLE_CONSUMER: [
    // { label: "用户中心", path: "/consumer/center" },
    // { label: "求购发布", path: "/request/center" },
  ],
};

// 根据用户角色生成菜单列表
const menuList = computed(() => {
  if (!user.value.roleVOS || !Array.isArray(user.value.roleVOS)) {
    return [];
  }

  // 收集所有角色对应的菜单项
  const menus = [];
  user.value.roleVOS.forEach((role) => {
    const roleKey = role.roleKey;
    if (roleBasedMenu[roleKey]) {
      menus.push(...roleBasedMenu[roleKey]);
    }
  });

  // 去重（避免同一菜单项在多个角色中重复出现）
  const uniqueMenus = [];
  const seenPaths = new Set();

  menus.forEach((menu) => {
    if (!seenPaths.has(menu.path)) {
      seenPaths.add(menu.path);
      uniqueMenus.push(menu);
    }
  });

  return uniqueMenus;
});

const handleLogoClick = () => {
  router.push("/");
};

const goLogin = () => {
  router.push("/login");
};

const goPage = (path) => {
  router.push(path);
};

const logout = async () => {
  try {
    await userStore.logout(); // 调用 store 中的 logout 方法
    ElMessage.success("已退出登录");
    router.push("/login");
  } catch (e) {
    ElMessage.error("退出登录失败");
  }
};

const dropdownVisible = ref(false);
const sidebarVisible = ref(false);

// 处理图片URL的方法
const getImageUrl = (url) => {
  if (!url) return "https://avatars.githubusercontent.com/u/9919?s=200&v=4"; // 默认头像
  // 如果是相对路径，添加API前缀
  if (url.startsWith("/upload/")) {
    return `/api${url}`;
  }
  return url;
};
</script>

<style scoped>
/* 蓝绿白色调配色方案 */
/* .agri-header {
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
  height: 60px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  position: relative;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
} 
*/

.agri-header {
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%); /* 蓝色渐变背景 */
  height: 60px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  position: fixed; /* 修改：改为 fixed 定位 */
  top: 0; /* 添加：固定在顶部 */
  left: 0; /* 添加：从左边开始 */
  right: 0; /* 添加：延伸到右边 */
  z-index: 1000; /* 添加：确保层级足够高 */
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.menu-icon {
  position: absolute;
  left: 24px;
  top: 50%;
  transform: translateY(-50%);
  cursor: pointer;
  transition: all 0.3s ease;
}

.menu-icon:hover {
  opacity: 0.8;
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
}

.header-right {
  position: absolute;
  right: 32px;
  top: 0;
  height: 100%;
  display: flex;
  align-items: center;
  gap: 16px;
}

.user-info {
  color: #fff; /* 白色文字 */
  font-size: 1rem;
  margin-right: 4px;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
}

.user-dropdown-wrapper {
  display: flex;
  align-items: center;
  padding: 4px 8px;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.1); /* 半透明白色背景 */
  transition: background 0.3s ease;
}

.user-dropdown-wrapper:hover {
  background: rgba(0, 201, 167, 0.3); /* 绿色悬停效果 */
}

.el-dropdown-link {
  cursor: pointer;
  color: #fff; /* 白色文字 */
  display: flex;
  align-items: center;
}

.sidebar-mask {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100vh;
  background: rgba(0, 0, 0, 0.5);
  z-index: 99;
}

.agri-sidebar {
  position: fixed;
  top: 0;
  left: 0;
  width: 240px;
  height: 100vh;
  background: linear-gradient(160deg, #1e3c72 0%, #2a5298 100%); /* 蓝色渐变背景 */
  z-index: 100;
  box-shadow: 2px 0 12px rgba(0, 0, 0, 0.15);
  display: flex;
  flex-direction: column;
}

.sidebar-header {
  display: flex;
  align-items: center;
  padding: 24px 16px 16px 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.2); /* 半透明白色边框 */
}

.avatar {
  width: 48px;
  height: 48px;
  border-radius: 8px;
  margin-right: 12px;
  border: 2px solid #00c9a7; /* 绿色边框 */
}

.sidebar-user-info {
  display: flex;
  flex-direction: column;
}

.sidebar-username {
  color: #fff; /* 白色文字 */
  font-size: 1.1rem;
  font-weight: bold;
  margin-bottom: 4px;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
}

.sidebar-roles {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.role-badge {
  background: #00c9a7; /* 绿色背景 */
  color: #fff; /* 白色文字 */
  border-radius: 4px;
  padding: 2px 6px;
  font-size: 0.8rem;
  margin-right: 4px;
  margin-bottom: 2px;
}

.sidebar-menu {
  flex: 1;
  display: flex;
  flex-direction: column;
  margin-top: 16px;
}

.sidebar-menu-item {
  color: #e0f7fa; /* 浅蓝白色文字 */
  font-size: 1.05rem;
  padding: 16px 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1); /* 半透明白色边框 */
  display: flex;
  align-items: center;
  cursor: pointer;
  position: relative;
  transition: all 0.3s ease;
}

.sidebar-menu-item:hover {
  background: rgba(0, 201, 167, 0.2); /* 绿色悬停背景 */
  color: #fff; /* 白色悬停文字 */
  transform: translateX(4px);
}

.sidebar-badge {
  background: #00c9a7; /* 绿色背景 */
  color: #fff; /* 白色文字 */
  border-radius: 4px;
  padding: 2px 8px;
  font-size: 0.95rem;
  margin-left: 8px;
}
</style>
