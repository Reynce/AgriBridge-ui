import request from "@/utils/request"

export function getCodeImg(){
    return request({
        url: '/captcha/img',
        method: 'get'
    })
}

export function sendEmailCode(email){
  return request({
    url: `/captcha/sendEmailCode/${email}`,
    method: 'get'
  })
}
