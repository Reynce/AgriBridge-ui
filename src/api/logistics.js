// src/api/logistics.js
import request from "@/utils/request";

/**
 * 获取当前商家相关的订单项物流列表
 * @returns {Promise} 订单物流列表数据
 */
export function getOrderDetailLogistics() {
  return request({
    url: "/logistics/list",
    method: "get",
  });
}

/**
 * 发货指定订单项
 * @param {Object} data - 发货请求参数，包含 orderDetailId 和物流信息
 * @returns {Promise} 发货结果
 */
export function shipOrderItem(data) {
  return request({
    url: "/logistics/ship",
    method: "post",
    data,
  });
}

/**
 * 获取订单项的物流路径信息（用于高德地图展示）
 * @param {number} orderDetailId - 订单项ID
 * @returns {Promise} 物流路径数据
 */
export function getLogisticsInfo(orderDetailId) {
  return request({
    url: `/logistics/display/${orderDetailId}`,
    method: "get",
  });
}
