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
