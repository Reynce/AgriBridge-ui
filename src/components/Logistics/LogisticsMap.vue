<template>
  <div class="logistics-map-container">
    <!-- 物流信息头部 -->
    <div class="logistics-header bg-white rounded-lg shadow-sm p-4 mb-4">
      <div class="flex items-center justify-between mb-3">
        <h2 class="text-xl font-bold text-gray-800">物流信息</h2>
        <div class="flex items-center space-x-2">
          <span
            :class="[
              'px-2 py-1 rounded-full text-xs font-medium',
              getStatusClass(logisticsInfo.shippedStatus),
            ]"
          >
            {{ getStatusText(logisticsInfo.shippedStatus) }}
          </span>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <p class="text-sm text-gray-600">快递公司</p>
          <p class="font-medium">{{ logisticsInfo.logisticsCompany || "暂无信息" }}</p>
        </div>
        <div>
          <p class="text-sm text-gray-600">快递单号</p>
          <p class="font-medium">{{ logisticsInfo.trackingNumber || "暂无信息" }}</p>
        </div>
        <div>
          <p class="text-sm text-gray-600">发货地</p>
          <p class="font-medium">{{ logisticsInfo.startFrom || "暂无信息" }}</p>
        </div>
        <div>
          <p class="text-sm text-gray-600">目的地</p>
          <p class="font-medium">{{ logisticsInfo.destination || "暂无信息" }}</p>
        </div>
        <div>
          <p class="text-sm text-gray-600">发货时间</p>
          <p class="font-medium">{{ formatDate(logisticsInfo.shippedAt) || "暂未发货" }}</p>
        </div>
        <div v-if="logisticsInfo.deliveredAt">
          <p class="text-sm text-gray-600">签收时间</p>
          <p class="font-medium">{{ formatDate(logisticsInfo.deliveredAt) }}</p>
        </div>
      </div>
    </div>

    <!-- 距离和预估时间 -->
    <div v-if="routeInfo" class="bg-white rounded-lg shadow-sm p-4 mb-4">
      <div class="flex items-center space-x-6">
        <div class="text-center">
          <p class="text-sm text-gray-600">运输距离</p>
          <p class="font-semibold text-green-600">{{ routeInfo.distance }}</p>
        </div>
        <div class="text-center">
          <p class="text-sm text-gray-600">预估时效</p>
          <p class="font-semibold text-blue-600">{{ routeInfo.estimatedTime }}</p>
        </div>
      </div>
    </div>

    <!-- 地图容器 -->
    <div class="map-container bg-white rounded-lg shadow-sm overflow-hidden mb-4">
      <div id="logistics-map" class="w-full h-80" ref="mapContainer"></div>
    </div>

    <!-- 物流轨迹 -->
    <div class="logistics-tracks bg-white rounded-lg shadow-sm p-4">
      <h3 class="text-lg font-semibold text-gray-800 mb-4">物流轨迹</h3>
      <div class="space-y-4">
        <div v-for="(track, index) in tracks" :key="index" class="flex">
          <div class="flex flex-col items-center mr-4">
            <div
              :class="[
                'w-8 h-8 rounded-full flex items-center justify-center',
                index === 0 ? 'bg-green-500' : 'bg-gray-300',
              ]"
            >
              <i
                :class="['fas', index === 0 ? 'fa-check text-white' : 'fa-circle text-gray-500']"
              ></i>
            </div>
            <div v-if="index < tracks.length - 1" class="w-1 bg-gray-300 flex-1 mt-2"></div>
          </div>
          <div class="flex-1">
            <p class="font-medium text-gray-800">{{ track.status }}</p>
            <p class="text-sm text-gray-600">{{ track.location }}</p>
            <p class="text-xs text-gray-500">{{ track.time }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted, onUnmounted } from "vue";
import { getLogisticsInfo as fetchLogisticsInfo } from "@/api/logistics";
import { initAmap, addMarker, drawRouteOnMap } from "@/utils/amap";

// Props
const props = defineProps({
  orderDetailId: {
    type: Number,
    required: true,
  },
});

// 响应式数据
const logisticsInfo = ref({
  trackingNumber: "",
  logisticsCompany: "",
  startFrom: "",
  currentLocation: "",
  destination: "",
  shippedAt: "",
  deliveredAt: "",
  shippedStatus: 0,
});

const routeInfo = ref(null);
const tracks = ref([]);
const mapInstance = ref(null);
const mapContainer = ref(null);

// 状态文本映射
const getStatusText = (status) => {
  const statusMap = {
    0: "未发货",
    1: "已发货",
    2: "已签收",
  };
  return statusMap[status] || "未知状态";
};

// 状态样式映射
const getStatusClass = (status) => {
  const classMap = {
    0: "bg-gray-100 text-gray-800",
    1: "bg-yellow-100 text-yellow-800",
    2: "bg-green-100 text-green-800",
  };
  return classMap[status] || "bg-gray-100 text-gray-800";
};

// 格式化日期
const formatDate = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  return date.toLocaleString("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
};

// 初始化地图和加载物流信息
const initLogisticsDisplay = async () => {
  try {
    // 获取物流信息
    const response = await fetchLogisticsInfo(props.orderDetailId);
    if (response.code === 200) {
      const data = response.data;
      logisticsInfo.value = data.logisticsInfo;
      routeInfo.value = data.routeInfo;
      tracks.value = data.tracks;

      // 初始化地图
      await initMap();
    }
  } catch (error) {
    console.error("加载物流信息失败:", error);
  }
};

// 初始化地图
const initMap = async () => {
  if (!routeInfo.value || !mapContainer.value) return;

  try {
    // 初始化地图
    mapInstance.value = await initAmap("logistics-map", {
      zoom: 6,
      center: [
        (routeInfo.value.fromLocation.lng + routeInfo.value.toLocation.lng) / 2,
        (routeInfo.value.fromLocation.lat + routeInfo.value.toLocation.lat) / 2,
      ],
    });

    // 添加起点标记
    addMarker(mapInstance.value, routeInfo.value.fromLocation, {
      title: "发货地",
      icon: "https://webapi.amap.com/theme/v1.3/markers/n/start.png",
    });

    // 添加终点标记
    addMarker(mapInstance.value, routeInfo.value.toLocation, {
      title: "收货地",
      icon: "https://webapi.amap.com/theme/v1.3/markers/n/end.png",
    });

    // 绘制路线
    if (routeInfo.value.path && routeInfo.value.path.length > 0) {
      drawRouteOnMap(
        mapInstance.value,
        {
          path: routeInfo.value.path,
        },
        {
          color: "#1890ff",
          width: 4,
          opacity: 0.8,
        },
      );
    }
  } catch (error) {
    console.error("地图初始化失败:", error);
  }
};

// 生命周期钩子
onMounted(() => {
  initLogisticsDisplay();
});

onUnmounted(() => {
  // 清理地图实例
  if (mapInstance.value) {
    mapInstance.value.destroy();
    mapInstance.value = null;
  }
});
</script>

<style scoped>
.logistics-map-container {
  max-width: 800px;
  margin: 0 auto;
}

.map-container {
  border-radius: 0.5rem;
  overflow: hidden;
}

#logistics-map {
  width: 100%;
  height: 100%;
  min-height: 320px;
}
</style>
