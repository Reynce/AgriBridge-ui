<!-- src/components/Chat/MerchantServiceChat.vue -->
<template>
  <div
    class="customer-service-chat w-full max-w-2xl mx-auto bg-white rounded-lg shadow-sm flex flex-col h-[600px]"
  >
    <!-- 聊天头部 -->
    <div class="bg-green-600 text-white p-4 flex items-center justify-between">
      <h3 class="font-bold text-lg">
        {{ isMerchant ? "联系客户" : "联系商家" }}
      </h3>
      <button @click="closeChat" class="text-white hover:text-gray-200">
        <i class="fas fa-times"></i>
      </button>
    </div>

    <!-- 聊天消息区域 -->
    <div ref="messagesContainer" class="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
      <div
        v-for="(msg, index) in messages"
        :key="index"
        class="flex"
        :class="{
          'justify-end': msg.senderId === userId,
          'justify-start': msg.senderId !== userId,
        }"
      >
        <div
          class="max-w-xs px-4 py-2 rounded-lg"
          :class="{
            'bg-blue-100 text-gray-800': msg.senderId === userId,
            'bg-white border border-gray-200 text-gray-700': msg.senderId !== userId,
            'text-sm italic text-gray-500':
              msg.messageType === 'system' &&
              (msg.content === 'typing' || msg.content === 'stop_typing'),
          }"
        >
          <template v-if="msg.messageType === 'system'">
            <span v-if="msg.content === 'history_messages'">加载了历史消息</span>
            <span v-else-if="msg.content === 'typing'">对方正在输入...</span>
            <span v-else-if="msg.content === 'connected'">已连接</span>
          </template>
          <template v-else>
            {{ msg.content }}
            <div class="text-xs text-gray-500 mt-1 text-right">
              {{ formatDate(msg.timestamp || new Date().toISOString()) }}
            </div>
          </template>
        </div>
      </div>

      <!-- typing 指示器 -->
      <div v-if="isTyping" class="flex justify-start">
        <div
          class="bg-white border border-gray-200 px-4 py-2 rounded-lg text-sm italic text-gray-500"
        >
          对方正在输入...
        </div>
      </div>
    </div>

    <!-- 输入区域 -->
    <div class="border-t border-gray-200 p-4">
      <div class="flex space-x-2">
        <input
          v-model="inputMessage"
          type="text"
          placeholder="请输入消息..."
          class="flex-1 border border-gray-300 rounded-full px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
          @input="onInput"
          @keyup.enter="sendMessage"
          :disabled="!isConnected"
        />
        <button
          @click="sendMessage"
          :disabled="!inputMessage.trim() || !isConnected"
          class="px-6 py-2 bg-green-600 text-white rounded-full hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          发送
        </button>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted, onUnmounted, nextTick, computed } from "vue";
import {
  initWebSocket,
  sendMessage as sendWsMessage,
  requestHistory,
  sendTyping,
  sendStopTyping,
  closeWebSocket,
  onWebSocketEvent,
} from "@/utils/websocket";
import { useUserStore } from "@/stores/userStore";

const userStore = useUserStore();

const props = defineProps({
  userId: { type: String, required: true },
  targetType: {
    type: String,
    required: true,
    validator: (val: string) => ["merchant", "admin", "customer"].includes(val),
  },
  targetId: { type: String, required: true },
});

const emit = defineEmits(["close"]);

// 响应式数据
const messages = ref<any[]>([]);
const inputMessage = ref("");
const isTyping = ref(false);
const isConnected = ref(false);
const messagesContainer = ref<HTMLDivElement | null>(null);

// 判断当前用户是否为商家
const isMerchant = computed(() => {
  return userStore.roleKeys.includes("ROLE_PRODUCER");
});

// 滚动到底部
const scrollToBottom = () => {
  nextTick(() => {
    if (messagesContainer.value) {
      messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight;
    }
  });
};

// 格式化时间
const formatDate = (timestamp: string) => {
  const date = new Date(timestamp);
  return date.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" });
};

// 输入防抖：发送 typing 状态
let typingTimer: NodeJS.Timeout | null = null;
const onInput = () => {
  if (!isConnected.value) return;
  sendTyping();
  isTyping.value = false; // 本地不显示自己 typing
  if (typingTimer) clearTimeout(typingTimer);
  typingTimer = setTimeout(() => {
    sendStopTyping();
  }, 1000);
};

// 发送消息
const sendMessage = () => {
  if (!inputMessage.value.trim() || !isConnected.value) return;
  
  // 不再本地 push！
  sendWsMessage(inputMessage.value.trim());
  inputMessage.value = "";
  // 滚动到底部由 onMessage 触发
};

// 关闭聊天
const closeChat = () => {
  closeWebSocket();
  emit("close");
};

// 初始化 WebSocket
onMounted(() => {
  initWebSocket(props.userId, props.targetType, props.targetId, true);

  onWebSocketEvent({
    onConnect: () => {
      isConnected.value = true;
      requestHistory(); // 连接后拉取历史
    },
    onMessage: (data) => {
      console.log("收到消息:", data);

      if (data.messageType === "system") {
        if (data.content === "history_messages" && data.history) {
          // 渲染历史消息（按时间排序）
          const history = data.history
            .map((item: any) => ({
              ...item,
              messageType: "user",
            }))
            .sort(
              (a: any, b: any) =>
                new Date(a.createTime).getTime() - new Date(b.createTime).getTime(),
            );
          messages.value = history;
        } else if (data.content === "typing") {
          isTyping.value = true;
        } else if (data.content === "stop_typing") {
          isTyping.value = false;
        }
      } else {
        // 普通消息
        messages.value.push(data);
        isTyping.value = false;
      }

      scrollToBottom();
    },
    onClose: () => {
      isConnected.value = false;
    },
    onError: (error) => {
      console.error("WebSocket error in chat component:", error);
    },
  });
});

// 清理
onUnmounted(() => {
  closeWebSocket();
  if (typingTimer) clearTimeout(typingTimer);
});
</script>

<style scoped>
/* 可根据需要添加滚动条样式等 */
</style>
