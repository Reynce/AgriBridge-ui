import request from "@/utils/request";

export function getRecommendations(num = 10) {
  return request({
    url: "/recommendation/home",
    method: "get",
    params: {
      num: num,
    },
  });
}
