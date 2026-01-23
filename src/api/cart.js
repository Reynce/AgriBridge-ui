import request from "@/utils/request";

// 获取当前用户的购物车列表
export function getCartList() {
  return request({
    url: "/cart/list",
    method: "get",
  });
}

// 添加商品到购物车
export function addToCart(skuId, quantity) {
  return request({
    url: "/cart/add",
    method: "post",
    params: {
      skuId,
      quantity,
    },
  });
}

// 更新购物车中商品的数量
export function updateCart(skuId, quantity) {
  return request({
    url: "/cart/update",
    method: "put",
    params: {
      skuId,
      quantity,
    },
  });
}

// 从购物车移除商品
export function removeBySkuId(skuId) {
  return request({
    url: "/cart/removeBySkuId",
    method: "delete",
    params: {
      skuId,
    },
  });
}

// 根据购物车项id从购物车移除商品
export function removeByCartId(cartId) {
  return request({
    url: "/cart/removeByCartId",
    method: "delete",
    params: {
      cartId,
    },
  });
}

// 批量从购物车移除商品
export function batchRemoveFromCart(skuIds) {
  return request({
    url: "/cart/batch-remove",
    method: "delete",
    data: skuIds,
  });
}

// 清空购物车
export function clearCart() {
  return request({
    url: "/cart/clear",
    method: "delete",
  });
}

// 根据购物车项ID创建订单
export function createOrderFromCart(cart2OrderDTO) {
  return request({
    url: "/cart/create-order",
    method: "post",
    data: cart2OrderDTO,
  });
}
