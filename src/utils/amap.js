/**
 * 高德地图API工具类
 * 用于处理地图相关功能，包括路径规划、地理编码等
 */

import { AMAP_CONFIG, PUTIAN_COLLEGE, MAP_CONFIG } from '@/config/amapConfig'

// 莆田学院坐标（固定发货地址）
const PUTIAN_COLLEGE_LOCATION = PUTIAN_COLLEGE

// 预加载SDK
let sdkLoadPromise = null

/**
 * 加载高德地图SDK
 * @returns {Promise} SDK加载完成
 */
export const loadAmapSDK = () => {
  // 如果已经有加载Promise，直接返回
  if (sdkLoadPromise) {
    return sdkLoadPromise
  }

  sdkLoadPromise = new Promise((resolve, reject) => {
    // 检查是否已加载
    if (window.AMap) {
      resolve()
      return
    }

    // 检查是否正在加载
    if (window._amapLoading) {
      // 等待加载完成
      const checkLoaded = () => {
        if (window.AMap) {
          resolve()
        } else {
          setTimeout(checkLoaded, 100)
        }
      }
      checkLoaded()
      return
    }

    // 标记正在加载
    window._amapLoading = true

    // 动态加载高德地图SDK
    const script = document.createElement('script')
    script.src = `https://webapi.amap.com/maps?v=1.4.15&key=${AMAP_CONFIG.JS_API_KEY}&plugin=AMap.Driving,AMap.Geocoder`
    script.onload = () => {
      window._amapLoading = false
      resolve()
    }
    script.onerror = () => {
      window._amapLoading = false
      sdkLoadPromise = null // 重置Promise，允许重试
      reject(new Error('高德地图SDK加载失败'))
    }
    document.head.appendChild(script)
  })

  return sdkLoadPromise
}

/**
 * 初始化高德地图
 * @param {string} containerId - 地图容器ID
 * @param {Object} options - 地图配置选项
 * @returns {Promise<AMap.Map>} 地图实例
 */
export const initAmap = (containerId, options = {}) => {
  return new Promise(async (resolve, reject) => {
    try {
      // 确保SDK已加载
      await loadAmapSDK()
      
      const map = new AMap.Map(containerId, {
        zoom: 12,
        center: [118.678361, 25.454084], // 莆田学院坐标
        ...options
      })
      resolve(map)
    } catch (error) {
      reject(error)
    }
  })
}

/**
 * 地理编码（地址转坐标）
 * @param {string} address - 地址字符串
 * @returns {Promise<Object>} 坐标信息
 */
export const geocode = (address) => {
  return new Promise(async (resolve, reject) => {
    try {
      // 使用Web服务API进行地理编码
      const encodedAddress = encodeURIComponent(address)
      const url = `https://restapi.amap.com/v3/geocode/geo?key=${AMAP_CONFIG.WEB_API_KEY}&address=${encodedAddress}&output=json`
      
      const response = await fetch(url)
      const data = await response.json()
      
      if (data.status === '1' && data.geocodes && data.geocodes.length > 0) {
        const geocode = data.geocodes[0]
        const location = geocode.location.split(',')
        
        resolve({
          lat: parseFloat(location[1]),
          lng: parseFloat(location[0]),
          address: address,
          formattedAddress: geocode.formatted_address
        })
      } else {
        console.error('地理编码API返回错误:', data)
        reject(new Error(`地理编码失败: ${data.info || '未知错误'}`))
      }
    } catch (error) {
      console.error('地理编码请求失败:', error)
      reject(new Error(`地理编码失败: ${error.message}`))
    }
  })
}

/**
 * 路径规划
 * @param {Object} fromLocation - 起点坐标
 * @param {Object} toLocation - 终点坐标
 * @returns {Promise<Object>} 路径规划结果
 */
export const getRoute = (fromLocation, toLocation) => {
  return new Promise(async (resolve, reject) => {
    try {
      // 使用Web服务API进行路径规划
      const origin = `${fromLocation.lng},${fromLocation.lat}`
      const destination = `${toLocation.lng},${toLocation.lat}`
      const url = `https://restapi.amap.com/v3/direction/driving?key=${AMAP_CONFIG.WEB_API_KEY}&origin=${origin}&destination=${destination}&output=json`
      
      const response = await fetch(url)
      const data = await response.json()
      
      if (data.status === '1' && data.route && data.route.paths && data.route.paths.length > 0) {
        const path = data.route.paths[0]
        
        // 解析路径坐标点
        const pathPoints = path.steps.map(step => {
          const polyline = step.polyline.split(';')
          return polyline.map(point => {
            const [lng, lat] = point.split(',').map(Number)
            return [lng, lat]
          })
        }).flat()
        
        resolve({
          distance: parseInt(path.distance), // 距离（米）
          duration: parseInt(path.duration), // 时间（秒）
          steps: path.steps, // 路径步骤
          path: pathPoints // 路径坐标点
        })
      } else {
        console.error('路径规划API返回错误:', data)
        reject(new Error(`路径规划失败: ${data.info || '未知错误'}`))
      }
    } catch (error) {
      console.error('路径规划请求失败:', error)
      reject(new Error(`路径规划失败: ${error.message}`))
    }
  })
}

/**
 * 在地图上绘制路径
 * @param {AMap.Map} map - 地图实例
 * @param {Object} routeInfo - 路径信息
 * @param {Object} options - 绘制选项
 */
export const drawRouteOnMap = (map, routeInfo, options = {}) => {
  if (!map || !routeInfo || !routeInfo.path) {
    return
  }

  const polyline = new AMap.Polyline({
    path: routeInfo.path,
    strokeColor: options.color || '#1890ff',
    strokeWeight: options.width || 4,
    strokeOpacity: options.opacity || 0.8
  })

  map.add(polyline)
  map.setFitView([polyline])
}

/**
 * 添加标记点
 * @param {AMap.Map} map - 地图实例
 * @param {Object} location - 位置信息
 * @param {Object} options - 标记选项
 * @returns {AMap.Marker} 标记实例
 */
export const addMarker = (map, location, options = {}) => {
  if (!map || !location) {
    return null
  }

  const marker = new AMap.Marker({
    position: [location.lng, location.lat],
    title: options.title || '标记点',
    icon: options.icon || undefined
  })

  map.add(marker)
  return marker
}

/**
 * 解析地址字符串
 * @param {string} addressString - 地址字符串（空格分隔的省市区详细地址）
 * @returns {Object} 解析后的地址信息
 */
export const parseAddress = (addressString) => {
  if (!addressString) {
    return null
  }

  // 清理地址字符串
  const cleanAddress = addressString.trim().replace(/\s+/g, ' ')
  
  // 尝试多种解析方式
  const parts = cleanAddress.split(/\s+/)
  
  // 如果地址格式不正确，直接返回完整地址
  if (parts.length < 3) {
    return {
      province: '',
      city: '',
      district: '',
      detail: cleanAddress,
      fullAddress: cleanAddress
    }
  }

  // 尝试解析省市区
  let province = parts[0]
  let city = parts[1]
  let district = parts[2]
  let detail = parts.slice(3).join(' ')
  
  // 如果省份不包含"省"字，可能是直辖市
  if (!province.includes('省') && !province.includes('市')) {
    // 可能是直辖市格式
    if (parts.length >= 4) {
      province = parts[0] + '市'
      city = parts[1]
      district = parts[2]
      detail = parts.slice(3).join(' ')
    }
  }
  
  // 构建完整地址
  const fullAddress = `${province}${city}${district}${detail}`.replace(/\s+/g, '')

  return {
    province,
    city,
    district,
    detail,
    fullAddress
  }
}

/**
 * 获取物流信息（包含路径规划）
 * @param {string} addressString - 收货地址字符串
 * @returns {Promise<Object>} 物流信息
 */
export const getLogisticsInfo = async (addressString) => {
  try {
    // 解析收货地址
    const addressInfo = parseAddress(addressString)
    if (!addressInfo) {
      throw new Error('地址格式不正确')
    }

    console.log('解析的地址信息:', addressInfo)
    
    // 使用解析后的完整地址进行地理编码
    const toLocation = await geocode(addressInfo.fullAddress)
    console.log('地理编码结果:', toLocation)
    
    // 路径规划
    const routeInfo = await getRoute(PUTIAN_COLLEGE_LOCATION, toLocation)
    console.log('路径规划结果:', routeInfo)
    
    // 生成物流轨迹（模拟）
    const tracks = generateLogisticsTracks(routeInfo)

    // 获取订单状态
    
    return {
      fromAddress: PUTIAN_COLLEGE_LOCATION.address,
      toAddress: addressInfo.fullAddress,
      fromLocation: PUTIAN_COLLEGE_LOCATION,
      toLocation: toLocation,
      distance: formatDistance(routeInfo.distance),
      estimatedTime: formatDuration(routeInfo.duration),
      trackingNumber: generateTrackingNumber(),
      route: routeInfo,
      tracks: tracks
    }
  } catch (error) {
    console.error('获取物流信息失败:', error)
    throw error
  }
}

/**
 * 格式化距离
 * @param {number} distance - 距离（米）
 * @returns {string} 格式化后的距离
 */
const formatDistance = (distance) => {
  if (distance < 1000) {
    return `${distance}米`
  } else {
    return `${(distance / 1000).toFixed(1)}公里`
  }
}

/**
 * 格式化时间
 * @param {number} duration - 时间（秒）
 * @returns {string} 格式化后的时间
 */
const formatDuration = (duration) => {
  const hours = Math.floor(duration / 3600)
  const minutes = Math.floor((duration % 3600) / 60)
  
  if (hours > 0) {
    return `${hours}小时${minutes}分钟`
  } else {
    return `${minutes}分钟`
  }
}

/**
 * 生成快递单号
 * @returns {string} 快递单号
 */
const generateTrackingNumber = () => {
  const timestamp = Date.now().toString()
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0')
  return `SF${timestamp.slice(-8)}${random}`
}

/**
 * 生成物流轨迹
 * @param {Object} routeInfo - 路径信息
 * @returns {Array} 物流轨迹数组
 */
const generateLogisticsTracks = (routeInfo) => {
  const now = new Date()
  const tracks = [
    {
      status: '快件已签收',
      location: '收货地址',
      time: now.toLocaleString()
    },
    {
      status: '快件正在派送中',
      location: '莆田市城厢区',
      time: new Date(now.getTime() - 30 * 60 * 1000).toLocaleString()
    },
    {
      status: '快件已到达莆田市城厢区',
      location: '莆田市城厢区',
      time: new Date(now.getTime() - 2 * 60 * 60 * 1000).toLocaleString()
    },
    {
      status: '快件已从莆田学院发出',
      location: '莆田学院',
      time: new Date(now.getTime() - 4 * 60 * 60 * 1000).toLocaleString()
    }
  ]
  
  return tracks
}

/**
 * 测试高德地图API连接
 * @returns {Promise<boolean>} 连接状态
 */
export const testAmapConnection = async () => {
  try {
    // 测试静态地图API
    const testUrl = `https://restapi.amap.com/v3/staticmap?location=116.397428,39.90923&zoom=10&size=300*200&key=${AMAP_CONFIG.STATIC_API_KEY}`
    const response = await fetch(testUrl)
    return response.ok
  } catch (error) {
    console.error('高德地图API连接测试失败:', error)
    return false
  }
}

/**
 * 测试地理编码功能
 * @param {string} testAddress - 测试地址
 * @returns {Promise<Object>} 测试结果
 */
export const testGeocode = async (testAddress = '北京市朝阳区阜通东大街6号') => {
  try {
    console.log('开始测试地理编码，地址:', testAddress)
    const result = await geocode(testAddress)
    console.log('地理编码测试成功:', result)
    return { success: true, result }
  } catch (error) {
    console.error('地理编码测试失败:', error)
    return { success: false, error: error.message }
  }
}

/**
 * 测试SDK加载状态
 * @returns {boolean} SDK是否已加载
 */
export const testSDK = () => {
  console.log('SDK加载状态:', !!window.AMap)
  console.log('加载中状态:', !!window._amapLoading)
  return !!window.AMap
}

/**
 * 测试所有导出函数是否可用
 * @returns {Object} 导出状态
 */
export const testExports = () => {
  return {
    loadAmapSDK: true,
    testSDK: true,
    testAmapConnection: true,
    testGeocode: true,
    initAmap: true,
    geocode: true,
    getRoute: true,
    drawRouteOnMap: true,
    addMarker: true,
    parseAddress: true,
    getLogisticsInfo: true
  }
}

export default {
  initAmap,
  geocode,
  getRoute,
  drawRouteOnMap,
  addMarker,
  parseAddress,
  getLogisticsInfo,
  testAmapConnection,
  testGeocode,
  testSDK,
  testExports
} 