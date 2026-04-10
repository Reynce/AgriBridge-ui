<!-- src/components/Traceability/TraceabilityPreview.vue -->
<template>
  <div class="bg-white shadow rounded-lg p-6 sticky top-6">
    <h3 class="text-md font-medium text-gray-800 mb-3 flex items-center">
      <i class="fas fa-qrcode mr-2 text-green-500"></i>
      溯源信息
    </h3>

    <!-- 地图展示区 -->
    <div v-if="hasCoordinates" id="trace-map" class="w-full h-48 rounded-lg mb-6 shadow-inner bg-gray-100"></div>

    <!-- 动态时间轴 -->
    <div v-if="traceNodes && traceNodes.length > 0" class="space-y-0 relative before:content-[''] before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-0.5 before:bg-green-100">
      <div v-for="(node, index) in traceNodes" :key="node.id || index" class="relative pl-8 pb-8 last:pb-0 group">
        <!-- 节点圆点 -->
        <div 
          class="absolute left-0 top-1.5 w-6 h-6 rounded-full border-2 bg-white flex items-center justify-center z-10 transition-colors"
          :class="index === 0 ? 'border-green-500 text-green-500' : 'border-gray-300 text-gray-400 group-hover:border-green-400'"
        >
          <i :class="getNodeIcon(node.nodeType)" class="text-[10px]"></i>
        </div>

        <!-- 节点内容 -->
        <div class="bg-gray-50 rounded-lg p-4 transition-shadow hover:shadow-sm">
          <div class="flex justify-between items-start mb-2">
            <h4 class="text-sm font-bold text-gray-800">{{ node.nodeName }}</h4>
            <span class="text-xs text-gray-400">{{ formatDate(node.occurrenceTime) }}</span>
          </div>
          
          <div class="text-xs text-gray-600 space-y-1">
            <p v-if="node.locationName" class="flex items-center">
              <i class="fas fa-map-marker-alt mr-1 text-red-400"></i>
              {{ node.locationName }}
            </p>
            <p v-if="node.operator" class="flex items-center">
              <i class="fas fa-user mr-1 text-blue-400"></i>
              负责人: {{ node.operator }}
            </p>
            <p v-if="node.content" class="mt-2 text-gray-700 leading-relaxed">{{ node.content }}</p>
          </div>

          <!-- 节点图片展示 -->
          <div v-if="getImages(node).length > 0" class="flex gap-2 mt-3 overflow-x-auto pb-1 scrollbar-hide">
            <img
              v-for="(url, imgIdx) in getImages(node)"
              :key="imgIdx"
              :src="getFullUrl(url)"
              class="w-20 h-20 object-cover rounded-md cursor-zoom-in flex-shrink-0 border border-gray-100"
              @click="openPreview(getFullUrl(url))"
            />
          </div>
        </div>
      </div>
    </div>
    <div v-else class="text-center py-10 text-gray-400 text-sm italic">
      暂无溯源节点信息
    </div>
  </div>

  <!-- 大图预览 -->
  <div
    v-if="showPreview"
    class="fixed inset-0 bg-black bg-opacity-80 z-[100] flex items-center justify-center p-4"
    @click="closePreview"
  >
    <img
      :src="previewSrc"
      alt="预览图片"
      class="max-h-[85vh] max-w-[90vw] object-contain cursor-zoom-out"
      @click.stop="closePreview"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted, watch } from "vue";
import AMapLoader from "@amap/amap-jsapi-loader";
import { AMAP_CONFIG } from "@/config/amapConfig";

const props = defineProps({
  productInfo: {
    type: Object,
    required: true,
    default: () => ({}),
  },
  traceNodes: {
    type: Array as any,
    required: true,
    default: () => [],
  },
});

// 解析节点中的图片为数组
const getImages = (node: any) => {
  if (!node.imageUrls) return [];
  if (Array.isArray(node.imageUrls)) return node.imageUrls;
  if (typeof node.imageUrls === 'string') {
    // 兼容 JSON 格式和逗号分隔格式
    if (node.imageUrls.startsWith('[') && node.imageUrls.endsWith(']')) {
      try {
        return JSON.parse(node.imageUrls);
      } catch (e) {
        return [];
      }
    }
    return node.imageUrls.split(',').filter(Boolean);
  }
  return [];
};

// 判断是否有坐标数据
const hasCoordinates = computed(() => {
  return props.traceNodes.some((node: any) => node.longitude && node.latitude);
});

// 地图相关
let map: any = null;
let markers: any[] = [];
let polyline: any = null;

const initMap = async () => {
  if (!hasCoordinates.value) return;
  
  try {
    // 设置安全密钥
    window._AMapSecurityConfig = {
      securityJsCode: AMAP_CONFIG.WEB_API_KEY,
    };

    const AMap = await AMapLoader.load({
      key: AMAP_CONFIG.JS_API_KEY,
      version: "2.0",
      plugins: ["AMap.Polyline"],
    });

    map = new AMap.Map("trace-map", {
      zoom: 10,
      viewMode: "3D",
    });

    updateMapContent(AMap);
  } catch (e) {
    console.error("地图加载失败", e);
  }
};

const updateMapContent = (AMap: any) => {
  if (!map) return;
  
  // 清除旧内容
  map.remove(markers);
  if (polyline) map.remove(polyline);
  markers = [];

  const path: any[] = [];
  
  props.traceNodes.forEach((node: any, index: number) => {
    if (node.longitude && node.latitude) {
      const position = [node.longitude, node.latitude];
      path.push(position);

      const marker = new AMap.Marker({
        position,
        title: node.nodeName,
        label: {
          content: `<div class="bg-white px-2 py-1 rounded shadow-sm text-[10px] border border-green-200">${index + 1}. ${node.nodeName}</div>`,
          direction: "top",
        },
      });
      markers.push(marker);
    }
  });

  map.add(markers);

  if (path.length > 1) {
    polyline = new AMap.Polyline({
      path: path,
      borderWeight: 2,
      strokeColor: "#10B981",
      lineJoin: "round",
    });
    map.add(polyline);
  }

  if (path.length > 0) {
    map.setFitView();
  }
};

watch(() => props.traceNodes, () => {
  if (hasCoordinates.value && !map) {
    initMap();
  } else if (map) {
    updateMapContent((window as any).AMap);
  }
}, { deep: true });

// 工具函数
const getNodeIcon = (type: string) => {
  const icons: Record<string, string> = {
    PLANT: "fas fa-seedling",
    HARVEST: "fas fa-cut",
    CHECK: "fas fa-vial",
    PACKAGE: "fas fa-box",
    TRANSPORT: "fas fa-truck",
  };
  return icons[type] || "fas fa-circle";
};

const formatDate = (dateStr: string) => {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`;
};

const baseUrl = import.meta.env.VITE_APP_BASE_API || "";
function getFullUrl(path: string) {
  if (!path) return "";
  if (path.startsWith("http")) return path;
  return baseUrl + path;
}

// 预览相关
const showPreview = ref(false);
const previewSrc = ref("");
function openPreview(src: string) {
  previewSrc.value = src;
  showPreview.value = true;
  document.body.style.overflow = "hidden";
}
function closePreview() {
  showPreview.value = false;
  document.body.style.overflow = "";
}

onMounted(() => {
  if (hasCoordinates.value) {
    initMap();
  }
});

onUnmounted(() => {
  if (map) {
    map.destroy();
  }
});
</script>

<style scoped>
.scrollbar-hide::-webkit-scrollbar {
  display: none;
}
.scrollbar-hide {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>
