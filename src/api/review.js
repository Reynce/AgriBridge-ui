import request from "@/utils/request";

export function getCommentsByProductId(productId, offset, size) {
  return request({
    url: "/review/productReview",
    method: "get",
    params: {
      productId: productId,
      offset: offset,
      size: size,
    },
  });
}

export function getReviewSummary(productId) {
  return request({
    url: "/review/reviewSummary",
    method: "get",
    params: {
      productId: productId,
    },
  });
}

export function addProductReview(data) {
  return request({
    url: "/review",
    method: "post",
    data: data,
  });
}

export function getMerchantReviews(params) {
  return request({
    url: "/review/merchant",
    method: "get",
    params: params,
  });
}

export function getMerchantReviewSummary() {
  return request({
    url: "/review/merchant/summary",
    method: "get",
  });
}

/**
 * 管理员获取全平台评价
 */
export function getAdminReviews(params) {
  return request({
    url: "/review/admin/list",
    method: "get",
    params: params,
  });
}

/**
 * 管理员删除评价
 */
export function deleteReviewByAdmin(id) {
  return request({
    url: `/review/admin/${id}`,
    method: "delete",
  });
}
