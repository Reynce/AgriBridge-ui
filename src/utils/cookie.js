// utils/cookie.js
export function getCookie(name) {
  const value = `; ${document.cookie}`
  const parts = value.split(`; ${name}=`)
  if (parts.length === 2) return parts.pop().split(';').shift()
}

export function setCookie(name, value, options = {}) {
  let cookie = `${name}=${value}`
  
  if (options.expires) {
    const date = new Date()
    date.setTime(date.getTime() + (options.expires * 24 * 60 * 60 * 1000))
    cookie += `; expires=${date.toUTCString()}`
  }
  
  if (options.path) {
    cookie += `; path=${options.path}`
  }
  
  if (options.domain) {
    cookie += `; domain=${options.domain}`
  }
  
  if (options.secure) {
    cookie += '; secure'
  }
  
  if (options.httpOnly) {
    cookie += '; httponly'
  }
  
  document.cookie = cookie
}

export function removeCookie(name) {
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`
}