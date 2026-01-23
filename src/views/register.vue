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
import { ref, reactive, toRefs } from "vue";
import { useRouter } from "vue-router";
import { register } from "@/api/auth";
import { ElMessage } from "element-plus";

const router = useRouter();

const registerFormRef = ref(null);
const loading = ref(false);
const passwordVisible = ref(false);
const confirmPasswordVisible = ref(false);

const state = reactive({
  title: import.meta.env.VUE_APP_TITLE || "助农生产销售服务平台",
  registerForm: {
    account: "",
    password: "",
    confirmPassword: "",
  },
  registerRules: {
    account: [
      { required: true, message: "请输入账号", trigger: "blur" },
      { min: 3, max: 20, message: "长度在 3 到 20 个字符", trigger: "blur" },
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
.register-container {
  min-height: 100vh;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  position: relative;
  background-image: url("../assets/images/login-background.jpg");
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
}

.register-form-wrapper {
  width: 400px;
  margin-right: 10%;
}

.register-form {
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.9);
  padding: 25px 25px 5px 25px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);

  .el-input {
    height: 38px;
    input {
      height: 38px;
    }
  }
  .input-icon {
    height: 39px;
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

  .login-link {
    text-align: center;
    margin-top: 10px;

    a {
      color: #409eff;
      text-decoration: none;
      font-size: 14px;

      &:hover {
        color: #66b1ff;
        text-decoration: underline;
      }
    }
  }
}

.title {
  margin: 0px auto 30px auto;
  text-align: center;
  color: #333;
  font-weight: bold;
}

.el-register-footer {
  position: absolute;
  bottom: 0;
  width: 100%;
  text-align: center;
  color: #fff;
  font-family: Arial;
  font-size: 12px;
  letter-spacing: 1px;
  padding: 10px 0;
  background: rgba(0, 0, 0, 0.2);
}
</style>
