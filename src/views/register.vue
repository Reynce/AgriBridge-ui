<template>
  <div class="register-container">
    <div class="register-form-wrapper">
      <el-form
        ref="registerFormRef"
        :model="registerForm"
        :rules="registerRules"
        class="register-form"
      >
        <h3 class="title">{{ title }}</h3>
        <el-form-item prop="account">
          <el-input
            v-model="registerForm.account"
            type="text"
            auto-complete="off"
            placeholder="账号"
          >
            <template v-slot:prefix>
              <svg-icon icon-class="user" class="el-input__icon input-icon" />
            </template>
          </el-input>
        </el-form-item>
        <el-form-item prop="email">
          <el-input
            v-model="registerForm.email"
            type="text"
            auto-complete="off"
            placeholder="邮箱"
          >
            <template v-slot:prefix>
              <svg-icon icon-class="email" class="el-input__icon input-icon" />
            </template>
          </el-input>
        </el-form-item>
        <el-form-item prop="captcha">
          <el-input
            v-model="registerForm.captcha"
            auto-complete="off"
            placeholder="邮箱验证码"
            style="width: 63%"
          >
            <template v-slot:prefix>
              <svg-icon icon-class="validCode" class="el-input__icon input-icon" />
            </template>
          </el-input>
          <el-button
            class="send-code-btn"
            :disabled="emailCodeDisabled"
            @click="sendEmailCode"
          >
            {{ emailCodeBtnText }}
          </el-button>
        </el-form-item>
        <el-form-item prop="password">
          <el-input
            v-model="registerForm.password"
            :type="passwordVisible ? 'text' : 'password'"
            auto-complete="off"
            placeholder="密码"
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
        <el-form-item prop="confirmPassword">
          <el-input
            v-model="registerForm.confirmPassword"
            :type="confirmPasswordVisible ? 'text' : 'password'"
            auto-complete="off"
            placeholder="确认密码"
          >
            <template v-slot:prefix>
              <svg-icon icon-class="password" class="el-input__icon input-icon" />
            </template>
            <template v-slot:suffix>
              <svg-icon
                :icon-class="confirmPasswordVisible ? 'eye' : 'eye-close'"
                class="el-input__icon input-icon eye-icon"
                @click="toggleConfirmPasswordVisibility"
              />
            </template>
          </el-input>
        </el-form-item>
        <el-form-item style="width: 100%">
          <el-button
            :loading="loading"
            size="medium"
            type="primary"
            style="width: 100%"
            @click="handleRegister"
          >
            <span v-if="!loading">注 册</span>
            <span v-else>注 册 中...</span>
          </el-button>
        </el-form-item>

        <!-- 登录按钮 -->
        <div class="login-link">
          <router-link to="/login">返回登录</router-link>
        </div>
      </el-form>
    </div>
    <!-- 底部 -->
    <div class="el-register-footer">
      <span>助农生产销售服务平台</span>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, toRefs, computed } from "vue";
import { useRouter } from "vue-router";
import { register } from "@/api/auth";
import { sendEmailCode as sendEmailCodeApi } from "@/api/captcha";
import { ElMessage } from "element-plus";

const router = useRouter();

const registerFormRef = ref(null);
const loading = ref(false);
const passwordVisible = ref(false);
const confirmPasswordVisible = ref(false);
const emailCodeDisabled = ref(false); // 邮箱验证码按钮禁用状态
const emailCodeCountdown = ref(0); // 邮箱验证码倒计时

const state = reactive({
  title: import.meta.env.VUE_APP_TITLE || "助农生产销售服务平台",
  registerForm: {
    account: "",
    password: "",
    confirmPassword: "",
    email: "",
    captcha: "",
  },
  registerRules: {
    account: [
      { required: true, message: "请输入账号", trigger: "blur" },
      { min: 3, max: 20, message: "长度在 3 到 20 个字符", trigger: "blur" },
    ],
    email: [
      { required: true, message: "请输入邮箱", trigger: "blur" },
      { type: "email", message: "请输入正确的邮箱格式", trigger: ["blur", "change"] },
    ],
    captcha: [
      { required: true, message: "请输入验证码", trigger: "blur" },
    ],
    password: [
      { required: true, message: "请输入密码", trigger: "blur" },
      { min: 6, max: 20, message: "长度在 6 到 20 个字符", trigger: "blur" },
    ],
    confirmPassword: [
      { required: true, message: "请确认密码", trigger: "blur" },
      {
        validator: (rule, value, callback) => {
          if (value !== state.registerForm.password) {
            callback(new Error("两次输入密码不一致"));
          } else {
            callback();
          }
        },
        trigger: "blur",
      },
    ],
  },
});

const { title, registerForm, registerRules } = toRefs(state);

// 计算属性 - 邮箱验证码按钮文本
const emailCodeBtnText = computed(() => {
  return emailCodeCountdown.value > 0 ? `${emailCodeCountdown.value}秒后重发` : "获取验证码";
});

// 发送邮箱验证码
const sendEmailCode = async () => {
  // 验证邮箱格式
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!registerForm.value.email || !emailRegex.test(registerForm.value.email)) {
    ElMessage.error("请输入正确的邮箱格式");
    return;
  }

  try {
    await sendEmailCodeApi(registerForm.value.email);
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

// 切换密码可见性
const togglePasswordVisibility = () => {
  passwordVisible.value = !passwordVisible.value;
};

// 切换确认密码可见性
const toggleConfirmPasswordVisibility = () => {
  confirmPasswordVisible.value = !confirmPasswordVisible.value;
};

// 处理注册
const handleRegister = async () => {
  if (!registerFormRef.value) return;

  const valid = await registerFormRef.value.validate().catch(() => false);
  if (valid) {
    loading.value = true;
    try {
      await register(registerForm.value);
      ElMessage.success("注册成功");
      // 注册成功后跳转到登录页面
      router.push("/login");
    } catch (error) {
      ElMessage.error("注册失败: " + (error.message || "服务器错误"));
    } finally {
      loading.value = false;
    }
  }
};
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
