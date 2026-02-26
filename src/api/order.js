import request from "@/utils/request";

/**
 * 创建订单
 * @param {Object} OrderCreateDTO - 订单创建数据
 * @returns {Promise} 创建结果
 */
export function createOrder(orderItems, addressId) {
  return request({
    url: "/order/create",
    method: "post",
    data: {
      orderItems: orderItems,
      addressId: addressId,
    },
  });
}

/**
 * 获取用户订单列表
 * @returns {Promise} 订单列表数据
 */
export function getUserOrders(query) {
  return request({
    url: "/order/list",
    method: "get",
    params: query,
  });
}

/**
 * 获取订单详情
 * @param {number} orderId - 订单ID
 * @returns {Promise} 订单详情数据
 */
export function getOrderDetail(orderId) {
  return request({
    url: `/order/${orderId}`,
    method: "get",
  });
}

export function orderDetailAndAddress(orderId) {
  return request({
    url: "/order/orderDetailAndAddress",
    method: "get",
    params: {
      orderId: orderId,
    },
  });
}
