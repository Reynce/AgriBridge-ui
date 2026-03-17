// src/api/groupPurchaseQuote.js
import request from "@/utils/request";

/**
 * 创建报价
 * @param {Object} quote - 报价信息对象
 * @returns {Promise}
 */
export function createQuote(quote) {
  return request({
    url: "/group-purchase/quote",
    method: "post",
    data: quote,
  });
}

/**
 * 查询某个求购请求的所有报价
 * @param {number} requestId - 求购请求ID
 * @returns {Promise}
 */
export function getQuotesByRequest(requestId) {
  return request({
    url: `/group-purchase/quote/request/${requestId}`,
    method: "get",
  });
}

/**
 * 查询当前商家的报价记录
 * @returns {Promise}
 */
export function getMyQuotes() {
  return request({
    url: "/group-purchase/quote/my",
    method: "get",
  });
}

/**
 * 获取某个求购请求的最低报价
 * @param {number} requestId - 求购请求ID
 * @returns {Promise}
 */
export function getLowestQuote(requestId) {
  return request({
    url: `/group-purchase/quote/lowest/${requestId}`,
    method: "get",
  });
}

/**
 * 更新报价
 * @param {Object} quote - 报价信息对象（包含id）
 * @returns {Promise}
 */
export function updateQuote(quote) {
  return request({
    url: "/group-purchase/quote",
    method: "put",
    data: quote,
  });
}

/**
 * 删除报价
 * @param {number} id - 报价ID
 * @returns {Promise}
 */
export function deleteQuote(id) {
  return request({
    url: `/group-purchase/quote/${id}`,
    method: "delete",
  });
}

/**
 * 根据报价创建订单
 * @param {Object} data - 包含 quoteId, addressId, remark
 * @returns {Promise}
 */
export function createOrderFromQuote(data) {
  return request({
    url: "/group-purchase/quote/create-order",
    method: "post",
    data,
  });
}
