<!-- src/components/Merchant/Traceability.vue -->
<template>
  <div class="min-h-screen bg-gray-50">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <!-- 面包屑导航 -->
      <nav class="flex mb-6" aria-label="Breadcrumb">
        <ol class="flex items-center space-x-2">
          <li>
            <div class="flex items-center">
              <router-link to="/merchant/products" class="text-gray-400 hover:text-gray-500">
                <i class="fas fa-home"></i>
              </router-link>
            </div>
          </li>
          <li>
            <div class="flex items-center">
              <svg class="flex-shrink-0 h-5 w-5 text-gray-300" viewBox="0 0 20 20" fill="currentColor">
                <path d="M5.555 17.776l8-16 .894.448-8 16-.894-.448z" />
              </svg>
              <router-link to="/merchant/products" class="ml-2 text-sm font-medium text-gray-500 hover:text-gray-700">商品管理</router-link>
            </div>
          </li>
          <li>
            <div class="flex items-center">
              <svg class="flex-shrink-0 h-5 w-5 text-gray-300" viewBox="0 0 20 20" fill="currentColor">
                <path d="M5.555 17.776l8-16 .894.448-8 16-.894-.448z" />
              </svg>
              <span class="ml-2 text-sm font-medium text-gray-700">动态溯源管理</span>
            </div>
          </li>
        </ol>
      </nav>

      <div class="flex space-x-6">
        <!-- 左侧编辑区域 -->
        <div class="w-2/3 space-y-6">
          <!-- 商品简要信息 -->
          <div class="bg-white shadow rounded-lg p-6 border-l-4 border-green-500">
            <div class="flex items-center justify-between">
              <div>
                <h2 class="text-lg font-bold text-gray-800">{{ productInfo.title }}</h2>
                <p class="text-sm text-gray-500 mt-1">商品ID: {{ currentProductId }} | 分类: {{ productInfo.categoryName }}</p>
              </div>
              <div class="text-right">
                <span class="text-green-600 font-bold text-lg">{{ priceRange }}</span>
              </div>
            </div>
          </div>

          <!-- 溯源节点动态编辑器 -->
          <div class="bg-white shadow rounded-lg p-6">
            <div class="flex justify-between items-center mb-6">
              <h2 class="text-lg font-semibold text-gray-800 flex items-center">
                <i class="fas fa-project-diagram mr-2 text-green-600"></i>
                溯源链路配置
              </h2>
              <button 
                @click="addNode" 
                class="px-4 py-2 bg-green-600 text-white rounded-md text-sm hover:bg-green-700 transition-colors flex items-center shadow-sm"
              >
                <i class="fas fa-plus mr-2"></i>添加新节点
              </button>
            </div>

            <div v-if="traceNodes.length === 0" class="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
              <i class="fas fa-layer-group text-gray-300 text-4xl mb-3"></i>
              <p class="text-gray-400">暂无溯源节点，请点击右上角添加</p>
            </div>

            <div v-else class="space-y-6 relative">
              <div v-for="(node, index) in traceNodes" :key="index" class="relative bg-white border border-gray-200 rounded-xl p-6 transition-all hover:border-green-300 hover:shadow-md group">
                <!-- 节点控制按钮 -->
                <div class="absolute -right-3 -top-3 flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button @click="moveNode(index, -1)" v-if="index > 0" class="w-8 h-8 bg-white border border-gray-200 rounded-full text-gray-500 hover:text-green-600 shadow-sm flex items-center justify-center">
                    <i class="fas fa-arrow-up text-xs"></i>
                  </button>
                  <button @click="moveNode(index, 1)" v-if="index < traceNodes.length - 1" class="w-8 h-8 bg-white border border-gray-200 rounded-full text-gray-500 hover:text-green-600 shadow-sm flex items-center justify-center">
                    <i class="fas fa-arrow-down text-xs"></i>
                  </button>
                  <button @click="removeNode(index)" class="w-8 h-8 bg-white border border-red-100 rounded-full text-red-400 hover:bg-red-50 shadow-sm flex items-center justify-center">
                    <i class="fas fa-trash-alt text-xs"></i>
                  </button>
                </div>

                <!-- 节点表单 -->
                <div class="grid grid-cols-2 gap-4">
                  <div class="col-span-1">
                    <label class="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">节点名称</label>
                    <input v-model="node.nodeName" type="text" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-green-500" placeholder="如：基地种植">
                  </div>
                  <div class="col-span-1">
                    <label class="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">节点类型</label>
                    <select v-model="node.nodeType" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-green-500">
                      <option value="PLANT">基地种植</option>
                      <option value="HARVEST">农事采摘</option>
                      <option value="CHECK">品质检测</option>
                      <option value="PACKAGE">分拣包装</option>
                      <option value="TRANSPORT">物流运输</option>
                    </select>
                  </div>
                  <div class="col-span-1">
                    <label class="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">发生时间</label>
                    <el-date-picker
                      v-model="node.occurrenceTime"
                      type="datetime"
                      placeholder="选择日期时间"
                      class="!w-full"
                      value-format="YYYY-MM-DD HH:mm:ss"
                    />
                  </div>
                  <div class="col-span-1">
                    <label class="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">操作负责人</label>
                    <input v-model="node.operator" type="text" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-green-500" placeholder="姓名">
                  </div>
                  
                  <!-- 地理位置拾取 -->
                  <div class="col-span-2">
                    <label class="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">地理位置</label>
                    <div class="flex space-x-2">
                      <input v-model="node.locationName" type="text" class="flex-1 px-3 py-2 border border-gray-300 rounded-md bg-gray-50" readonly placeholder="点击右侧按钮选择坐标">
                      <button @click="openMapPicker(index)" class="px-4 py-2 bg-blue-50 text-blue-600 rounded-md hover:bg-blue-100 flex items-center border border-blue-200 transition-colors">
                        <i class="fas fa-map-marked-alt mr-2"></i>地图选点
                      </button>
                    </div>
                    <div v-if="node.longitude" class="mt-1 text-[10px] text-gray-400">
                      经度: {{ node.longitude.toFixed(6) }} | 纬度: {{ node.latitude.toFixed(6) }}
                    </div>
                  </div>

                  <div class="col-span-2">
                    <label class="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">作业内容描述</label>
                    <textarea v-model="node.content" rows="2" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-green-500" placeholder="描述该环节的具体作业内容..."></textarea>
                  </div>

                  <div class="col-span-2">
                    <label class="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">环节现场图片</label>
                    <ImageUpload 
                      v-model="node.imageUrls" 
                      :limit="5" 
                      multiple 
                      :file-size="2" 
                      is-show-tip 
                    />
                  </div>
                </div>
              </div>
            </div>

            <!-- 保存按钮 -->
            <div class="flex justify-end space-x-4 mt-10 pt-6 border-t border-gray-100">
              <button 
                @click="resetTraceNodes" 
                class="px-6 py-2 border border-gray-300 rounded-md text-gray-600 hover:bg-gray-50 transition-colors"
              >
                重置链路
              </button>
              <button 
                @click="saveNodes" 
                class="px-8 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 shadow-md transition-all flex items-center"
                :loading="saving"
              >
                <i class="fas fa-save mr-2"></i>保存全部溯源节点
              </button>
            </div>
          </div>
        </div>

        <!-- 右侧实时预览 -->
        <div class="w-1/3">
          <div class="sticky top-6 space-y-6">
            <h2 class="text-lg font-semibold text-gray-800 flex items-center">
              <i class="fas fa-eye mr-2 text-blue-500"></i>
              实时效果预览
            </h2>
            <TraceabilityPreview :product-info="productInfo" :trace-nodes="traceNodes" />
          </div>
        </div>
      </div>
    </div>

    <!-- 地图选点弹窗 -->
    <el-dialog v-model="mapDialogVisible" title="地图位置选择" width="70%" destroy-on-close @opened="initMapPicker">
      <div class="relative">
        <div id="map-container" class="w-full h-[500px] rounded-lg border"></div>
        <div class="absolute top-4 left-4 z-10 w-72">
          <input id="map-search" type="text" class="w-full px-4 py-2 shadow-lg border-0 rounded-md" placeholder="搜索地点...">
        </div>
        <div class="mt-4 flex justify-between items-center bg-gray-50 p-3 rounded-md">
          <div class="text-sm text-gray-600">
            <span class="font-bold">当前选择:</span> {{ selectedLocation.address || '请在地图上点击选择' }}
            <span v-if="selectedLocation.lng" class="ml-2 text-gray-400">({{ selectedLocation.lng.toFixed(6) }}, {{ selectedLocation.lat.toFixed(6) }})</span>
          </div>
          <div class="flex space-x-2">
            <button @click="mapDialogVisible = false" class="px-4 py-2 border border-gray-300 rounded-md bg-white">取消</button>
            <button @click="confirmLocation" class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700" :disabled="!selectedLocation.lng">确认选择</button>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from "vue";
import { useRoute } from "vue-router";
import { ElMessage, ElMessageBox } from "element-plus";
import AMapLoader from "@amap/amap-jsapi-loader";
import { AMAP_CONFIG } from "@/config/amapConfig";
import ImageUpload from "@/components/ImageUpload/index.vue";
import TraceabilityPreview from "../Traceability/TraceabilityPreview.vue";
import { getProductDetail } from "@/api/product";
import { getTraceChain, saveTraceNodes } from "@/api/traceability";

const route = useRoute();
const currentProductId = Number(route.params.id);
const saving = ref(false);

// 溯源节点数据
const traceNodes = ref<any[]>([]);

// 商品信息
const productInfo = ref({
  title: "",
  categoryName: "",
  minPrice: 0,
  maxPrice: 0,
});

const priceRange = computed(() => {
  const { minPrice, maxPrice } = productInfo.value;
  return minPrice === maxPrice ? `¥${minPrice}` : `¥${minPrice} - ¥${maxPrice}`;
});

// 加载初始数据
onMounted(async () => {
  loadProduct();
  loadTraceChainData();
});

const loadProduct = async () => {
  const res = await getProductDetail(currentProductId);
  if (res?.code === 200) {
    productInfo.value = res.data;
  }
};

const loadTraceChainData = async () => {
  const res = await getTraceChain(currentProductId);
  if (res?.code === 200 && res.data) {
    traceNodes.value = res.data.map((node: any) => ({
      ...node,
      // 如果后端返回的是逗号分隔字符串，需要转为数组给 ImageUpload
      imageUrls: Array.isArray(node.imageUrls) ? node.imageUrls : []
    }));
  }
};

// 节点操作
const addNode = () => {
  traceNodes.value.push({
    productId: currentProductId,
    nodeName: "",
    nodeType: "PLANT",
    occurrenceTime: "",
    operator: "",
    locationName: "",
    longitude: null,
    latitude: null,
    content: "",
    imageUrls: [],
    sortOrder: traceNodes.value.length
  });
};

const removeNode = (index: number) => {
  traceNodes.value.splice(index, 1);
};

const moveNode = (index: number, direction: number) => {
  const targetIndex = index + direction;
  const temp = traceNodes.value[index];
  traceNodes.value[index] = traceNodes.value[targetIndex];
  traceNodes.value[targetIndex] = temp;
};

const resetTraceNodes = () => {
  ElMessageBox.confirm("确定要重置所有已编辑的节点吗？未保存的内容将丢失。", "提示", {
    type: "warning"
  }).then(() => {
    loadTraceChainData();
  });
};

const saveNodes = async () => {
  if (traceNodes.value.length === 0) {
    return ElMessage.warning("请至少添加一个溯源节点");
  }

  // 校验必填项并处理数据格式
  const nodesToSave = traceNodes.value.map((node, i) => {
    if (!node.nodeName || !node.occurrenceTime) {
      throw new Error(`节点 ${i + 1} 的名称和发生时间不能为空`);
    }

    // 确保 imageUrls 是数组格式发送给后端
    let imageUrlsArr = [];
    if (Array.isArray(node.imageUrls)) {
      imageUrlsArr = node.imageUrls;
    } else if (typeof node.imageUrls === 'string') {
      imageUrlsArr = node.imageUrls.split(',').filter(Boolean);
    }

    return {
      ...node,
      sortOrder: i,
      imageUrls: imageUrlsArr
    };
  });

  saving.value = true;
  try {
    const res = await saveTraceNodes(nodesToSave);
    if (res?.code === 200) {
      ElMessage.success("保存成功");
      loadTraceChainData();
    }
  } catch (error: any) {
    if (error.message) ElMessage.error(error.message);
    console.error(error);
  } finally {
    saving.value = false;
  }
};

// 地图选点相关
const mapDialogVisible = ref(false);
const activeNodeIndex = ref(-1);
const selectedLocation = ref({ lng: 0, lat: 0, address: "" });
let mapInstance: any = null;
let marker: any = null;

const openMapPicker = (index: number) => {
  activeNodeIndex.value = index;
  const node = traceNodes.value[index];
  selectedLocation.value = {
    lng: node.longitude || 0,
    lat: node.latitude || 0,
    address: node.locationName || ""
  };
  mapDialogVisible.value = true;
};

const initMapPicker = async () => {
  try {
    // 设置安全密钥
    window._AMapSecurityConfig = {
      securityJsCode: AMAP_CONFIG.WEB_API_KEY,
    };

    const AMap = await AMapLoader.load({
      key: AMAP_CONFIG.JS_API_KEY,
      version: "2.0",
      plugins: ["AMap.AutoComplete", "AMap.PlaceSearch", "AMap.Geocoder"],
    });

    mapInstance = new AMap.Map("map-container", {
      zoom: 12,
      center: selectedLocation.value.lng ? [selectedLocation.value.lng, selectedLocation.value.lat] : [116.397428, 39.90923],
    });

    marker = new AMap.Marker({
      position: mapInstance.getCenter(),
      draggable: true,
    });
    mapInstance.add(marker);

    const geocoder = new AMap.Geocoder();

    // 点击选点
    mapInstance.on("click", (e: any) => {
      const { lng, lat } = e.lnglat;
      updateSelectedLocation(lng, lat, geocoder);
    });

    // 拖拽选点
    marker.on("dragend", (e: any) => {
      const { lng, lat } = e.lnglat;
      updateSelectedLocation(lng, lat, geocoder);
    });

    // 搜索提示
    const auto = new AMap.AutoComplete({ input: "map-search" });
    const placeSearch = new AMap.PlaceSearch({ map: mapInstance });
    auto.on("select", (e: any) => {
      placeSearch.search(e.poi.name);
    });
    placeSearch.on("markerClick", (e: any) => {
      const { lng, lat } = e.data.location;
      updateSelectedLocation(lng, lat, geocoder);
    });

  } catch (e) {
    console.error("地图加载失败", e);
  }
};

const updateSelectedLocation = (lng: number, lat: number, geocoder: any) => {
  selectedLocation.value.lng = lng;
  selectedLocation.value.lat = lat;
  marker.setPosition([lng, lat]);
  
  geocoder.getAddress([lng, lat], (status: string, result: any) => {
    if (status === "complete" && result.regeocode) {
      selectedLocation.value.address = result.regeocode.formattedAddress;
    }
  });
};

const confirmLocation = () => {
  const node = traceNodes.value[activeNodeIndex.value];
  node.longitude = selectedLocation.value.lng;
  node.latitude = selectedLocation.value.lat;
  node.locationName = selectedLocation.value.address;
  mapDialogVisible.value = false;
};
</script>

<style scoped>
:deep(.el-date-editor.el-input) {
  width: 100% !important;
}
</style>
