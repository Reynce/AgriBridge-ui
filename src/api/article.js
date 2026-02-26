// src/api/article.js
import request from "@/utils/request";

/**
 * 获取文章分页列表
 * @param {number} current - 当前页码，默认 1
 * @param {number} size - 每页数量，默认 10
 * @returns {Promise}
 */
export function getArticleList(current = 1, size = 10) {
  return request({
    url: "/article/list",
    method: "get",
    params: { current, size },
  });
}

/**
 * 获取文章详情
 * @param {number|string} id - 文章ID
 * @returns {Promise}
 */
export function getArticleDetail(id) {
  return request({
    url: `/article/${id}`,
    method: "get",
  });
}

/**
 * 保存文章（需管理员权限）
 * @param {Object} articleSaveDTO - 文章保存数据对象
 * @returns {Promise}
 */
export function saveArticle(articleSaveDTO) {
  return request({
    url: "/article/save",
    method: "post",
    data: articleSaveDTO,
  });
}

/**
 * 根据关键词搜索文章
 * @param {string} keyword - 搜索关键词
 * @param {number} current - 当前页码，默认 1
 * @param {number} size - 每页数量，默认 10
 * @returns {Promise}
 */
export function searchArticles(keyword, current = 1, size = 10) {
  return request({
    url: "/article/search",
    method: "get",
    params: { keyword, current, size },
  });
}
/**
 * 根据id删除文章
 */
export function deleteArticleById(id) {
  return request({
    url: `/article/${id}`,
    method: "delete",
  });
}
