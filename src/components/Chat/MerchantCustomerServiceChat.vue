<!-- src/components/chat/MerchantCustomerServiceChat.vue -->
<template>
  <el-dialog
    @close="handleClose"
    v-model="visible"
    :title="`商家客服 - ${merchantName}`"
    width="800px"
    :close-on-click-modal="false"
  >
    <div class="h-[500px] flex flex-col">
      <div class="flex-1 bg-gray-100 rounded p-4 overflow-y-auto mb-4">
        <div
          v-for="(msg, index) in internalMessages"
          :key="index"
          :class="['mb-4 flex', isUserMessage(msg) ? 'justify-end' : 'justify-start']"
        >
          <div
            :class="[
              'max-w-[70%] rounded-lg p-3',
              isUserMessage(msg)
                ? 'bg-blue-500 text-white'
                : msg.messageType === 'system'
                  ? 'bg-yellow-100 text-yellow-800 border border-yellow-200'
                  : 'bg-white text-gray-800 border border-gray-200',
            ]"
          >
            <div v-if="msg.messageType !== 'system'" class="text-xs font-medium mb-1 text-gray-600">
              {{ isUserMessage(msg) ? "我" : "商家" }}
            </div>
            {{ msg.content }}
            <div v-if="msg.timestamp" class="text-xs mt-1 text-gray-500">
              {{ formatTime(msg.timestamp) }}
            </div>
          </div>
        </div>
      </div>
      <div class="flex gap-4">
        <el-input
          v-model="messageInput"
          placeholder="请输入消息..."
          class="flex-1"
          @keyup.enter="sendMessage"
          :disabled="!isConnected"
        />
        <el-button
          type="primary"
          class="!rounded-button whitespace-nowrap"
          @click="sendMessage"
          :disabled="!messageInput.trim() || !isConnected"
        >
          发送
        </el-button>
      </div>
      <div v-if="!isConnected" class="text-center text-red-500 text-sm mt-2">
        客服已离线，无法发送消息
      </div>
    </div>
  </el-dialog>
</template>

<script setup>
import { ref, nextTick, watch } from "vue";
import { ElMessage } from "element-plus";

const props = defineProps({
  modelValue: {
    type: Boolean,
    required: true,
  },
  userId: {
    type: [String, Number],
    required: true,
  },
  merchantId: {
    type: [String, Number],
    required: true,
  },
  merchantName: {
    type: String,
    default: "商家客服",
  },
});

const emit = defineEmits(["update:modelValue", "close"]);

// 内部状态
const visible = ref(false);
const messageInput = ref("");
const internalMessages = ref([]);
const socket = ref(null);
const isConnected = ref(false);

const connectWebSocket = () => {
  internalMessages.value = [
    {
      type: "system",
      content: `您好！我是${props.merchantName}的客服，很高兴为您服务。请问有什么可以帮您？`,
      timestamp: new Date().toISOString(),
    },
  ];

  try {
    const url = `ws://localhost:8081/merchant-websocket/${props.userId}/user/${props.merchantId}`;
    console.log("尝试连接商家WebSocket:", url);
    socket.value = new WebSocket(url);

    socket.value.onopen = () => {
      console.log("商家WebSocket 连接成功");
      isConnected.value = true;
      internalMessages.value.push({
        type: "system",
        content: "连接成功，正在为您分配客服...",
        timestamp: new Date().toISOString(),
      });

      // 请求历史消息
      socket.value.send(
        JSON.stringify({
          senderId: props.userId,
          messageType: "system",
          content: "get_history",
          timestamp: new Date().toISOString(),
        }),
      );
    };

    socket.value.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        let newMsg;

        if (data.messageType === "system" && data.content === "history_messages") {
          const history = data.history || [];
          history.forEach((msg) => {
            internalMessages.value.push({
              senderId: msg.senderId,
              content: msg.content,
              messageType:
                msg.senderId.toString() === props.userId.toString() ? "user" : "merchant",
              timestamp: msg.createTime,
            });
          });
          internalMessages.value.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
        } else if (data.messageType === "merchant") {
          newMsg = {
            type: "merchant",
            content: data.content,
            timestamp: data.timestamp || new Date().toISOString(),
          };
          internalMessages.value.push(newMsg);
        } else if (data.messageType === "system") {
          newMsg = {
            type: "system",
            content: data.content,
            timestamp: data.timestamp || new Date().toISOString(),
          };
          internalMessages.value.push(newMsg);
        }

        scrollToBottom();
      } catch (err) {
        console.error("消息解析失败:", err);
        ElMessage.error("收到无效消息");
      }
    };

    socket.value.onerror = (err) => {
      console.error("商家WebSocket 错误:", err);
      isConnected.value = false;
      internalMessages.value.push({
        type: "system",
        content: "连接失败，请检查网络",
        timestamp: new Date().toISOString(),
      });
    };

    socket.value.onclose = () => {
      console.log("商家WebSocket 连接已关闭");
      isConnected.value = false;
    };
  } catch (err) {
    console.error("商家WebSocket 初始化失败:", err);
    ElMessage.error("无法建立客服连接");
    isConnected.value = false;
  }
};

const sendMessage = () => {
  if (!messageInput.value.trim()) return;
  if (!isConnected.value || socket.value?.readyState !== WebSocket.OPEN) {
    ElMessage.warning("客服连接未就绪，请稍后重试");
    return;
  }

  const msgData = {
    senderId: props.userId,
    content: messageInput.value,
    messageType: "user",
    timestamp: new Date().toISOString(),
  };

  socket.value.send(JSON.stringify(msgData));

  internalMessages.value.push({
    type: "user",
    content: messageInput.value,
    timestamp: new Date().toISOString(),
  });

  messageInput.value = "";
  scrollToBottom();
};

const isUserMessage = (msg) => {
  return (
    msg.type === "user" || (msg.senderId && msg.senderId.toString() === props.userId.toString())
  );
};

const scrollToBottom = () => {
  nextTick(() => {
    const container = document.querySelector(".overflow-y-auto");
    if (container) container.scrollTop = container.scrollHeight;
  });
};

const closeWebSocket = () => {
  if (socket.value) {
    socket.value.close();
    socket.value = null;
  }
  isConnected.value = false;
};

const handleClose = () => {
  visible.value = false;
  closeWebSocket();
};

const formatTime = (timestamp) => {
  if (!timestamp) return "";
  try {
    return new Date(timestamp).toLocaleTimeString();
  } catch {
    return timestamp;
  }
};

// 同步外部 v-model
watch(
  () => props.modelValue,
  (newVal) => {
    visible.value = newVal;
    if (newVal) {
      connectWebSocket();
    } else {
      closeWebSocket();
    }
  },
  { immediate: true },
);

watch(visible, (newVal) => {
  emit("update:modelValue", newVal);
  if (!newVal) {
    emit("close");
  }
});
</script>

<style scoped>
.el-dialog {
  background-color: #f9fafb;
}

.el-dialog__title {
  color: #1e40af !important;
}
</style>
