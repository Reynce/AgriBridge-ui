import request from "@/utils/request";

/**
 * 发起支付请求
 * @param {Number} orderId - 订单号
 */
export function payOrder(orderId) {
  return request({
    url: "/pay/order",
    method: "get",
    params: {
      orderId,
    },
  });
}

/**
 * 获取支付成功页面（GET）- 同步跳转
 */
export function getPaySuccessPage() {
  return request({
    url: "/pay/success",
    method: "get",
  });
}
