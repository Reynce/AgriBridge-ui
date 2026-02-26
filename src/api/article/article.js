import request from '@/utils/request'

// 查询知识库文章列表
export function listArticle(query) {
  return request({
    url: '/article/article/list',
    method: 'get',
    params: query
  })
}

// 查询知识库文章详细
export function getArticle(id) {
  return request({
    url: '/article/article/' + id,
    method: 'get'
  })
}

// 新增知识库文章
export function addArticle(data) {
  return request({
    url: '/article/article',
    method: 'post',
    data: data
  })
}

// 修改知识库文章
export function updateArticle(data) {
  return request({
    url: '/article/article',
    method: 'put',
    data: data
  })
}

// 删除知识库文章
export function delArticle(id) {
  return request({
    url: '/article/article/' + id,
    method: 'delete'
  })
}
