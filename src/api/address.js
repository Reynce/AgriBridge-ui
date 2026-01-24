import request from "@/utils/request";

/**
 * 获取地址列表
 * @returns {Promise} 地址列表数据
 */
export function getAddressList() {
  return request({
    url: "/address/list",
    method: "get",
  });
}

/**
 * 添加新地址
 * @param {Object} address - 地址信息
 * @returns {Promise} 添加结果
 */
export function addAddress(address) {
  return request({
    url: "/address/addr",
    method: "post",
    data: address,
  });
}

/**
 * 更新地址信息
 * @param {Object} address - 更新的地址信息
 * @returns {Promise} 更新结果
 */
export function updateAddress(address) {
  return request({
    url: "/address/addr",
    method: "put",
    data: address,
  });
}

/**
 * 删除地址
 * @param {number} id - 地址ID
 * @returns {Promise} 删除结果
 */
export function deleteAddress(id) {
  return request({
    url: "/address/addr",
    method: "delete",
    params: { id },
  });
}

/**
 * 设置默认地址
 * @param {number} id - 地址ID
 * @returns {Promise} 设置结果
 */
export function setDefaultAddress(id) {
  return request({
    url: "/address/set_default",
    method: "put",
    params: { id },
  });
}
// 获取默认地址
export function getDefaultAddress() {
  return request({
    url: "/address/defaultAddr",
    method: "put",
  });
}

// 获取地址选择列表
export function getSelectList() {
  return request({
    url: "/address/selectList",
    method: "get",
  });
}
