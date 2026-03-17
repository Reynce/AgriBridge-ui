<!-- src/views/EditInfoView.vue -->
<template>
  <div class="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
    <!-- 返回按钮 -->
    <div class="max-w-3xl mx-auto mb-6">
      <button
        @click="goBack"
        class="flex items-center text-gray-600 hover:text-blue-600 transition-colors"
      >
        <i class="fas fa-arrow-left mr-2"></i>
        返回上一页
      </button>
    </div>

    <div class="max-w-3xl mx-auto">
      <!-- 页面标题 -->
      <h1 class="text-2xl font-bold text-gray-900 mb-8">编辑个人信息</h1>

      <!-- 主卡片容器 -->
      <div class="bg-white shadow rounded-lg overflow-hidden">
        <!-- 头像区域 -->
        <div class="px-6 py-8 border-b border-gray-200 text-center">
          <div
            class="relative mx-auto w-32 h-32 rounded-full overflow-hidden border-4 border-gray-100"
          >
            <img
              :src="
                avatarPreview ||
                userStore.avatar ||
                'https://ai-public.mastergo.com/ai/img_res/1772167919388a3K9mP2xQ7vN4rT8wY.jpg'
              "
              alt="用户头像"
              class="w-full h-full object-cover"
            />
          </div>
          <label
            class="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium !rounded-button bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
          >
            <i class="fas fa-camera mr-2"></i>
            更换头像
            <input type="file" class="hidden" accept="image/*" @change="handleAvatarChange" />
          </label>
        </div>

        <!-- 表单区域 -->
        <div class="px-6 py-8">
          <form @submit.prevent="handleSubmit">
            <!-- 用户名 -->
            <div class="mb-6">
              <label for="username" class="block text-sm font-medium text-gray-700 mb-1"
                >用户名</label
              >
              <input
                type="text"
                id="username"
                v-model="formData.username"
                class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>

            <!-- 邮箱 -->
            <div class="mb-6">
              <label for="email" class="block text-sm font-medium text-gray-700 mb-1">邮箱</label>
              <input
                type="email"
                id="email"
                v-model="formData.email"
                class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>

            <!-- 手机号 -->
            <div class="mb-6">
              <label for="phone" class="block text-sm font-medium text-gray-700 mb-1">手机号</label>
              <input
                type="tel"
                id="phone"
                v-model="formData.phone"
                class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <!-- 新密码（可选） -->
            <div class="mb-6">
              <label for="password" class="block text-sm font-medium text-gray-700 mb-1"
                >新密码（留空则不修改）</label
              >
              <div class="relative">
                <input
                  :type="showPassword ? 'text' : 'password'"
                  id="password"
                  v-model="formData.password"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  :class="{ 'border-red-500': passwordError }"
                  placeholder="至少6位"
                />
                <button
                  type="button"
                  class="absolute inset-y-0 right-0 pr-3 flex items-center"
                  @click="showPassword = !showPassword"
                >
                  <i
                    :class="showPassword ? 'fas fa-eye-slash' : 'fas fa-eye'"
                    class="text-gray-500"
                  ></i>
                </button>
              </div>
            </div>

            <!-- 确认密码 -->
            <div class="mb-8">
              <label for="confirmPassword" class="block text-sm font-medium text-gray-700 mb-1"
                >确认新密码</label
              >
              <div class="relative">
                <input
                  :type="showConfirmPassword ? 'text' : 'password'"
                  id="confirmPassword"
                  v-model="confirmPassword"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  :class="{ 'border-red-500': passwordError }"
                  @input="checkPasswordMatch"
                  placeholder="再次输入新密码"
                />
                <button
                  type="button"
                  class="absolute inset-y-0 right-0 pr-3 flex items-center"
                  @click="showConfirmPassword = !showConfirmPassword"
                >
                  <i
                    :class="showConfirmPassword ? 'fas fa-eye-slash' : 'fas fa-eye'"
                    class="text-gray-500"
                  ></i>
                </button>
              </div>
              <p v-if="passwordError" class="mt-1 text-sm text-red-600">两次输入的密码不一致</p>
            </div>

            <!-- 操作按钮 -->
            <div class="flex justify-end space-x-4">
              <button
                type="button"
                class="px-4 py-2 border border-gray-300 !rounded-button bg-white text-gray-700 hover:bg-gray-50"
                @click="goBack"
              >
                取消
              </button>
              <button
                type="submit"
                class="px-4 py-2 border border-transparent !rounded-button bg-blue-600 text-white hover:bg-blue-700"
                :disabled="isSubmitting || passwordError"
              >
                <span v-if="isSubmitting">
                  <i class="fas fa-spinner fa-spin mr-2"></i>
                  保存中...
                </span>
                <span v-else>
                  <i class="fas fa-save mr-2"></i>
                  保存更改
                </span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, reactive, onMounted } from "vue";
import { useRouter } from "vue-router";
import { ElMessage, ElMessageBox } from "element-plus";
import { useUserStore } from "@/stores/userStore";
import { updateUser } from "@/api/user"; // 确保此 API 存在

const router = useRouter();
const userStore = useUserStore();

interface FormData {
  username: string;
  email: string;
  phone: string;
  password: string;
}

const formData = reactive<FormData>({
  username: "",
  email: "",
  phone: "",
  password: "",
});

const confirmPassword = ref("");
const passwordError = ref(false);
const showPassword = ref(false);
const showConfirmPassword = ref(false);
const avatarPreview = ref(""); // 仅用于预览，实际上传需调用 upload API（本需求未要求）
const isSubmitting = ref(false);

// 初始化表单数据
onMounted(() => {
  formData.username = userStore.username || "";
  formData.email = userStore.email || "";
  formData.phone = userStore.phone || "";
});

const checkPasswordMatch = () => {
  if (formData.password === "") {
    passwordError.value = false;
    return;
  }
  passwordError.value = formData.password !== confirmPassword.value;
};

const handleAvatarChange = (event: Event) => {
  const input = event.target as HTMLInputElement;
  if (input.files && input.files[0]) {
    const reader = new FileReader();
    reader.onload = (e) => {
      avatarPreview.value = e.target?.result as string;
      // 注意：此处仅为预览，若需上传头像，应调用 uploadFile 并更新 avatar 字段
    };
    reader.readAsDataURL(input.files[0]);
  }
};

const goBack = () => {
  router.back();
};

const handleSubmit = async () => {
  if (passwordError.value) return;

  // 如果密码为空，不提交 password 字段
  const submitData = { ...formData };
  if (!submitData.password) {
    delete submitData.password;
  }

  isSubmitting.value = true;

  try {
    const res = await updateUser(submitData);
    if (res.code === 200) {
      ElMessage.success("个人信息更新成功！");

      // 显示提示：需要重新登录
      ElMessageBox.alert("为保障账户安全，修改敏感信息后需重新登录。", "操作成功", {
        confirmButtonText: "确定",
        type: "success",
      }).then(() => {
        // 退出登录
        userStore.logout();
        // 跳转到登录页
        router.replace("/login");
      });
    }
  } catch (error) {
    ElMessage.error("保存失败，请稍后重试");
    console.error("更新用户信息失败:", error);
  } finally {
    isSubmitting.value = false;
  }
};
</script>

<style scoped>
.rounded-full {
  border-radius: 9999px;
}
.object-cover {
  object-fit: cover;
}
button[type="button"] {
  background: none;
  border: none;
  cursor: pointer;
}
button:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}
</style>
