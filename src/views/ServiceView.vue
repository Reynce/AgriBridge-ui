<!-- src/views/CustomerServiceView.vue -->
<template>
  <Header />
  <BottomSideBar />
  <div class="min-h-screen bg-gray-50" style="padding-top: 80px">
    <header class="bg-white shadow-sm">
      <div class="container mx-auto px-4 py-4">
        <h1 class="text-2xl font-bold text-green-700">客服中心</h1>
      </div>
    </header>

    <div class="container mx-auto px-4 py-6">
      <div class="flex flex-col lg:flex-row gap-6">
        <!-- 联系人列表 -->
        <div class="w-full lg:w-1/3 bg-white rounded-lg shadow-sm p-4 h-[600px] overflow-y-auto">
          <h2 class="text-lg font-semibold text-gray-800 mb-4">我的联系人</h2>
          <div v-if="loadingContacts" class="text-center py-4 text-gray-500">加载中...</div>
          <div v-else-if="contacts.length === 0" class="text-center py-4 text-gray-500">
            暂无联系人
          </div>
          <div v-for="contact in contacts" :key="contact.id" class="mb-3">
            <div
              class="flex items-center p-3 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors"
              :class="{ 'bg-blue-50 border-l-4 border-blue-500': activeContact?.id === contact.id }"
              @click="selectContact(contact)"
            >
              <div
                class="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center mr-3"
              >
                <i class="fas fa-user text-green-600"></i>
              </div>
              <div class="flex-1 min-w-0">
                <p class="font-medium text-gray-900 truncate">{{ contact.name }}</p>
                <p class="text-xs text-gray-500 capitalize">
                  {{ contact.type === "merchant" ? "商家" : "客服" }}
                </p>
              </div>
              <span
                v-if="unreadCounts[contact.id]"
                class="bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center"
              >
                {{ unreadCounts[contact.id] > 9 ? "9+" : unreadCounts[contact.id] }}
              </span>
            </div>
          </div>
        </div>

        <!-- 聊天区域 -->
        <div class="w-full lg:w-2/3">
          <div
            v-if="!activeContact"
            class="bg-white rounded-lg shadow-sm h-[600px] flex items-center justify-center"
          >
            <p class="text-gray-500">请选择一位联系人开始聊天</p>
          </div>
          <div v-else>
            <CustomerServiceChat
              :user-id="currentUserId"
              :target-type="activeContact.type"
              :target-id="activeContact.id"
              @close="activeContact = null"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted, onUnmounted } from "vue";
import Header from "@/components/Common/Header.vue";
import BottomSideBar from "@/components/Common/BottomSideBar.vue";
import CustomerServiceChat from "@/components/Chat/CustomerServiceChat.vue";
import { getChatContacts, getUnreadMessages } from "@/api/chatMessage";
import { useUserStore } from "@/stores/userStore";
import { initWebSocket } from "@/utils/websocket";

// 用户信息
const userStore = useUserStore();
const currentUserId = String(userStore.id);

// 联系人相关
const contacts = ref<any[]>([]);
const loadingContacts = ref(false);
const activeContact = ref<any>(null);

// 未读消息计数
const unreadCounts = ref<Record<string, number>>({});

// 获取联系人列表
const fetchContacts = async () => {
  loadingContacts.value = true;
  try {
    const res = await getChatContacts();
    if (res.code === 200) {
      contacts.value = res.data;
      // 初始化未读计数
      contacts.value.forEach((contact) => {
        unreadCounts.value[contact.id] = 0;
      });
    }
  } catch (error) {
    console.error("获取联系人失败:", error);
  } finally {
    loadingContacts.value = false;
  }
};

// 获取未读消息并更新计数
const fetchUnreadMessages = async () => {
  try {
    const res = await getUnreadMessages();
    if (res.code === 200) {
      const messages = res.data || [];
      // 按 senderId 分组统计（假设 receiverId 是当前用户）
      const countMap: Record<string, number> = {};
      messages.forEach((msg: any) => {
        const senderId = msg.senderId;
        countMap[senderId] = (countMap[senderId] || 0) + 1;
      });
      unreadCounts.value = countMap;
    }
  } catch (error) {
    console.error("获取未读消息失败:", error);
  }
};

// 选择联系人
const selectContact = (contact: any) => {
  activeContact.value = contact;
  // 清除该联系人的未读计数（可选：实际标记已读在聊天组件内完成）
  unreadCounts.value[contact.id] = 0;
};

// 定时刷新未读（可选）
let unreadInterval: NodeJS.Timeout | null = null;

onMounted(() => {
  if (!userStore.id) {
    alert("请先登录");
    return;
  }
  fetchContacts();
  fetchUnreadMessages();
  // 每30秒刷新未读（可选）
  unreadInterval = setInterval(fetchUnreadMessages, 30000);

  initWebSocket(userStore.id, "service", null);
});

onUnmounted(() => {
  if (unreadInterval) {
    clearInterval(unreadInterval);
  }
});
</script>

<style scoped>
/* 可根据需要调整样式 */
</style>
