import { getCookie, setCookie, removeCookie } from "./cookie";

const TokenKey = "Authorization";

export function getToken() {
  return getCookie(TokenKey);
}

export function setToken(token) {
  return setCookie(TokenKey, token);
}

export function removeToken() {
  return removeCookie(TokenKey);
}
