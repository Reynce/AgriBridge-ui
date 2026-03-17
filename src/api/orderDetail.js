import request from "@/utils/request";

export function confirmReceive(orderDetailId) {
  return request({
    url: `/orderDetail/confirmReceive/${orderDetailId}`,
    method: "put",
  });
}
