<!-- src/components/Merchant/Traceability.vue -->
<template>
  <div class="min-h-screen bg-gray-50">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <!-- 面包屑导航 -->
      <nav class="flex mb-6" aria-label="Breadcrumb">
        <ol class="flex items-center space-x-2">
          <li>
            <div class="flex items-center">
              <a href="#" class="text-gray-400 hover:text-gray-500">
                <i class="fas fa-home"></i>
              </a>
            </div>
          </li>
          <li>
            <div class="flex items-center">
              <svg
                class="flex-shrink-0 h-5 w-5 text-gray-300"
                xmlns="http://www.w3.org/2000/svg"
                fill="currentColor"
                viewBox="0 0 20 20"
                aria-hidden="true"
              >
                <path d="M5.555 17.776l8-16 .894.448-8 16-.894-.448z" />
              </svg>
              <a href="#" class="ml-2 text-sm font-medium text-gray-500 hover:text-gray-700"
                >商品管理</a
              >
            </div>
          </li>
          <li>
            <div class="flex items-center">
              <svg
                class="flex-shrink-0 h-5 w-5 text-gray-300"
                xmlns="http://www.w3.org/2000/svg"
                fill="currentColor"
                viewBox="0 0 20 20"
                aria-hidden="true"
              >
                <path d="M5.555 17.776l8-16 .894.448-8 16-.894-.448z" />
              </svg>
              <span class="ml-2 text-sm font-medium text-gray-700">溯源信息管理</span>
            </div>
          </li>
        </ol>
      </nav>
      <!-- 主内容区域 -->
      <div class="flex space-x-6">
        <!-- 左侧表单区域 -->
        <div class="w-2/3 space-y-6">
          <!-- 商品基本信息 -->
          <div class="bg-white shadow rounded-lg p-6">
            <h2 class="text-lg font-semibold text-gray-800 mb-4">商品基本信息</h2>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">商品ID</label>
                <input
                  type="text"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50"
                  :value="currentProductId"
                  readonly
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">商品名称</label>
                <input
                  type="text"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50"
                  :value="productInfo.title"
                  readonly
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">商品分类</label>
                <input
                  type="text"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50"
                  :value="productInfo.categoryName"
                  readonly
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">价格范围</label>
                <input
                  type="text"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50"
                  :value="priceRange"
                  readonly
                />
              </div>
              <div class="col-span-2">
                <label class="block text-sm font-medium text-gray-700 mb-1">商品描述</label>
                <div class="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50">
                  <p class="text-gray-700">{{ productInfo.brief || "暂无描述" }}</p>
                </div>
              </div>
              <div class="col-span-2">
                <label class="block text-sm font-medium text-gray-700 mb-1">商品规格</label>
                <div class="border border-gray-200 rounded-md overflow-hidden">
                  <table class="min-w-full divide-y divide-gray-200">
                    <thead class="bg-gray-50">
                      <tr>
                        <th
                          class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                        >
                          规格
                        </th>
                        <th
                          class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                        >
                          价格
                        </th>
                        <th
                          class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                        >
                          库存
                        </th>
                        <th
                          class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                        >
                          状态
                        </th>
                      </tr>
                    </thead>
                    <tbody class="bg-white divide-y divide-gray-200">
                      <tr v-for="sku in productInfo.skus" :key="sku.id">
                        <td class="px-4 py-2 whitespace-nowrap text-sm text-gray-700">
                          {{ sku.specification }}
                        </td>
                        <td class="px-4 py-2 whitespace-nowrap text-sm text-gray-700">
                          ¥{{ sku.price }}
                        </td>
                        <td class="px-4 py-2 whitespace-nowrap text-sm text-gray-700">
                          {{ sku.stock }}
                        </td>
                        <td
                          class="px-4 py-2 whitespace-nowrap text-sm"
                          :class="sku.skuStatus === 1 ? 'text-green-600' : 'text-red-500'"
                        >
                          {{ sku.skuStatus === 1 ? "上架中" : "已下架" }}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
          <!-- 溯源流程管理 -->
          <div class="bg-white shadow rounded-lg p-6">
            <h2 class="text-lg font-semibold text-gray-800 mb-4">溯源流程管理</h2>
            <!-- 种植环节 -->
            <div class="mb-6 border-b border-gray-200 pb-6">
              <div class="flex justify-between items-center mb-4">
                <h3 class="text-md font-medium text-gray-800 flex items-center">
                  <span
                    class="w-6 h-6 bg-green-500 text-white rounded-full flex items-center justify-center mr-2"
                    >1</span
                  >
                  种植环节
                </h3>
                <div class="flex space-x-2">
                  <button
                    @click="saveAll"
                    class="px-3 py-1 bg-green-600 text-white rounded-md text-sm hover:bg-green-700"
                  >
                    <i class="fas fa-save mr-1"></i>保存
                  </button>
                </div>
              </div>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">种植基地名称</label>
                  <input
                    v-model="formData.farmName"
                    type="text"
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                    placeholder="请输入基地名称"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1"
                    >负责人/农户姓名</label
                  >
                  <input
                    v-model="formData.farmer"
                    type="text"
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                    placeholder="请输入负责人姓名"
                  />
                </div>
                <div class="col-span-2">
                  <label class="block text-sm font-medium text-gray-700 mb-1">基地详细地址</label>
                  <input
                    v-model="formData.farmAddress"
                    type="text"
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                    placeholder="请输入基地详细地址"
                  />
                </div>
                <div class="col-span-2">
                  <label class="block text-sm font-medium text-gray-700 mb-1">基地实景图</label>
                  <ImageUpload
                    v-model="formData.farmImageUrl"
                    :limit="1"
                    :file-size="2"
                    :file-type="['png', 'jpg', 'jpeg', 'gif']"
                    is-show-tip
                  />
                </div>
              </div>
            </div>
            <!-- 采摘环节 -->
            <div class="mb-6 border-b border-gray-200 pb-6">
              <div class="flex justify-between items-center mb-4">
                <h3 class="text-md font-medium text-gray-800 flex items-center">
                  <span
                    class="w-6 h-6 bg-green-500 text-white rounded-full flex items-center justify-center mr-2"
                    >2</span
                  >
                  采摘环节
                </h3>
                <div class="flex space-x-2">
                  <button
                    @click="saveAll"
                    class="px-3 py-1 bg-green-600 text-white rounded-md text-sm hover:bg-green-700"
                  >
                    <i class="fas fa-save mr-1"></i>保存
                  </button>
                </div>
              </div>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">采摘日期</label>
                  <input
                    v-model="formData.harvestDate"
                    type="date"
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">采摘人员或团队</label>
                  <input
                    v-model="formData.harvester"
                    type="text"
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                    placeholder="请输入采摘人员"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">采摘当日天气</label>
                  <input
                    v-model="formData.weather"
                    type="text"
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                    placeholder="请输入天气情况"
                  />
                </div>
                <div class="col-span-2">
                  <label class="block text-sm font-medium text-gray-700 mb-1">采摘现场图</label>
                  <ImageUpload
                    v-model="formData.harvestImageUrl"
                    :limit="1"
                    :file-size="2"
                    :file-type="['png', 'jpg', 'jpeg', 'gif']"
                    is-show-tip
                  />
                </div>
              </div>
            </div>
            <!-- 检测环节 -->
            <div class="mb-6 border-b border-gray-200 pb-6">
              <div class="flex justify-between items-center mb-4">
                <h3 class="text-md font-medium text-gray-800 flex items-center">
                  <span
                    class="w-6 h-6 bg-green-500 text-white rounded-full flex items-center justify-center mr-2"
                    >3</span
                  >
                  检测环节
                </h3>
                <div class="flex space-x-2">
                  <button
                    @click="saveAll"
                    class="px-3 py-1 bg-green-600 text-white rounded-md text-sm hover:bg-green-700"
                  >
                    <i class="fas fa-save mr-1"></i>保存
                  </button>
                </div>
              </div>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">检测机构名称</label>
                  <input
                    v-model="formData.inspectionAgency"
                    type="text"
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                    placeholder="请输入检测机构"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">检测日期</label>
                  <input
                    v-model="formData.inspectionDate"
                    type="date"
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">检测结果</label>
                  <div class="mt-1">
                    <label class="inline-flex items-center">
                      <input
                        v-model="formData.isPassed"
                        type="radio"
                        class="form-radio text-green-500"
                        :value="true"
                      />
                      <span class="ml-2">合格</span>
                    </label>
                    <label class="inline-flex items-center ml-6">
                      <input
                        v-model="formData.isPassed"
                        type="radio"
                        class="form-radio text-red-500"
                        :value="false"
                      />
                      <span class="ml-2">不合格</span>
                    </label>
                  </div>
                </div>
                <div class="col-span-2">
                  <label class="block text-sm font-medium text-gray-700 mb-1">检测报告</label>
                  <!-- 注意：当前 ImageUpload 仅支持图片，若需 PDF 需扩展组件 -->
                  <ImageUpload
                    v-model="formData.inspectionReportUrl"
                    :limit="1"
                    :file-size="5"
                    :file-type="['png', 'jpg', 'jpeg', 'pdf']"
                    is-show-tip
                  />
                </div>
              </div>
            </div>
            <!-- 包装环节 -->
            <div class="mb-6 border-b border-gray-200 pb-6">
              <div class="flex justify-between items-center mb-4">
                <h3 class="text-md font-medium text-gray-800 flex items-center">
                  <span
                    class="w-6 h-6 bg-green-500 text-white rounded-full flex items-center justify-center mr-2"
                    >4</span
                  >
                  包装环节
                </h3>
                <div class="flex space-x-2">
                  <button
                    @click="saveAll"
                    class="px-3 py-1 bg-green-600 text-white rounded-md text-sm hover:bg-green-700"
                  >
                    <i class="fas fa-save mr-1"></i>保存
                  </button>
                </div>
              </div>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">包装日期</label>
                  <input
                    v-model="formData.packageDate"
                    type="date"
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">包装规格</label>
                  <input
                    v-model="formData.packageSpec"
                    type="text"
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                    placeholder="如：5斤/礼盒、10kg/箱"
                  />
                </div>
                <div class="col-span-2">
                  <label class="block text-sm font-medium text-gray-700 mb-1">包装过程图</label>
                  <ImageUpload
                    v-model="formData.packageUrl"
                    :limit="1"
                    :file-size="2"
                    :file-type="['png', 'jpg', 'jpeg', 'gif']"
                    is-show-tip
                  />
                </div>
              </div>
            </div>
            <!-- 发货环节 -->
            <div class="mb-6">
              <div class="flex justify-between items-center mb-4">
                <h3 class="text-md font-medium text-gray-800 flex items-center">
                  <span
                    class="w-6 h-6 bg-green-500 text-white rounded-full flex items-center justify-center mr-2"
                    >5</span
                  >
                  发货环节
                </h3>
                <div class="flex space-x-2">
                  <button
                    @click="saveAll"
                    class="px-3 py-1 bg-green-600 text-white rounded-md text-sm hover:bg-green-700"
                  >
                    <i class="fas fa-save mr-1"></i>保存
                  </button>
                </div>
              </div>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">发货日期</label>
                  <input
                    v-model="formData.shipDate"
                    type="date"
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">物流公司</label>
                  <input
                    v-model="formData.logistics"
                    type="text"
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                    placeholder="请输入物流公司名称"
                  />
                </div>
              </div>
            </div>
            <!-- 批量操作按钮 -->
            <div class="flex justify-end space-x-4 mt-6">
              <button
                class="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                @click="resetForm"
              >
                <i class="fas fa-redo mr-2"></i>重置
              </button>
              <button
                class="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                @click="saveAll"
              >
                <i class="fas fa-save mr-2"></i>保存全部
              </button>
            </div>
          </div>
        </div>
        <!-- 右侧预览区域 -->
        <div class="w-1/3">
          <!-- 商品卡片 -->
          <div class="border rounded-lg overflow-hidden mb-6">
            <div class="relative h-48 bg-gray-100 overflow-hidden">
              <img
                :src="
                  productInfo.mainImageUrl ||
                  'https://ai-public.mastergo.com/ai/img_res/1772365913378xYz9wV2uT4sR6qP8mN3kL.jpg'
                "
                alt="商品主图"
                class="w-full h-full object-cover"
              />
            </div>
            <div class="p-4">
              <h3 class="text-xl font-semibold text-gray-800 mb-2">
                {{ productInfo.title }}
              </h3>
              <p class="text-gray-600 text-sm mb-4">
                {{ productInfo.brief || "暂无描述" }}
              </p>
              <div class="flex justify-between items-center">
                <span class="text-green-600 font-bold"
                  >¥{{ productInfo.minPrice }} - ¥{{ productInfo.maxPrice }}</span
                >
              </div>
            </div>
          </div>
          <h2 class="text-lg font-semibold text-gray-800 mb-4">商品页展示效果</h2>
          <TraceabilityPreview :product-info="productInfo" :trace-data="formData" />
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted, computed } from "vue";
import ImageUpload from "@/components/ImageUpload/index.vue";
import { getProductDetail } from "@/api/product";
import TraceabilityPreview from "../Traceability/TraceabilityPreview.vue";
import { useRoute } from "vue-router";
import {
  addTraceability,
  getTraceabilityByProductId,
  updateTraceability,
} from "@/api/traceability";
import { ElMessage } from "element-plus";

const route = useRoute();
const currentProductId = Number(route.params.id);

// 表单数据：字段名与后端 ProductTraceability 实体完全一致
const formData = ref({
  id: null as number | null,
  productId: currentProductId,
  // 种植环节
  farmName: "",
  farmAddress: "",
  farmer: "",
  farmImageUrl: "", // ✅ 修正为 farmImageUrl
  // 采摘环节
  harvestDate: "",
  harvester: "",
  weather: "",
  harvestImageUrl: "", // ✅ 修正为 harvestImageUrl
  // 检测环节
  inspectionAgency: "",
  inspectionDate: "",
  isPassed: true,
  inspectionReportUrl: "", // ✅ 修正为 inspectionReportUrl
  // 包装环节
  packageDate: "",
  packageSpec: "",
  packageUrl: "", // ⚠️ 注意：后端字段是 packageUrl（不是 packageImageUrl）
  // 发货环节
  shipDate: "",
  logistics: "",
});

const productInfo = ref({
  id: 0,
  title: "",
  brief: "",
  description: "",
  categoryName: "",
  minPrice: 0,
  maxPrice: 0,
  mainImageUrl: "",
  imageUrls: [] as string[],
  skus: [] as Array<{
    id: number;
    specification: string;
    price: number;
    stock: number;
    skuStatus: number;
  }>,
});

// 计算价格范围显示
const priceRange = computed(() => {
  const min = productInfo.value.minPrice;
  const max = productInfo.value.maxPrice;
  return min === max ? `¥${min}` : `¥${min} - ¥${max}`;
});

const loadProductInfo = async () => {
  const res = await getProductDetail(currentProductId);
  if (res?.code === 200) {
    productInfo.value = res.data;
  }
};

const loadTracebility = async () => {
  const res = await getTraceabilityByProductId(currentProductId);
  if (res?.code === 200 && res.data) {
    formData.value = res.data;
  }
};

// 重置表单
const resetForm = () => {
  Object.assign(formData.value, {
    farmName: "",
    farmAddress: "",
    farmer: "",
    farmImageUrl: "", // ✅
    harvestDate: "",
    harvester: "",
    weather: "",
    harvestImageUrl: "", // ✅
    inspectionAgency: "",
    inspectionDate: "",
    isPassed: true,
    inspectionReportUrl: "", // ✅
    packageDate: "",
    packageSpec: "",
    packageUrl: "", // ⚠️ 注意这里是 packageUrl
    shipDate: "",
    logistics: "",
  });
};

// 保存全部
const saveAll = async () => {
  const hasId = formData.value.id != null; // ✅ 直接判断是否有 id

  const res = hasId
    ? await updateTraceability(formData.value)
    : await addTraceability(formData.value);

  if (res?.code === 200) {
    ElMessage.success("保存成功");
    // 重新加载以确保 formData 包含最新 id
    await loadTracebility();
  }
};

onMounted(async () => {
  await loadProductInfo();
  await loadTracebility();
});
</script>

<style scoped>
/* 自定义样式 */
.form-radio {
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  width: 1rem;
  height: 1rem;
  border: 1px solid #d1d5db;
  border-radius: 50%;
  outline: none;
  cursor: pointer;
  position: relative;
}
.form-radio:checked {
  border-color: #10b981;
}
.form-radio:checked::after {
  content: "";
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 0.5rem;
  height: 0.5rem;
  background-color: #10b981;
  border-radius: 50%;
}
/* 输入框聚焦效果 */
input:focus,
textarea:focus {
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.2);
  transition: all 0.2s ease-in-out;
}
/* 按钮悬停效果 */
button:hover {
  transition: all 0.2s ease-in-out;
}
</style>
