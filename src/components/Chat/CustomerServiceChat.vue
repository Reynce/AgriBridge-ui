<template>
  <el-dialog
    @close="handleClose"
    v-model="visible"
    title="在线客服"
    width="800px"
    :close-on-click-modal="false"
  >
    <div class="h-[500px] flex flex-col">
      <div class="flex-1 bg-gray-100 rounded p-4 overflow-y-auto mb-4">
        <div
          v-for="(msg, index) in internalMessages"
          :key="index"
          :class="['mb-4 flex', msg.type === 'user' ? 'justify-end' : 'justify-start']"
        >
          <div
            :class="[
              'max-w-[70%] rounded-lg p-3',
              msg.type === 'user' ? 'bg-blue-500 text-white' : 'bg-white text-gray-800',
            ]"
          >
            {{ msg.content }}
          </div>
        </div>
      </div>
      <div class="flex gap-4">
        <el-input
          v-model="messageInput"
          placeholder="请输入消息..."
          class="flex-1"
          @keyup.enter="sendMessage"
        />
        <el-button type="primary" class="!rounded-button whitespace-nowrap" @click="sendMessage"
          >发送</el-button
        >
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
});

const emit = defineEmits(["update:modelValue", "close"]);

// 内部状态
const visible = ref(false);
const messageInput = ref("");
const internalMessages = ref([]);
const socket = ref(null);

const connectWebSocket = () => {
  internalMessages.value = [
    {
      type: "system",
      content: "您好！我是客服小助手，很高兴为您服务。请问有什么可以帮您？",
    },
  ];

  try {
    const url = `ws://localhost:8081/websocket/${props.userId}/user`;
    console.log("尝试连接 WebSocket:", url);
    socket.value = new WebSocket(url);

    socket.value.onopen = () => {
      console.log("WebSocket 连接成功");
      internalMessages.value.push({
        type: "system",
        content: "连接成功，正在为您分配客服...",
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
              type: msg.senderId == props.userId ? "user" : "service",
              content: msg.content,
              timestamp: msg.createTime,
            });
          });
          internalMessages.value.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
        } else if (data.messageType === "service") {
          newMsg = { type: "service", content: data.content };
          internalMessages.value.push(newMsg);
        } else if (data.messageType === "system") {
          newMsg = { type: "system", content: data.content };
          internalMessages.value.push(newMsg);
        }

        scrollToBottom();
      } catch (err) {
        console.error("消息解析失败:", err);
        ElMessage.error("收到无效消息");
      }
    };

    socket.value.onerror = (err) => {
      console.error("WebSocket 错误:", err);
      internalMessages.value.push({
        type: "system",
        content: "连接失败，请检查网络",
      });
    };

    socket.value.onclose = () => {
      console.log("WebSocket 连接已关闭");
    };
  } catch (err) {
    console.error("WebSocket 初始化失败:", err);
    ElMessage.error("无法建立客服连接");
  }
};

const sendMessage = () => {
  if (!messageInput.value.trim()) return;
  if (socket.value?.readyState !== WebSocket.OPEN) {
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
  });

  messageInput.value = "";
  scrollToBottom();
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
};

const handleClose = () => {
  visible.value = false;
  closeWebSocket();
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
  background-color: #1f2937;
  color: #e5e7eb;
}

.el-dialog__title {
  color: #e5e7eb !important;
}
</style>
