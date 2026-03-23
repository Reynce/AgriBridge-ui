import request from "@/utils/request"

// 登录
export function login(data) {
  return request({
    url: '/auth/login',
    method: 'post',
    data:data
  })
}

// 注册
export function register(data) {
  return request({
    url: '/auth/register',
    method: 'post',
    data: data
  })
}

// 获取验证码开关状态
export function getCaptchaEnabled() {
  return request({
    url: '/auth/captchaEnabled',
    method: 'get'
  })
}
