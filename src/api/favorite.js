import request from "@/utils/request"

// 添加收藏
export function addFavorite(productId) {
  return request({
    url: `/favorites/${productId}`,
    method: 'post'
  })
}

// 取消收藏
export function cancelFavorite(productId) {
  return request({
    url: `/favorites/${productId}`,
    method: 'delete'
  })
}

// 获取收藏列表
export function getFavoriteList() {
  return request({
    url: '/favorites',
    method: 'get'
  })
}

// 检查是否已收藏
export function checkFavorite(productId) {
  return request({
    url: `/favorites/check/${productId}`,
    method: 'get'
  })
}

// 根据关键词筛选收藏项
export function searchByKeyword(keyword){
  return request({
    url:'/favorites/search',
    method:'get',
    params:{
      keyword:keyword
    }
  })
}