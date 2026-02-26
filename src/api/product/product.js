import request from "@/utils/request";

export const listProduct = (params) => {
  return request({
    url: "/product/product/list",
    method: "get",
    params, // 直接传入 { current, size, title, categoryId, productStatus }
  });
};
