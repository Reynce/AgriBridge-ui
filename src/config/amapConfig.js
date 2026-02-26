/**
 * 高德地图配置文件
 */

// 高德地图API密钥
export const AMAP_CONFIG = {
  // Web服务API密钥（用于地理编码、路径规划等）
  WEB_API_KEY: 'e6db0cac48fc43a88a04bb5d3ccd1638',
  
  // JavaScript API密钥（用于前端地图显示）
  JS_API_KEY: 'd257ebf8494f0cd503dcca529cb9e24c',
  
  // 静态图片API密钥（用于生成静态地图）
  STATIC_API_KEY: '0e94eb6f5af889cab95715af954f83ee'
}

// 莆田学院坐标（固定发货地址）
export const PUTIAN_COLLEGE = {
  lat: 25.445611,
  lng: 119.011635,
  address: '福建省莆田市城厢区莆田学院'
}

// 地图配置
export const MAP_CONFIG = {
  // 默认缩放级别
  defaultZoom: 12,
  
  // 默认中心点（莆田学院）
  defaultCenter: [119.011635, 25.445611],
  
  // 路径规划策略
  routePolicy: 'LEAST_TIME', // LEAST_TIME, LEAST_DISTANCE, REAL_TRAFFIC
  
  // 地图样式
  mapStyle: 'amap://styles/normal'
}

export default {
  AMAP_CONFIG,
  PUTIAN_COLLEGE,
  MAP_CONFIG
} 