// src/api/statistics/statistics.js
import request from "@/utils/request";

/**
 * 获取仪表板统计数据
 */
export function getDashboardStats() {
  return request({
    url: "/statistics/dashboard",
    method: "get",
  });
}

/**
 * 获取销售趋势数据
 * @param {number} days - 查询天数，默认30天
 */
export function getSalesTrend(days = 30) {
  return request({
    url: "/statistics/sales-trend",
    method: "get",
    params: { days },
  });
}

/**
 * 获取用户增长趋势数据
 * @param {number} days - 查询天数，默认30天
 */
export function getUserGrowthTrend(days = 30) {
  return request({
    url: "/statistics/user-growth",
    method: "get",
    params: { days },
  });
}
