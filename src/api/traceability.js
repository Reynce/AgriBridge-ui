// src/api/traceability.js
import request from "@/utils/request";

/**
 * 根据主键 ID 查询溯源信息
 * @param {number} id - 溯源记录ID
 * @returns {Promise} 溯源信息
 */
export function getTraceabilityById(id) {
  return request({
    url: `/traceability/${id}`,
    method: "get",
  });
}

/**
 * 根据商品 ID 查询溯源信息
 * @param {number} productId - 商品ID
 * @returns {Promise} 溯源信息
 */
export function getTraceabilityByProductId(productId) {
  return request({
    url: `/traceability/product/${productId}`,
    method: "get",
  });
}

/**
 * 新增溯源信息
 * @param {Object} traceability - 溯源信息对象，需包含 productId 等字段
 * @returns {Promise} 添加结果
 */
export function addTraceability(traceability) {
  return request({
    url: "/traceability",
    method: "post",
    data: traceability,
  });
}

/**
 * 更新溯源信息
 * @param {Object} traceability - 溯源信息对象，必须包含 id
 * @returns {Promise} 更新结果
 */
export function updateTraceability(traceability) {
  return request({
    url: "/traceability",
    method: "put",
    data: traceability,
  });
}

/**
 * 根据主键 ID 删除溯源信息（需管理员权限）
 * @param {number} id - 溯源记录ID
 * @returns {Promise} 删除结果
 */
export function deleteTraceabilityById(id) {
  return request({
    url: `/traceability/${id}`,
    method: "delete",
  });
}

/**
 * 根据商品 ID 删除溯源信息（需管理员权限）
 * @param {number} productId - 商品ID
 * @returns {Promise} 删除结果
 */
export function deleteTraceabilityByProductId(productId) {
  return request({
    url: `/traceability/product/${productId}`,
    method: "delete",
  });
}
