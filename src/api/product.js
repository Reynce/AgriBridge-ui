import request from "@/utils/request";

/**
 * 获取商品列表
 */
export function getProductOverviewList(params) {
  return request({
    url: "/products/list",
    method: "get",
    params,
  });
}
/**
 * 获取商品详情
 */
export function getProductDetail(id) {
  return request({
    url: `/products/${id}`,
    method: "get",
  });
}

/**
 * 根据卖家ID获取商品列表
 */
export function getProductsBySeller(sellerId) {
  return request({
    url: `/products/seller/${sellerId}`,
    method: "get",
  });
}

/**
 * 根据分类ID获取商品列表
 */
export function getProductsByCategory(categoryId) {
  return request({
    url: `/products/category/${categoryId}`,
    method: "get",
  });
}

/**
 * 根据用户id获取此商家的商品列表
 */
export function getProductListByUserId() {
  return request({
    url: `/products/merchant`,
    method: "get",
  });
}

export function getShopProductsByMerchantId(merchantId) {
  return request({
    url: `/products/shop/${merchantId}`,
    method: "get",
  });
}

/**
 * 创建商品
 */
export function createProduct(productDTO) {
  return request({
    url: "/products",
    method: "post",
    data: productDTO,
  });
}

/**
 * 更新商品
 */
export function updateProduct(productDTO) {
  return request({
    url: "/products",
    method: "put",
    data: productDTO,
  });
}

/**
 * 删除商品
 */
export function deleteProduct(id) {
  return request({
    url: `/products/${id}`,
    method: "delete",
  });
}

/**
 * 获取商品相关信息
 */
export function getProductRelativeInfo(productId) {
  return request({
    url: `/products/relativeInfo`,
    method: "get",
    params: {
      productId: productId,
    },
  });
}
