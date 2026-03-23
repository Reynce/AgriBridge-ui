// src/api/merchant.js
import request from "@/utils/request";

/**
 * 获取商户列表（分页 + 条件查询）
 * @param {Object} params - 查询参数，如 { pageNum, pageSize, ...其他 Merchant 字段 }
 * @returns {Promise}
 */
export function listMerchant(params) {
  return request({
    url: "/merchant/list",
    method: "get",
    params,
  });
}

export function applyMerchant(data) {
  return request({
    url: "/merchant/apply",
    method: "post",
    data,
  });
}

export function getMyMerchant() {
  return request({
    url: "/merchant/me",
    method: "get",
  });
}

export function updateMyMerchant(data) {
  return request({
    url: "/merchant/me",
    method: "put",
    data,
  });
}

/**
 * 新增商户
 * @param {Object} data - 商户对象，包含商户信息（不传 id）
 * @returns {Promise}
 */
export function insertMerchant(data) {
  return request({
    url: "/merchant",
    method: "post",
    data,
  });
}

export function updateMerchant(data) {
  return request({
    url: "/merchant",
    method: "put",
    data,
  });
}

export function selectById(id) {
  return request({
    url: `/merchant/${id}`,
    method: "get",
  });
}

export function deleteById(id) {
  return request({
    url: `/merchant/${id}`,
    method: "delete",
  });
}
