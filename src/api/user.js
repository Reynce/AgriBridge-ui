import request from "@/utils/request";

export function getUserInfo() {
  return request({
    url: "/user/userInfo",
    method: "get",
  });
}

export function resetPwd() {
  return request({
    url: "/user/resetPwd",
    method: "put",
  });
}

export function updateUser(data) {
  return request({
    url: "/user",
    method: "put",
    data: data,
  });
}
