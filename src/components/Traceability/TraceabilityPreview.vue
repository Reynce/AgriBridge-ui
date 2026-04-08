<!-- src/components/Traceability/TraceabilityPreview.vue -->
<template>
  <div class="bg-white shadow rounded-lg p-6 sticky top-6">
    <h3 class="text-md font-medium text-gray-800 mb-3 flex items-center">
      <i class="fas fa-qrcode mr-2 text-green-500"></i>
      溯源信息
    </h3>

    <!-- 校验模式：仅当 validateAll=true 且数据不完整时，提示 -->
    <div v-if="props.validateAll && !isComplete" class="text-gray-500 text-sm">
      溯源信息不完整，暂不展示
    </div>

    <!-- 正常展示模式（validateAll=false）或数据完整（validateAll=true） -->
    <div v-else>
      <!-- 溯源进度条 -->
      <div class="mb-6">
        <div class="flex justify-between text-xs text-gray-500 mb-1">
          <span>种植</span>
          <span>采摘</span>
          <span>检测</span>
          <span>包装</span>
          <span>发货</span>
        </div>
        <div class="w-full bg-gray-200 rounded-full h-2">
          <div
            class="bg-green-500 h-2 rounded-full"
            :style="{ width: progressPercent + '%' }"
          ></div>
        </div>
      </div>

      <!-- 溯源详情 -->
      <div class="space-y-4">
        <!-- 种植 -->
        <div class="border-b pb-4">
          <h4 class="text-sm font-medium text-gray-700 mb-2 flex items-center">
            <span
              class="w-5 h-5 bg-green-100 text-green-600 rounded-full flex items-center justify-center mr-2 text-xs"
              >1</span
            >
            种植信息
          </h4>
          <div class="text-sm text-gray-600 pl-7">
            <p class="mb-1">
              <span class="text-gray-500">基地:</span> {{ traceData.farmName || "未填写" }}
            </p>
            <p class="mb-1">
              <span class="text-gray-500">负责人/农户:</span> {{ traceData.farmer || "未填写" }}
            </p>
            <p class="mb-1">
              <span class="text-gray-500">地址:</span> {{ traceData.farmAddress || "未填写" }}
            </p>
            <div class="mt-2" v-if="traceData.farmImageUrl">
              <img
                :src="getFullUrl(traceData.farmImageUrl)"
                alt="种植基地实景"
                class="w-full aspect-video object-cover object-center rounded-md bg-gray-50 mt-2 cursor-zoom-in"
                @click="openPreview(getFullUrl(traceData.farmImageUrl))"
              />
            </div>
          </div>
        </div>

        <!-- 采摘 -->
        <div class="border-b pb-4">
          <h4 class="text-sm font-medium text-gray-700 mb-2 flex items-center">
            <span
              class="w-5 h-5 bg-green-100 text-green-600 rounded-full flex items-center justify-center mr-2 text-xs"
              >2</span
            >
            采摘信息
          </h4>
          <div class="text-sm text-gray-600 pl-7">
            <p class="mb-1">
              <span class="text-gray-500">日期:</span> {{ traceData.harvestDate || "未填写" }}
            </p>
            <p class="mb-1">
              <span class="text-gray-500">采摘人员/团队:</span>
              {{ traceData.harvester || "未填写" }}
            </p>
            <p class="mb-1">
              <span class="text-gray-500">天气:</span> {{ traceData.weather || "未填写" }}
            </p>
            <div class="mt-2" v-if="traceData.harvestImageUrl">
              <img
                :src="getFullUrl(traceData.harvestImageUrl)"
                alt="采摘现场"
                class="w-full aspect-video object-cover object-center rounded-md bg-gray-50 mt-2 cursor-zoom-in"
                @click="openPreview(getFullUrl(traceData.harvestImageUrl))"
              />
            </div>
          </div>
        </div>

        <!-- 检测 -->
        <div class="border-b pb-4">
          <h4 class="text-sm font-medium text-gray-700 mb-2 flex items-center">
            <span
              class="w-5 h-5 bg-green-100 text-green-600 rounded-full flex items-center justify-center mr-2 text-xs"
              >3</span
            >
            检测信息
          </h4>
          <div class="text-sm text-gray-600 pl-7">
            <p class="mb-1">
              <span class="text-gray-500">机构:</span> {{ traceData.inspectionAgency || "未填写" }}
            </p>
            <p class="mb-1">
              <span class="text-gray-500">日期:</span> {{ traceData.inspectionDate || "未填写" }}
            </p>
            <p class="mb-1">
              <span class="text-gray-500">结果:</span>
              <span :class="traceData.isPassed ? 'text-green-500' : 'text-red-500'">
                {{ traceData.isPassed ? "合格" : "不合格" }}
              </span>
            </p>
            <div class="mt-2" v-if="traceData.inspectionReportUrl">
              <img
                :src="getFullUrl(traceData.inspectionReportUrl)"
                alt="检测报告"
                class="w-full aspect-video object-cover object-center rounded-md bg-gray-50 mt-2 cursor-zoom-in"
                @click="openPreview(getFullUrl(traceData.inspectionReportUrl))"
              />
            </div>
          </div>
        </div>

        <!-- 包装 -->
        <div class="border-b pb-4">
          <h4 class="text-sm font-medium text-gray-700 mb-2 flex items-center">
            <span
              class="w-5 h-5 bg-green-100 text-green-600 rounded-full flex items-center justify-center mr-2 text-xs"
              >4</span
            >
            包装信息
          </h4>
          <div class="text-sm text-gray-600 pl-7">
            <p class="mb-1" v-if="traceData.packageDate">
              <span class="text-gray-500">日期:</span> {{ traceData.packageDate }}
            </p>
            <p class="text-sm text-gray-400" v-else>未录入</p>
            <div class="mt-2" v-if="traceData.packageUrl">
              <img
                :src="getFullUrl(traceData.packageUrl)"
                alt="包装过程"
                class="w-full aspect-video object-cover object-center rounded-md bg-gray-50 mt-2 cursor-zoom-in"
                @click="openPreview(getFullUrl(traceData.packageUrl))"
              />
            </div>
          </div>
        </div>

        <!-- 发货 -->
        <!-- <div>
          <h4 class="text-sm font-medium text-gray-700 mb-2 flex items-center">
            <span
              class="w-5 h-5 bg-green-100 text-green-600 rounded-full flex items-center justify-center mr-2 text-xs"
              >5</span
            >
            发货信息
          </h4>
          <div class="text-sm text-gray-600 pl-7">
            <p class="mb-1" v-if="traceData.shipDate">
              <span class="text-gray-500">日期:</span> {{ traceData.shipDate }}
            </p>
            <p class="text-sm text-gray-400" v-else>未发货</p>
          </div>
        </div> -->
      </div>
    </div>
  </div>
  <!-- 大图预览 -->
  <div
    v-if="showPreview"
    class="fixed inset-0 bg-black bg-opacity-80 z-50 flex items-center justify-center p-4"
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
import { computed, ref, onMounted, onUnmounted } from "vue";

const props = defineProps({
  productInfo: {
    type: Object,
    required: true,
    default: () => ({}),
  },
  traceData: {
    type: Object,
    required: true,
    default: () => ({}),
  },
  // 新增 prop：是否校验完整性
  validateAll: {
    type: Boolean,
    default: false,
  },
});

// 判断是否完整（5个核心字段都存在）
const isComplete = computed(() => {
  const data = props.traceData;
  return !!(
    data.farmName &&
    data.harvestDate &&
    data.inspectionDate &&
    data.packageDate &&
    data.shipDate
  );
});

// 计算进度百分比（5个环节，每个20%）
const completedSteps = computed(() => {
  let count = 0;
  if (props.traceData.farmName) count++;
  if (props.traceData.harvestDate) count++;
  if (props.traceData.inspectionDate) count++;
  if (props.traceData.packageDate) count++;
  if (props.traceData.shipDate) count++;
  return count;
});

const progressPercent = computed(() => Math.min(100, completedSteps.value * 20));

// 拼接完整 URL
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

function onKeydown(e: KeyboardEvent) {
  if (e.key === "Escape" && showPreview.value) {
    closePreview();
  }
}

onMounted(() => {
  window.addEventListener("keydown", onKeydown);
});
onUnmounted(() => {
  window.removeEventListener("keydown", onKeydown);
  document.body.style.overflow = "";
});
</script>
