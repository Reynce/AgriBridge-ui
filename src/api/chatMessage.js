// src/api/chatMessage.js
import request from "@/utils/request";

/**
 * 获取聊天历史记录
 * @param {string} targetType - 目标类型 ("merchant" | "admin")
 * @param {string} targetId - 目标ID（商家ID或管理员ID）
 * @returns {Promise} 聊天历史消息列表
 */
export function getChatHistory(targetType, targetId) {
  return request({
    url: `/chat/history/${targetType}/${targetId}`,
    method: "get",
  });
}

/**
 * 获取未读消息列表
 * @returns {Promise} 未读消息列表
 */
export function getUnreadMessages() {
  return request({
    url: "/chat/unread",
    method: "get",
  });
}

/**
 * 标记消息为已读
 * @param {string} targetType - 目标类型 ("merchant" | "admin")
 * @param {string} targetId - 目标ID
 * @returns {Promise} 操作结果
 */
export function markMessagesAsRead(targetType, targetId) {
  return request({
    url: `/chat/mark-read/${targetType}/${targetId}`,
    method: "post",
  });
}

/**
 * 获取当前用户的所有聊天联系人（商家和管理员）
 * @returns {Promise} 联系人列表 [{ id, name, type }, ...]
 */
export function getChatContacts() {
  return request({
    url: "/chat/contacts",
    method: "get",
  });
}
