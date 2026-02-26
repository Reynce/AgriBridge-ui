// src/api/category.js
import request from "@/utils/request";

/**
 * 创建商品分类
 * @param {Object} category - 分类对象，包含 name, parentId 等字段
 * @returns {Promise} 创建结果
 */
export function createCategory(category) {
  return request({
    url: "/categories",
    method: "post",
    data: category,
  });
}

/**
 * 更新商品分类
 * @param {Object} category - 分类对象，必须包含 id
 * @returns {Promise} 更新结果
 */
export function updateCategory(category) {
  return request({
    url: "/categories",
    method: "put",
    data: category,
  });
}

/**
 * 删除商品分类
 * @param {number} id - 分类ID
 * @returns {Promise} 删除结果
 */
export function deleteCategory(id) {
  return request({
    url: `/categories/${id}`,
    method: "delete",
  });
}

/**
 * 获取商品分类列表（平铺结构）
 * @returns {Promise} 分类列表
 */
export function getCategoryList() {
  return request({
    url: "/categories",
    method: "get",
  });
}

/**
 * 获取商品分类树形结构
 * @returns {Promise} 分类树
 */
export function getCategoryTree() {
  return request({
    url: "/categories/tree",
    method: "get",
  });
}
