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
      <div ref="messageContainer" class="flex-1 bg-gray-100 rounded p-4 overflow-y-auto mb-4">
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
            <div v-if="msg.messageType === 'product_card'" class="bg-white rounded-lg overflow-hidden border border-gray-200">
              <div class="flex gap-3 p-3">
                <img
                  v-if="msg.productCard?.imageUrl"
                  :src="msg.productCard.imageUrl"
                  :alt="msg.productCard.title || '商品'"
                  class="w-16 h-16 rounded object-cover border border-gray-100"
                />
                <div v-else class="w-16 h-16 rounded bg-gray-100 border border-gray-100" />
                <div class="min-w-0 flex-1">
                  <div class="text-sm font-semibold text-gray-900 truncate">
                    {{ msg.productCard?.title || "商品信息" }}
                  </div>
                  <div v-if="msg.productCard?.specification" class="text-xs text-gray-500 mt-1 truncate">
                    {{ msg.productCard.specification }}
                  </div>
                  <div v-if="msg.productCard?.price != null" class="text-sm font-bold text-green-600 mt-2">
                    ¥{{ msg.productCard.price }}
                  </div>
                  <div v-else-if="msg.productCard?.minPrice != null" class="text-sm font-bold text-green-600 mt-2">
                    ¥{{ msg.productCard.minPrice }}
                  </div>
                  <div v-if="msg.productCard?.productId != null" class="text-xs text-gray-400 mt-1">
                    商品ID：{{ msg.productCard.productId }}
                  </div>
                </div>
              </div>
            </div>
            <div v-else>
              {{ msg.content }}
            </div>
            <div v-if="msg.timestamp" class="text-xs mt-1 text-gray-500">
              {{ formatTime(msg.timestamp) }}
            </div>
          </div>
        </div>
      </div>
      <div class="flex gap-4">
        <el-button
          v-if="productCard"
          type="success"
          class="!rounded-button whitespace-nowrap"
          @click="sendProductCard"
          :disabled="!isConnected"
        >
          发送商品卡片
        </el-button>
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
  productCard: {
    type: Object,
    default: null,
  },
});

const emit = defineEmits(["update:modelValue", "close"]);

// 内部状态
const visible = ref(false);
const messageInput = ref("");
const internalMessages = ref([]);
const socket = ref(null);
const isConnected = ref(false);
const messageContainer = ref(null);

const tryParseProductCard = (content, explicitCard) => {
  if (explicitCard && typeof explicitCard === "object") return explicitCard;
  if (typeof content !== "string") return null;
  const trimmed = content.trim();
  if (!trimmed.startsWith("{") || !trimmed.endsWith("}")) return null;
  try {
    const parsed = JSON.parse(trimmed);
    if (parsed?.type === "product_card") {
      const { type, ...rest } = parsed;
      return rest;
    }
    if (parsed?.productId != null && (parsed?.title || parsed?.imageUrl || parsed?.price != null)) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
};

const normalizeMessage = (raw) => {
  const productCard = tryParseProductCard(raw?.content, raw?.productCard);
  return {
    senderId: raw?.senderId,
    content: raw?.content,
    messageType: productCard ? "product_card" : raw?.messageType,
    timestamp: raw?.timestamp,
    productCard,
  };
};

const connectWebSocket = () => {
  internalMessages.value = [
    {
      senderId: "system",
      content: `您好！我是${props.merchantName}的客服，很高兴为您服务。请问有什么可以帮您？`,
      messageType: "system",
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
        senderId: "system",
        content: "连接成功，正在为您分配客服...",
        messageType: "system",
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

        if (data.messageType === "system" && data.content === "history_messages") {
          const history = data.history || [];
          history.forEach((msg) => {
            const base = {
              senderId: msg.senderId,
              content: msg.content,
              messageType: msg.senderId.toString() === props.userId.toString() ? "user" : "merchant",
              timestamp: msg.createTime,
            };
            internalMessages.value.push(normalizeMessage(base));
          });
          internalMessages.value.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
        } else {
          internalMessages.value.push(
            normalizeMessage({
              senderId: data.senderId,
              content: data.content,
              messageType: data.messageType,
              timestamp: data.timestamp || new Date().toISOString(),
              productCard: data.productCard,
            }),
          );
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
        senderId: "system",
        content: "连接失败，请检查网络",
        messageType: "system",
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
    senderId: props.userId,
    content: messageInput.value,
    messageType: "user",
    timestamp: new Date().toISOString(),
  });

  messageInput.value = "";
  scrollToBottom();
};

const sendProductCard = () => {
  if (!props.productCard) return;
  if (!isConnected.value || socket.value?.readyState !== WebSocket.OPEN) {
    ElMessage.warning("客服连接未就绪，请稍后重试");
    return;
  }

  const envelope = { type: "product_card", ...props.productCard };
  const msgData = {
    senderId: props.userId,
    content: JSON.stringify(envelope),
    messageType: "product_card",
    productCard: props.productCard,
    timestamp: new Date().toISOString(),
  };

  socket.value.send(JSON.stringify(msgData));
  internalMessages.value.push(
    normalizeMessage({
      senderId: props.userId,
      content: msgData.content,
      messageType: "product_card",
      timestamp: msgData.timestamp,
      productCard: props.productCard,
    }),
  );
  scrollToBottom();
};

const isUserMessage = (msg) => {
  return msg?.senderId != null && msg.senderId.toString() === props.userId.toString();
};

const scrollToBottom = () => {
  nextTick(() => {
    const container = messageContainer.value;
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
