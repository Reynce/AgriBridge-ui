<!-- src/views/MerchantChatView.vue -->
<template>
  <Header />
  <div class="min-h-screen bg-gray-50" style="padding-top: 60px">
    <div class="max-w-7xl mx-auto px-4 py-6">
      <!-- 页面标题 -->
      <div class="mb-6">
        <h1 class="text-2xl font-bold text-gray-800">商家客服中心</h1>
        <p class="text-gray-600">与您的客户实时沟通</p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <!-- 左侧客户列表 -->
        <div class="lg:col-span-1">
          <div class="bg-white rounded-lg shadow-sm border">
            <div class="p-4 border-b">
              <h2 class="font-semibold text-gray-800">客户列表</h2>
            </div>
            <div class="divide-y max-h-[500px] overflow-y-auto">
              <div
                v-for="customer in customers"
                :key="customer.id"
                class="p-4 cursor-pointer hover:bg-gray-50"
                :class="{ 'bg-blue-50': activeCustomerId === customer.id }"
                @click="selectCustomer(customer)"
              >
                <div class="flex items-center space-x-3">
                  <div class="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center">
                    <span class="text-sm font-medium text-gray-700">
                      {{ customer.username?.charAt(0).toUpperCase() || "U" }}
                    </span>
                  </div>
                  <div class="flex-1 min-w-0">
                    <p class="text-sm font-medium text-gray-900 truncate">
                      {{ customer.username || "匿名用户" }}
                    </p>
                    <p class="text-xs text-gray-500 truncate">
                      {{ customer.lastMessage || "暂无消息" }}
                    </p>
                  </div>
                  <div class="text-xs text-gray-400">
                    {{ formatTime(customer.lastMessageTime) }}
                  </div>
                </div>
              </div>

              <!-- 空状态 -->
              <div v-if="customers.length === 0" class="p-8 text-center text-gray-500">
                <i class="fas fa-comments text-2xl mb-2"></i>
                <p>暂无客户咨询</p>
              </div>
            </div>
          </div>
        </div>

        <!-- 右侧聊天区域 -->
        <div class="lg:col-span-3">
          <div v-if="activeCustomerId" class="bg-white rounded-lg shadow-sm border h-[600px]">
            <MerchantServiceChat
              :user-id="currentUserId"
              target-type="customer"
              :target-id="activeCustomerId"
              @close="closeChat"
            />
          </div>
          <div
            v-else
            class="bg-white rounded-lg shadow-sm border h-[600px] flex items-center justify-center"
          >
            <div class="text-center text-gray-500">
              <i class="fas fa-comments text-4xl mb-4"></i>
              <p class="text-lg">选择一个客户开始聊天</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import Header from "@/components/Common/Header.vue";
import MerchantServiceChat from "@/components/Chat/MerchantServiceChat.vue";
import { ref, onMounted, onUnmounted, computed } from "vue"; // 添加 computed
import { useUserStore } from "@/stores/userStore";
import { ElMessage } from "element-plus";
import { getChatContacts, getChatHistory } from "@/api/chatMessage";

const userStore = useUserStore();

// ✅ 使用计算属性确保获取最新用户ID
const currentUserId = computed(() => userStore.id?.toString() || "");

// 客户列表
const customers = ref<
  Array<{
    id: string;
    username: string;
    lastMessage: string;
    lastMessageTime: string;
  }>
>([]);

const activeCustomerId = ref<string>("");

// 获取客户列表
const loadCustomerList = async () => {
  try {
    const res = await getChatContacts(); // 调用 API
    const contacts = res.data.filter(c => c.type === "customer");
    
    // 补充最后一条消息和时间（可选：调用 /history 接口取最新一条）
    const enrichedCustomers = await Promise.all(
      contacts.map(async (c) => {
        const historyRes = await getChatHistory("customer", c.id);
        const msgs = historyRes.data;
        const lastMsg = msgs.length > 0 ? msgs[msgs.length - 1] : null;
        return {
          id: c.id,
          username: c.name,
          lastMessage: lastMsg?.content || "暂无消息",
          lastMessageTime: lastMsg?.createTime || "",
        };
      })
    );
    
    customers.value = enrichedCustomers;
    if (enrichedCustomers.length > 0) {
      activeCustomerId.value = enrichedCustomers[0].id;
    }
  } catch (error) {
    ElMessage.error("加载客户列表失败");
  }
};

// 选择客户
const selectCustomer = (customer: any) => {
  activeCustomerId.value = customer.id;
};

// 关闭聊天
const closeChat = () => {
  activeCustomerId.value = "";
};

// 格式化时间
const formatTime = (timeString: string) => {
  if (!timeString) return "";
  const now = new Date();
  const messageTime = new Date(timeString);
  const diffInHours = (now.getTime() - messageTime.getTime()) / (1000 * 60 * 60);

  if (diffInHours < 24) {
    return messageTime.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" });
  } else if (diffInHours < 24 * 30) {
    return messageTime.toLocaleDateString("zh-CN", { month: "numeric", day: "numeric" });
  } else {
    return messageTime.toLocaleDateString("zh-CN");
  }
};

// 确保用户信息已加载
onMounted(async () => {
  if (!userStore.id) {
    try {
      await userStore.fetchUserInfo();
    } catch (error) {
      console.error("获取用户信息失败:", error);
      ElMessage.error("请重新登录");
      return;
    }
  }
  loadCustomerList();
});
</script>

<style scoped>
/* 添加必要的样式 */
</style>
