// src/utils/websocket.js

let socket = null;
let reconnectTimer = null;
let isManuallyClosed = false;

// 回调函数存储
const callbacks = {
  onMessage: null,
  onConnect: null,
  onError: null,
  onClose: null,
};

/**
 * 初始化 WebSocket 连接
 * @param {string} userId - 当前用户ID
 * @param {string} targetType - 目标类型 ("merchant" | "admin")
 * @param {string} targetId - 目标ID（商家ID或管理员ID）
 * @param {boolean} autoReconnect - 是否自动重连（默认 true）
 */
export const initWebSocket = (userId, targetType, targetId, autoReconnect = true) => {
  if (socket && socket.readyState === WebSocket.OPEN) {
    console.warn("WebSocket already connected");
    return;
  }

  isManuallyClosed = false;
  const wsUrl = `${import.meta.env.VITE_WS_BASE_URL || "ws://localhost:8081"}/websocket/chat/${userId}/${targetType}/${targetId}`;
  console.log("Connecting to WebSocket:", wsUrl);

  socket = new WebSocket(wsUrl);

  socket.onopen = () => {
    console.log("WebSocket connected");
    if (callbacks.onConnect) callbacks.onConnect();
    // 发送连接成功确认（可选）
    sendSystemMessage("connected");
  };

  socket.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      if (callbacks.onMessage) callbacks.onMessage(data);
    } catch (e) {
      console.error("WebSocket message parse error:", e);
    }
  };

  socket.onerror = (error) => {
    console.error("WebSocket error:", error);
    if (callbacks.onError) callbacks.onError(error);
  };

  socket.onclose = () => {
    console.log("WebSocket disconnected");
    if (callbacks.onClose) callbacks.onClose();

    if (!isManuallyClosed && autoReconnect) {
      console.log("Attempting to reconnect...");
      reconnectTimer = setTimeout(() => {
        initWebSocket(userId, targetType, targetId, autoReconnect);
      }, 3000);
    }
  };
};

/**
 * 发送普通聊天消息
 * @param {string} content - 消息内容
 */
export const sendMessage = (content) => {
  if (!socket || socket.readyState !== WebSocket.OPEN) {
    console.warn("WebSocket not connected, cannot send message");
    return;
  }
  const message = {
    senderId: "", // 由后端从路径参数获取，前端可不传
    content,
    messageType: "user",
  };
  socket.send(JSON.stringify(message));
};

/**
 * 发送系统消息（如请求历史、typing 状态）
 * @param {string} action - "get_history" | "typing" | "stop_typing"
 */
export const sendSystemMessage = (action) => {
  if (!socket || socket.readyState !== WebSocket.OPEN) return;
  const message = {
    messageType: "system",
    content: action,
  };
  socket.send(JSON.stringify(message));
};

/**
 * 请求聊天历史
 */
export const requestHistory = () => {
  sendSystemMessage("get_history");
};

/**
 * 广播“正在输入”状态
 */
export const sendTyping = () => {
  sendSystemMessage("typing");
};

/**
 * 停止输入状态
 */
export const sendStopTyping = () => {
  sendSystemMessage("stop_typing");
};

/**
 * 关闭 WebSocket 连接（手动关闭，不触发重连）
 */
export const closeWebSocket = () => {
  isManuallyClosed = true;
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
  if (socket) {
    socket.close();
    socket = null;
  }
};

/**
 * 注册回调
 * @param {Object} options - { onMessage, onConnect, onError, onClose }
 */
export const onWebSocketEvent = (options = {}) => {
  if (options.onMessage) callbacks.onMessage = options.onMessage;
  if (options.onConnect) callbacks.onConnect = options.onConnect;
  if (options.onError) callbacks.onError = options.onError;
  if (options.onClose) callbacks.onClose = options.onClose;
};
