import { defineStore } from "pinia";
import { getUserInfo } from "@/api/user";
import { login } from "@/api/auth";
import { getCookie, removeCookie, setCookie } from "../utils/cookie"; // 获取cookie的工具函数

export const useUserStore = defineStore("user", {
  // 状态
  state: () => ({
    // UserDTO 相关字段
    id: null,
    username: "",
    account: "",
    email: "",
    phone: "",
    avatar: "", // 头像字段
    roleVOS: [], // 新增：角色信息列表，对应后端 List<RoleVO>
    // 认证相关
    token: getCookie("Authorization") || "", // 从cookie获取token
    isAuthenticated: false,
  }),

  // 计算属性
  getters: {
    // 是否已登录
    isLogin: (state) => !!state.id && state.isAuthenticated,

    // 获取用户信息对象（兼容旧代码）
    userInfo: (state) => ({
      id: state.id,
      username: state.username,
      account: state.account,
      email: state.email,
      phone: state.phone,
      avatar: state.avatar, // 包含头像信息
      roleVOS: state.roleVOS, // 新增：角色信息列表
    }),

    // 获取角色 keys（兼容旧字段）
    roleKeys: (state) => state.roleVOS.map((role) => role.roleKey),

    // 获取角色 names（兼容旧字段）
    roleNames: (state) => state.roleVOS.map((role) => role.roleName),
  },

  // 动作
  actions: {
    // 设置用户信息
    setUserInfo(userInfo) {
      if (userInfo) {
        this.id = userInfo.id || null;
        this.username = userInfo.username || "";
        this.account = userInfo.account || "";
        this.email = userInfo.email || "";
        this.phone = userInfo.phone || "";
        this.avatar = userInfo.avatar || ""; // 设置头像
        // 设置角色信息列表
        this.roleVOS = Array.isArray(userInfo.roleVOS) ? userInfo.roleVOS : [];
        this.isAuthenticated = true;
      } else {
        this.clearUserData();
      }
    },

    // 设置token
    setToken(token) {
      this.token = token;
      if (token) {
        // 将token保存到cookie，设置过期时间
        setCookie("Authorization", token, {
          expires: 7, // 7天后过期
          path: "/",
        });
      } else {
        // 删除cookie
        removeCookie("Authorization");
      }
    },

    // 移除token
    removeToken() {
      this.token = "";
      removeCookie("Authorization");
    },

    // 更新用户头像
    updateAvatar(avatarUrl) {
      this.avatar = avatarUrl;
    },

    // 登出
    async logout() {
      try {
        this.setToken("");
        this.setUserInfo(null);
        this.isAuthenticated = false;
        this.removeToken();
      } catch (error) {
        console.error("登出失败:", error);
        throw error;
      }
    },

    // 获取用户信息
    async fetchUserInfo() {
      try {
        const response = await getUserInfo();
        this.setUserInfo(response.data);
        return response.data;
      } catch (error) {
        console.error("获取用户信息失败:", error);
        this.setUserInfo(null);
        this.isAuthenticated = false;
        throw error;
      }
    },

    // 登录方法
    // 后端对token进行自动注入,保存到cookie中
    async login(credentials) {
      try {
        const response = await login(credentials);
        // const { token } = response.data

        // 设置token
        // this.setToken(token)

        // 获取用户信息
        await this.fetchUserInfo();

        return response;
      } catch (error) {
        console.error("登录失败:", error);
        throw error;
      }
    },

    // 清除用户数据
    clearUserData() {
      this.id = null;
      this.username = "";
      this.account = "";
      this.email = "";
      this.phone = "";
      this.avatar = ""; // 清除头像
      this.roleVOS = []; // 清除角色信息
      this.token = "";
      this.isAuthenticated = false;
    },
  },

  // 持久化配置
  persist: {
    key: "user-store",
    storage: localStorage,
    paths: ["id", "username", "account", "email", "phone", "avatar", "roleVOS"], // token存储在cookie中
  },
});
