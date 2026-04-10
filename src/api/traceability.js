// src/api/traceability.js
import request from "@/utils/request";

/**
 * 获取指定商品的完整溯源链路
 * @param {number} productId - 商品ID
 * @returns {Promise} 溯源节点列表
 */
export function getTraceChain(productId) {
  return request({
    url: `/traceability/product/${productId}`,
    method: "get",
  });
}

/**
 * 批量保存/更新溯源节点
 * @param {Array} nodes - 溯源节点列表
 * @returns {Promise} 保存结果
 */
export function saveTraceNodes(nodes) {
  return request({
    url: "/traceability/batch-save",
    method: "post",
    data: nodes,
  });
}

/**
 * 删除单个溯源节点
 * @param {number} nodeId - 节点ID
 * @returns {Promise} 删除结果
 */
export function deleteTraceNode(nodeId) {
  return request({
    url: `/traceability/node/${nodeId}`,
    method: "delete",
  });
}

/**
 * 根据商品 ID 删除所有溯源节点（需管理员权限）
 * @param {number} productId - 商品ID
 * @returns {Promise} 删除结果
 */
export function deleteTraceChainByProductId(productId) {
  return request({
    url: `/traceability/product/${productId}`,
    method: "delete",
  });
}
