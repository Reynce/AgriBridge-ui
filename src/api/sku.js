import request from "@/utils/request";

export function getSkuListByProductId(productId) {
  return request({
    url: "/sku/listByProductId",
    method: "get",
    params: {
      productId: productId,
    },
  });
}
