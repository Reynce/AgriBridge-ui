<template>
  <div class="login-container">
    <div class="login-form-wrapper">
      <el-form ref="loginFormRef" :model="loginForm" :rules="loginRules" class="login-form">
        <h3 class="title">{{ title }}</h3>

        <!-- 登录方式切换 -->
        <div class="login-type-tabs">
          <el-button
            :type="loginForm.loginType === 'PASSWORD' ? 'primary' : 'default'"
            @click="switchLoginType('PASSWORD')"
            size="small"
          >
            账号密码登录
          </el-button>
          <el-button
            :type="loginForm.loginType === 'EMAIL' ? 'primary' : 'default'"
            @click="switchLoginType('EMAIL')"
            size="small"
          >
            邮箱登录
          </el-button>
        </div>

        <!-- 账号输入字段 - 账号密码登录时显示 -->
        <el-form-item prop="account" v-if="loginForm.loginType === 'PASSWORD'">
          <el-input
            v-model="loginForm.account"
            type="text"
            auto-complete="off"
            placeholder="请输入账号"
          >
            <template v-slot:prefix>
              <svg-icon icon-class="user" class="el-input__icon input-icon" />
            </template>
          </el-input>
        </el-form-item>

        <!-- 邮箱输入字段 - 邮箱登录时显示 -->
        <el-form-item prop="account" v-if="loginForm.loginType === 'EMAIL'">
          <el-input
            v-model="loginForm.account"
            type="text"
            auto-complete="off"
            placeholder="请输入邮箱"
          >
            <template v-slot:prefix>
              <svg-icon icon-class="user" class="el-input__icon input-icon" />
            </template>
          </el-input>
        </el-form-item>

        <!-- 密码输入字段 - 账号密码登录时显示 -->
        <el-form-item prop="password" v-if="loginForm.loginType === 'PASSWORD'">
          <el-input
            v-model="loginForm.password"
            :type="passwordVisible ? 'text' : 'password'"
            auto-complete="off"
            placeholder="密码"
            @keyup.enter="handleLogin"
          >
            <template v-slot:prefix>
              <svg-icon icon-class="password" class="el-input__icon input-icon" />
            </template>
            <template v-slot:suffix>
              <svg-icon
                :icon-class="passwordVisible ? 'eye' : 'eye-close'"
                class="el-input__icon input-icon eye-icon"
                @click="togglePasswordVisibility"
              />
            </template>
          </el-input>
        </el-form-item>

        <!-- 验证码字段 - 根据登录类型显示 -->
        <el-form-item prop="captcha" v-if="loginForm.loginType === 'EMAIL' || captchaEnabled">
          <el-input
            v-model="loginForm.captcha"
            auto-complete="off"
            :placeholder="loginForm.loginType === 'EMAIL' ? '邮箱验证码' : '图片验证码'"
            style="width: 63%"
            @keyup.enter="handleLogin"
          >
            <template v-slot:prefix>
              <svg-icon icon-class="validCode" class="el-input__icon input-icon" />
            </template>
          </el-input>
          <div class="login-code" v-if="loginForm.loginType === 'PASSWORD' && captchaEnabled">
            <img :src="codeUrl" @click="getCode" class="login-code-img" />
          </div>
          <!-- 发送邮箱验证码按钮 - 邮箱登录时显示 -->
          <el-button
            v-if="loginForm.loginType === 'EMAIL'"
            class="send-code-btn"
            :disabled="emailCodeDisabled"
            @click="sendEmailCode"
          >
            {{ emailCodeBtnText }}
          </el-button>
        </el-form-item>

        <el-form-item style="width: 100%">
          <el-button
            :loading="loading"
            size="default"
            type="primary"
            style="width: 100%"
            @click="handleLogin"
          >
            <span v-if="!loading">登 录</span>
            <span v-else>登 录 中...</span>
          </el-button>
        </el-form-item>

        <!-- 注册按钮 -->
        <div class="register-link">
          <router-link to="/register">立即注册</router-link>
        </div>
      </el-form>
    </div>
    <!-- 底部 -->
    <div class="el-login-footer">
      <span>助农生产销售服务平台</span>
      <div v-if="contactInfo" class="mt-1 text-sm">联系方式：{{ contactInfo }}</div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, toRefs, onMounted, watch, computed } from "vue";
import { useRouter, useRoute } from "vue-router";
import { getCodeImg, sendEmailCode as sendEmailCodeApi } from "@/api/captcha";
import { getConfigKey } from "@/api/sysConfig";
import { ElMessage } from "element-plus";
import { useUserStore } from "@/stores/userStore"; // 引入用户store

// 路由相关
const router = useRouter();
const route = useRoute();

// 用户store实例
const userStore = useUserStore();

// 响应式数据
const loginFormRef = ref(null);
const loading = ref(false);
const codeUrl = ref("");
const captchaEnabled = ref(true); // 验证码默认开启
const redirect = ref(undefined);
const passwordVisible = ref(false); // 控制密码可见性
const emailCodeDisabled = ref(false); // 邮箱验证码按钮禁用状态
const emailCodeCountdown = ref(0); // 邮箱验证码倒计时

// 平台联系方式（来自系统配置 site.contact）
const contactInfo = ref("");

const loadContactInfo = async () => {
  try {
    const res = await getConfigKey("site.contact");
    // 后端返回结构为 { code, data }, 直接取 data
    contactInfo.value = res?.data || "";
  } catch (e) {
    // 忽略错误，不影响登录
    contactInfo.value = "";
  }
};

// 表单数据
const state = reactive({
  title: import.meta.env.VUE_APP_TITLE || "助农生产销售服务平台",
  loginForm: {
    account: "",
    password: "",
    captcha: "",
    captchaKey: "",
    loginType: "PASSWORD",
  },
  loginRules: {
    account: [
      {
        required: true,
        trigger: "blur",
        validator: (rule, value, callback) => {
          if (!value) {
            callback(new Error("请输入账号"));
            return;
          }

          // 如果是邮箱登录类型，验证邮箱格式
          if (state.loginForm.loginType === "EMAIL") {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(value)) {
              callback(new Error("请输入正确的邮箱格式"));
            } else {
              callback();
            }
          } else {
            callback();
          }
        },
      },
    ],
    password: [{ required: true, trigger: "blur", message: "请输入您的密码" }],
    captcha: [
      {
        required: true,
        trigger: "change",
        validator: (rule, value, callback) => {
          if (state.loginForm.loginType === "EMAIL" || captchaEnabled.value) {
            if (!value) {
              callback(new Error("请输入验证码"));
            } else {
              callback();
            }
          } else {
            callback();
          }
        },
      },
    ],
  },
});

// 计算属性 - 邮箱验证码按钮文本
const emailCodeBtnText = computed(() => {
  return emailCodeCountdown.value > 0 ? `${emailCodeCountdown.value}秒后重发` : "获取验证码";
});

// 解构响应式数据
const { title, loginForm, loginRules } = toRefs(state);

// 切换登录类型
const switchLoginType = (type) => {
  loginForm.value.loginType = type;
  // 清空相关字段
  loginForm.value.account = "";
  loginForm.value.password = "";
  loginForm.value.captcha = "";
  // 重新获取验证码
  getCode();
};

// 切换密码可见性
const togglePasswordVisibility = () => {
  passwordVisible.value = !passwordVisible.value;
};

// 获取验证码
const getCode = () => {
  getCodeImg()
    .then((res) => {
      // 从后端返回的数据中判断验证码是否开启
      captchaEnabled.value = res.data.captchaEnabled === undefined ? true : res.data.captchaEnabled;
      if (captchaEnabled.value) {
        codeUrl.value = "data:image/png;base64," + res.data.captchaImage;
        loginForm.value.captchaKey = res.data.captchaKey;
      }
    })
    .catch((error) => {});
};

// 发送邮箱验证码
const sendEmailCode = async () => {
  // 验证邮箱格式
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(loginForm.value.account)) {
    ElMessage.error("请输入正确的邮箱格式");
    return;
  }

  try {
    await sendEmailCodeApi(loginForm.value.account);
    ElMessage.success("验证码已发送");

    // 开始倒计时
    emailCodeDisabled.value = true;
    emailCodeCountdown.value = 60;
    const timer = setInterval(() => {
      emailCodeCountdown.value--;
      if (emailCodeCountdown.value <= 0) {
        clearInterval(timer);
        emailCodeDisabled.value = false;
      }
    }, 1000);
  } catch (error) {
    ElMessage.error("发送验证码失败");
    console.error("发送邮箱验证码失败", error);
  }
};

// 处理登录
// 处理登录
const handleLogin = async () => {
  if (!loginFormRef.value) return;

  const valid = await loginFormRef.value.validate().catch(() => false);
  if (valid) {
    loading.value = true;

    try {
      console.log("开始登录...");
      // 调用用户store中的登录方法
      const result = await userStore.login(loginForm.value);
      console.log("登录结果:", result);
      console.log("当前用户状态:", userStore.isAuthenticated, userStore.token);

      // 登录成功后跳转到目标页面
      console.log("准备跳转到:", redirect.value || "/");
      router.push({ path: redirect.value || "/" }).catch((err) => {
        console.error("路由跳转失败:", err);
      });

      ElMessage.success("登录成功");
    } catch (error) {
      console.error("登录失败", error);
      if (captchaEnabled.value) {
        getCode(); // 登录失败后刷新验证码
      }
    } finally {
      loading.value = false;
    }
  }
};

// 监听路由变化
watch(
  () => route.query,
  (newQuery) => {
    redirect.value = newQuery && newQuery.redirect;
  },
  { immediate: true },
);

// 组件挂载时的初始化
onMounted(() => {
  getCode();
  loadContactInfo();
});
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.login-container,
.register-container {
  height: 100vh;
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  background-image: url("../assets/images/login-background.jpg");
  background-size: cover;
  background-position: center;
}

.login-form-wrapper,
.register-form-wrapper {
  width: 420px;
  padding: 20px;
}

.login-form,
.register-form {
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.85);
  padding: 30px 40px;
  box-shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.37);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.18);

  .el-input {
    height: 42px;
    input {
      height: 42px;
    }
  }
  .input-icon {
    height: 100%;
    width: 14px;
    margin-left: 2px;
  }

  .eye-icon {
    cursor: pointer;
    color: #909399;
    &:hover {
      color: #409eff;
    }
  }
}

.title {
  margin: 0 auto 30px auto;
  text-align: center;
  color: #333;
  font-size: 24px;
  font-weight: bold;
}

/* Login-specific styles */
.login-type-tabs {
  display: flex;
  margin-bottom: 25px;
  justify-content: center;

  .el-button {
    margin: 0 8px;
    flex-grow: 1;
  }
}

.send-code-btn {
  margin-left: 10px;
  width: 33%;
  height: 42px;
}

.login-code {
  width: 33%;
  height: 42px;
  float: right;
  img {
    cursor: pointer;
    vertical-align: middle;
    height: 100%;
  }
}

.login-code-img {
  height: 42px;
  width: 100%;
  object-fit: contain;
}

/* Common link styles */
.register-link,
.login-link {
  width: 100%;
  text-align: center;
  margin-top: 15px;
  padding-bottom: 10px;

  a {
    color: #409eff;
    text-decoration: none;
    font-size: 14px;
    transition: color 0.3s;

    &:hover {
      color: #66b1ff;
      text-decoration: underline;
    }
  }
}

/* Footer */
.el-login-footer,
.el-register-footer {
  position: absolute;
  bottom: 0;
  width: 100%;
  text-align: center;
  color: #f0f0f0;
  font-family: "Helvetica Neue", Helvetica, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "微软雅黑", Arial, sans-serif;
  font-size: 14px;
  letter-spacing: 1px;
  padding: 20px 0;
  background: rgba(0, 0, 0, 0.4);
}
</style>
