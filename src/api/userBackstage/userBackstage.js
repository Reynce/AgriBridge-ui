import request from "@/utils/request";

// 查询用户信息列表
export function listUserBackstage(query) {
  return request({
    url: "/userBackstage/userBackstage/list",
    method: "get",
    params: query,
  });
}

// 查询用户信息详细
export function getUserBackstage(id) {
  return request({
    url: "/userBackstage/userBackstage/" + id,
    method: "get",
  });
}

// 新增用户信息
export function addUserBackstage(data) {
  return request({
    url: "/userBackstage/userBackstage",
    method: "post",
    data: data,
  });
}

// 修改用户信息
export function updateUserBackstage(data) {
  return request({
    url: "/userBackstage/userBackstage",
    method: "put",
    data: data,
  });
}

// 删除用户信息
export function delUserBackstage(ids) {
  return request({
    url: `/userBackstage/userBackstage/${ids.join(",")}`,
    method: "delete",
  });
}

// 禁用用户（批量）
export function forbidUserBackstage(ids) {
  return request({
    url: `/userBackstage/userBackstage/forbid/${ids.join(",")}`,
    method: "put",
  });
}

// 重置用户密码（批量）
export function resetPwdUserBackstage(ids) {
  return request({
    url: `/userBackstage/userBackstage/resetPwd/${ids.join(",")}`,
    method: "put",
  });
}
