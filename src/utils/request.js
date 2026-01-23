import axios from 'axios'
import { ElMessage } from 'element-plus'

// 创建 axios 实例
const service = axios.create({
  baseURL: '/api', // 从环境变量中获取基础路径
  timeout: 5000, // 请求超时时间
  headers: {
    'Content-Type': 'application/json'  // 确保是JSON格式
  }
})

// 请求拦截器
service.interceptors.request.use(
  config => {
    // 只有当请求头中没有Authorization字段时才添加token
    if (!config.headers['Authorization']) {
      const token = localStorage.getItem('token')
      if (token) {
        config.headers['Authorization'] = `Bearer ${token}`
      }
    }
    return config
  },
  error => {
    // 对请求错误做些什么
    console.error(error)
    return Promise.reject(error)
  }
)

// 响应拦截器
service.interceptors.response.use(
  response => {
    const res = response.data

    // 如果后端返回的code为500
    if (res.code === 500) {
      ElMessage.error(res.msg || '服务器错误')
      return Promise.reject(new Error(res.msg || '服务器错误'))
    }

    // 如果后端返回的code为401，登录凭证失效
    if (res.code === 401) {
      // 清除本地存储的用户信息
      localStorage.removeItem('token')
      localStorage.removeItem('userInfo')
      
      // 可以在这里跳转到登录页
      window.location.href = '/login' // 或使用 router.push('/login')
      
      ElMessage.error('登录凭证失效，请重新登录')
      
      return Promise.reject(new Error('登录凭证失效，请重新登录'))
    }

    // 如果code为其他值且不为200，可以根据实际业务需求处理
    // if (res.code !== 200) {
    //   ElMessage.error(res.msg || '请求失败')
    //   return Promise.reject(new Error(res.msg || '请求失败'))
    // }

    return res
  },
  error => {
    // HTTP 状态码错误处理
    console.error('请求错误:', error)
    
    if (error.response) {
      const { status } = error.response
      if (status === 500) {
        ElMessage.error('服务器内部错误')
      } else if (status === 401) {
        ElMessage.error('登录凭证失效，请重新登录')
        
        // 清除本地存储的用户信息
        localStorage.removeItem('token')
        localStorage.removeItem('userInfo')
        
        // 跳转到登录页
        window.location.href = '/login'
      } else {
        ElMessage.error(`请求失败: ${error.message}`)
      }
    } else {
      ElMessage.error('网络错误或服务器未响应')
    }
    
    return Promise.reject(error)
  }
)

export default service