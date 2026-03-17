// src/api/groupPurchaseRequest.js
import request from "@/utils/request";

/**
 * 创建求购请求
 * @param {Object} request - 求购请求信息对象
 * @returns {Promise}
 */
export function createRequest(fromData) {
  return request({
    url: "/group-purchase/request",
    method: "post",
    data: fromData,
  });
}

/**
 * 查询求购请求列表（分页）
 * @param {Object} params - 查询参数
 * @param {number} params.current - 当前页码
 * @param {number} params.size - 每页数量
 * @param {string} params.keyword - 关键词搜索
 * @param {number} params.status - 状态筛选
 * @param {string} params.category - 分类筛选
 * @returns {Promise}
 */
export function getRequestList(params) {
  return request({
    url: "/group-purchase/request/list",
    method: "get",
    params: params,
  });
}

/**
 * 获取求购请求详情
 * @param {number} id - 求购请求ID
 * @returns {Promise}
 */
export function getRequestDetail(id) {
  return request({
    url: `/group-purchase/request/${id}`,
    method: "get",
  });
}

/**
 * 查询当前用户发起的求购请求
 * @returns {Promise}
 */
export function getMyRequests() {
  return request({
    url: "/group-purchase/request/my",
    method: "get",
  });
}

/**
 * 更新求购请求
 * @param {Object} request - 求购请求信息对象（包含id）
 * @returns {Promise}
 */
export function updateRequest(request) {
  return request({
    url: "/group-purchase/request",
    method: "put",
    data: request,
  });
}

/**
 * 删除求购请求
 * @param {number} id - 求购请求ID
 * @returns {Promise}
 */
export function deleteRequest(id) {
  return request({
    url: `/group-purchase/request/${id}`,
    method: "delete",
  });
}

/**
 * 更新求购请求状态
 * @param {number} id - 求购请求ID
 * @param {number} status - 新状态（0-待处理, 1-进行中, 2-已完成, 3-已取消等）
 * @returns {Promise}
 */
export function updateRequestStatus(id, status) {
  return request({
    url: `/group-purchase/request/status/${id}`,
    method: "put",
    params: { status },
  });
}
