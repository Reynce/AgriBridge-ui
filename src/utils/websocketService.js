import { ref } from "vue";

const socket = ref(null);
const error = ref("");
const lastMessage = ref("");

export const connectWebSocket = (userId, userType = 'user', onMessageCallback) => {
    try {
        const url = `ws://localhost:8081/websocket/${userId}/${userType}`;
        socket.value = new WebSocket(url);

        socket.value.onopen = () => {
            console.log("WebSocket 连接成功");
        };

        socket.value.onmessage = (event) => {
            try {
                console.log("收到服务端消息:", event.data);
                lastMessage.value = event.data;
                onMessageCallback(event.data);
            } catch (err) {
                error.value = `消息解析失败: ${err.message}`;
            }
        };

        socket.value.onerror = (err) => {
            error.value = `连接错误: ${err.message}`;
        };

        socket.value.onclose = () => {
            console.log("连接已关闭");
        };
    } catch (err) {
        error.value = `初始化失败: ${err.message}`;
    }
};

export const sendMessage = (message) => {
    if (socket.value?.readyState === WebSocket.OPEN) {
        // 如果message是对象，转换为JSON字符串
        const messageToSend = typeof message === 'object' ? JSON.stringify(message) : message;
        socket.value.send(messageToSend);
    } else {
        error.value = "请先建立 WebSocket 连接";
    }
};

export const closeWebSocket = () => {
    if (socket.value) {
        socket.value.close();
    }
};