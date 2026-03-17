<!-- src/views/ServicePanel.vue -->
<template>
  <Header />
  <div class="min-h-screen bg-gray-50" style="padding-top: 60px">
    <header class="border-b border-green-200 px-8 py-4 bg-white shadow-sm">
      <div class="max-w-7xl mx-auto">
        <div class="flex items-center justify-between">
          <h1 class="text-2xl font-bold text-green-800">客服工作台</h1>
          <div class="flex items-center gap-4">
            <div class="flex items-center gap-2">
              <div class="w-3 h-3 bg-green-500 rounded-full"></div>
              <span class="text-sm text-green-700 font-medium">在线</span>
            </div>
            <el-button @click="disconnect" type="danger" size="small">断开连接</el-button>
          </div>
        </div>
      </div>
    </header>

    <main class="max-w-7xl mx-auto px-8 py-6">
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- 用户列表 -->
        <div class="lg:col-span-1">
          <div class="bg-white rounded-lg p-4 shadow-sm border border-green-100">
            <h2 class="text-lg font-semibold mb-4 text-gray-800">
              在线用户 ({{ activeUsers.length }})
            </h2>
            <div class="space-y-2 max-h-96 overflow-y-auto">
              <div
                v-for="user in activeUsers"
                :key="user.userId"
                @click="selectUser(user)"
                :class="[
                  'p-3 rounded-lg cursor-pointer transition-all duration-200 relative',
                  selectedUser?.userId === user.userId
                    ? 'bg-green-50 border-2 border-green-300'
                    : 'bg-gray-50 hover:bg-green-50 border border-gray-200 hover:border-green-200',
                ]"
              >
                <!-- 右上角叉号（手动移除） -->
                <button
                  @click.stop="removeUserManually(user.userId)"
                  class="absolute top-1 right-1 w-5 h-5 flex items-center justify-center text-gray-400 hover:text-red-500 rounded-full hover:bg-red-50"
                  title="移除此会话"
                >
                  <i class="fas fa-times text-xs"></i>
                </button>

                <div class="flex items-center justify-between">
                  <div>
                    <div class="font-medium text-gray-900">用户 {{ user.userId }}</div>
                    <div class="text-sm text-gray-600">{{ user.messageCount }} 条消息</div>
                  </div>
                  <div class="flex items-center gap-2">
                    <div
                      :class="[
                        'w-2 h-2 rounded-full',
                        user.isConnected ? 'bg-green-500' : 'bg-gray-400',
                      ]"
                    ></div>
                    <span class="text-xs text-gray-500">{{ user.lastActive }}</span>
                  </div>
                </div>
                <!-- 断开状态提示 -->
                <div v-if="!user.isConnected" class="mt-1 text-xs text-red-500">对方已断开连接</div>
              </div>

              <!-- 空状态 -->
              <div v-if="activeUsers.length === 0" class="text-center py-8 text-gray-500">
                <i class="fas fa-users text-2xl mb-2 text-gray-400"></i>
                <p>暂无在线用户</p>
              </div>
            </div>
          </div>
        </div>

        <!-- 聊天区域 -->
        <div class="lg:col-span-2">
          <div
            class="bg-white rounded-lg h-[600px] flex flex-col shadow-sm border border-green-100"
          >
            <!-- 聊天头部 -->
            <div class="p-4 border-b border-green-100 bg-green-50">
              <div v-if="selectedUser" class="flex items-center justify-between">
                <div>
                  <h3 class="font-semibold text-gray-900">
                    与用户 {{ selectedUser.userId }} 的对话
                  </h3>
                  <p class="text-sm text-gray-600">开始时间: {{ selectedUser.startTime }}</p>
                  <p v-if="!selectedUser.isConnected" class="text-xs text-red-500 mt-1">
                    ⚠️ 对方已断开连接，无法发送新消息
                  </p>
                </div>
                <div class="flex items-center gap-2">
                  <el-button @click="endChat" type="danger" size="small">结束对话</el-button>
                </div>
              </div>
              <div v-else class="text-center text-gray-500">
                <i class="fas fa-comments text-xl mb-2"></i>
                <p>请选择一个用户开始对话</p>
              </div>
            </div>

            <!-- 消息列表 -->
            <div class="flex-1 p-4 overflow-y-auto bg-gray-50" ref="messageContainer">
              <div v-if="selectedUser" class="space-y-4">
                <div
                  v-for="(message, index) in selectedUser.messages"
                  :key="index"
                  :class="[
                    'flex',
                    message.senderId === serviceId ? 'justify-end' : 'justify-start',
                  ]"
                >
                  <div
                    :class="[
                      'max-w-[70%] rounded-xl p-3 shadow-sm',
                      message.senderId === serviceId
                        ? 'bg-green-600 text-white'
                        : message.messageType === 'system'
                          ? 'bg-yellow-100 text-yellow-800 border border-yellow-200'
                          : 'bg-white text-gray-800 border border-gray-200',
                    ]"
                  >
                    <div
                      :class="[
                        'text-xs font-medium mb-1',
                        message.senderId === serviceId ? 'text-green-100' : 'text-gray-600',
                      ]"
                    >
                      {{ message.senderId === serviceId ? "客服" : `用户 ${message.senderId}` }}
                    </div>
                    <div class="text-sm">{{ message.content }}</div>
                    <div
                      :class="[
                        'text-xs mt-1',
                        message.senderId === serviceId ? 'text-green-100' : 'text-gray-500',
                      ]"
                    >
                      {{ formatTime(message.timestamp) }}
                    </div>
                  </div>
                </div>
              </div>
              <div v-else class="text-center text-gray-500 mt-8">
                <i class="fas fa-comment-dots text-3xl mb-4 text-gray-400"></i>
                <p>选择用户开始对话</p>
              </div>
            </div>

            <!-- 输入区域 -->
            <div class="p-4 border-t border-green-100 bg-white">
              <div v-if="selectedUser" class="flex gap-4">
                <el-input
                  v-model="messageInput"
                  placeholder="输入回复消息..."
                  class="flex-1"
                  @keyup.enter="sendMessage"
                  :disabled="!selectedUser.isConnected"
                />
                <el-button
                  type="success"
                  @click="sendMessage"
                  :disabled="!messageInput.trim() || !selectedUser.isConnected"
                  class="bg-green-600 hover:bg-green-700 border-green-600"
                >
                  发送
                </el-button>
              </div>
              <div v-else class="text-center text-gray-500">
                <i class="fas fa-user-clock text-xl mb-2"></i>
                <p>请先选择用户</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 快捷回复 -->
      <div class="mt-6 bg-white rounded-lg p-4 shadow-sm border border-green-100">
        <h3 class="text-lg font-semibold mb-4 text-gray-800">快捷回复</h3>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
          <el-button
            v-for="reply in quickReplies"
            :key="reply.text"
            @click="sendQuickReply(reply.text)"
            :disabled="!selectedUser || !selectedUser.isConnected"
            size="small"
            class="bg-green-50 hover:bg-green-100 text-green-700 border-green-200"
          >
            {{ reply.text }}
          </el-button>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import Header from "@/components/Common/Header.vue";

const serviceId = ref("service001");
const socket = ref(null);
const activeUsers = ref([]);
const selectedUser = ref(null);
const messageInput = ref("");
const messageContainer = ref(null);

const quickReplies = ref([
  { text: "您好，请问有什么可以帮助您的？" },
  { text: "请稍等，我为您查询一下。" },
  { text: "感谢您的耐心等待。" },
  { text: "还有其他问题吗？" },
  { text: "如果还有其他问题，随时联系我。" },
  { text: "祝您购物愉快！" },
  { text: "这个问题我需要进一步了解。" },
  { text: "我会尽快为您处理。" },
]);

const connectWebSocket = () => {
  try {
    const url = `ws://localhost:8081/websocket/${serviceId.value}/service`;
    socket.value = new WebSocket(url);

    socket.value.onopen = () => {
      console.log("客服WebSocket连接成功");
      ElMessage.success("客服系统连接成功");
    };

    socket.value.onmessage = (event) => {
      try {
        const messageData = JSON.parse(event.data);
        handleIncomingMessage(messageData);
      } catch (err) {
        console.error("消息解析失败:", err);
      }
    };

    socket.value.onerror = (err) => {
      console.error("WebSocket连接错误:", err);
      ElMessage.error("连接失败");
    };

    socket.value.onclose = () => {
      console.log("WebSocket连接关闭");
      ElMessage.warning("连接已断开");
    };
  } catch (err) {
    ElMessage.error("初始化失败");
  }
};

// 添加新用户（或更新已存在用户的连接状态）
const addOrUpdateUser = (userId, isConnected = true) => {
  const existingUser = activeUsers.value.find((u) => u.userId === userId);
  if (existingUser) {
    existingUser.isConnected = isConnected;
    existingUser.lastActive = new Date().toLocaleTimeString();
  } else {
    activeUsers.value.push({
      userId,
      messages: [],
      messageCount: 0,
      lastActive: new Date().toLocaleTimeString(),
      startTime: new Date().toLocaleTimeString(),
      isConnected: true, // 初始为连接状态
    });
  }
};

// 手动移除用户（点击 ✕）
const removeUserManually = (userId) => {
  const index = activeUsers.value.findIndex((u) => u.userId === userId);
  if (index !== -1) {
    activeUsers.value.splice(index, 1);
    if (selectedUser.value?.userId === userId) {
      selectedUser.value = null;
    }
    ElMessage.info(`已移除用户 ${userId} 的会话`);
  }
};

// 处理接收到的消息
const handleIncomingMessage = (messageData) => {
  console.log("收到消息:", messageData);

  if (messageData.messageType === "system") {
    if (messageData.content.includes("新用户连接")) {
      addOrUpdateUser(messageData.senderId, true);
      ElMessage.info(`新用户 ${messageData.senderId} 已连接`);
    } else if (messageData.content.includes("用户已断开连接")) {
      // 标记为断开，但不移除
      addOrUpdateUser(messageData.senderId, false);
      ElMessage.warning(`用户 ${messageData.senderId} 已断开连接`);
    }
  } else if (messageData.messageType === "user") {
    addOrUpdateUser(messageData.senderId, true);
    const user = activeUsers.value.find((u) => u.userId === messageData.senderId);
    if (user) {
      user.messages.push(messageData);
      user.messageCount++;
      user.lastActive = new Date().toLocaleTimeString();

      if (!selectedUser.value) {
        selectUser(user);
      } else if (selectedUser.value.userId === messageData.senderId) {
        nextTick(() => scrollToBottom());
      }
    }
  }
};

const selectUser = (user) => {
  selectedUser.value = user;
  messageInput.value = "";
  nextTick(() => scrollToBottom());
};

const sendMessage = () => {
  if (!messageInput.value.trim() || !selectedUser.value || !selectedUser.value.isConnected) return;

  const messageData = {
    senderId: serviceId.value,
    targetUserId: selectedUser.value.userId,
    content: messageInput.value,
    messageType: "service",
    timestamp: new Date().toISOString(),
  };

  if (socket.value?.readyState === WebSocket.OPEN) {
    socket.value.send(JSON.stringify(messageData));
    addOrUpdateUser(selectedUser.value.userId, true); // 发送时视为活跃
    selectedUser.value.messages.push(messageData);
    selectedUser.value.messageCount++;
    messageInput.value = "";
    nextTick(() => scrollToBottom());
  } else {
    ElMessage.error("连接已断开，请重新连接");
  }
};

const sendQuickReply = (text) => {
  if (!selectedUser.value) {
    ElMessage.warning("请先选择用户");
    return;
  }
  messageInput.value = text;
  sendMessage();
};

const endChat = async () => {
  try {
    await ElMessageBox.confirm("确定要结束与当前用户的对话吗？", "确认", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning",
    });

    if (selectedUser.value) {
      removeUserManually(selectedUser.value.userId);
    }
  } catch {}
};

const disconnect = () => {
  if (socket.value) socket.value.close();
  ElMessage.info("已断开连接");
};

const scrollToBottom = () => {
  if (messageContainer.value) {
    messageContainer.value.scrollTop = messageContainer.value.scrollHeight;
  }
};

const formatTime = (timestamp) => {
  if (!timestamp) return "";
  try {
    return new Date(timestamp).toLocaleTimeString();
  } catch {
    return timestamp;
  }
};

onMounted(() => connectWebSocket());
onBeforeUnmount(() => {
  if (socket.value) socket.value.close();
});
</script>

<style scoped>
/* ... 原有样式保持不变 ... */
.overflow-y-auto::-webkit-scrollbar {
  width: 6px;
}
.overflow-y-auto::-webkit-scrollbar-track {
  background: #f9fafb;
  border-radius: 3px;
}
.overflow-y-auto::-webkit-scrollbar-thumb {
  background: #d1fae5;
  border-radius: 3px;
}
.overflow-y-auto::-webkit-scrollbar-thumb:hover {
  background: #a7f3d0;
}
.el-button--success {
  background-color: #059669;
  border-color: #059669;
}
.el-button--success:hover {
  background-color: #047857;
  border-color: #047857;
}
.shadow-sm {
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}
.rounded-lg {
  border-radius: 0.5rem;
}
.rounded-xl {
  border-radius: 0.75rem;
}
</style>
