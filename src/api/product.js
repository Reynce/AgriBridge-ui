import request from "@/utils/request";

/**
 * 获取商品列表
 */
export function getProductOverviewList() {
  return request({
    url: "/products/list",
    method: "get",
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
 * 获取商品卖家信息
 */
export function getProductSellerInfo(id) {
  return request({
    url: `/products/${id}/sellerInfo`,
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
 * 获取商品评价列表
 */
export function getProductReviews(productId, page = 1, size = 10) {
  return request({
    url: `/products/${productId}/reviews`,
    method: "get",
    params: {
      page,
      size,
    },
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
