<!-- 代码已包含 CSS：使用 TailwindCSS , 安装 TailwindCSS 后方可看到布局样式效果 -->
<template>
  <div class="relative w-full max-w-6xl mx-auto py-8">
    <div class="flex items-center justify-between mb-6">
      <h2 class="text-2xl font-bold text-gray-800">热销农产品推荐</h2>
      <div class="flex items-center space-x-2">
        <button
          class="swiper-button-prev !rounded-button whitespace-nowrap bg-green-50 text-green-600 hover:bg-green-100 px-3 py-1.5 transition-colors shadow-sm"
        >
          <i class="fas fa-chevron-left"></i>
        </button>
        <button
          class="swiper-button-next !rounded-button whitespace-nowrap bg-green-50 text-green-600 hover:bg-green-100 px-3 py-1.5 transition-colors shadow-sm"
        >
          <i class="fas fa-chevron-right"></i>
        </button>
      </div>
    </div>
    <swiper
      :modules="swiperModules"
      :slides-per-view="3"
      :space-between="24"
      :navigation="{
        nextEl: '.swiper-button-next',
        prevEl: '.swiper-button-prev',
      }"
      :pagination="{
        clickable: true,
        el: '.swiper-pagination',
        type: 'bullets',
      }"
      class="w-full"
    >
      <swiper-slide v-for="(product, index) in products" :key="index">
        <div
          @click="openProductDetailPage(product.productId)"
          class="bg-white rounded-lg shadow-md overflow-hidden border border-green-100 hover:shadow-lg transition-shadow h-[370px] flex flex-col cursor-pointer"
        >
          <div class="relative h-48 flex-shrink-0 overflow-hidden">
            <img
              :src="product.mainImage"
              :alt="product.title"
              class="w-full h-full object-cover object-top"
            />
            <div class="absolute top-0 left-0 w-full flex justify-between p-2">
              <div
                v-if="product.hasTraceability"
                class="bg-green-500 text-white text-xs px-2 py-1 rounded-full"
              >
                <i class="fas fa-check-circle mr-1"></i>可溯源认证
              </div>
            </div>
          </div>
          <div class="p-4 flex-grow flex flex-col min-h-0">
            <div class="flex items-center justify-between mb-1 gap-2">
              <h3 class="text-lg font-semibold text-gray-800 truncate" :title="product.title">
                {{ product.title }}
              </h3>
              <!-- 根据 recType 动态展示推荐理由 -->
              <div
                v-if="product.reason"
                :class="recTagClass(product.recType)"
                class="text-[10px] px-1.5 py-0.5 rounded whitespace-nowrap flex-shrink-0"
              >
                {{ product.reason }}
              </div>
            </div>
            <p
              class="text-sm text-gray-500 mb-1 truncate h-5"
              :title="product.brief"
            >
              {{ product.brief || '' }}
            </p>
            <!-- 展示动态标签 -->
            <div class="flex items-center flex-wrap gap-2 mb-1 h-8 overflow-hidden content-start">
              <div class="flex items-center text-yellow-400 text-[10px] flex-shrink-0">
                <i class="fas fa-star"></i>
                <i class="fas fa-star"></i>
                <i class="fas fa-star"></i>
                <i class="fas fa-star"></i>
                <i class="fas fa-star-half-alt"></i>
                <span class="text-gray-400 ml-1">(4.8)</span>
              </div>
              <div class="text-[10px] text-green-600 flex-shrink-0">
                <i class="fas fa-leaf mr-1"></i>有机种植
              </div>
              <!-- 新增: 循环展示后端返回的 tags -->
              <div
                v-for="tag in product.tags"
                :key="tag"
                class="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full flex-shrink-0"
              >
                {{ tag }}
              </div>
            </div>
            <div class="mt-auto border-t border-gray-50 pt-2">
              <div class="flex items-center justify-between mb-1">
                <span class="text-green-600 font-bold text-lg">¥{{ product.price }}</span>
                <span class="text-xs text-gray-400">已售 {{ product.sales }}</span>
              </div>
              <div class="flex items-center justify-between text-sm">
                <span class="text-gray-500 truncate mr-2" :title="product.shopName">
                  <i class="fas fa-store mr-1"></i>{{ product.shopName }}
                </span>
                <span class="text-gray-400 whitespace-nowrap">
                  <i class="fas fa-tag mr-1"></i>{{ product.categoryName }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </swiper-slide>
    </swiper>
    <div class="swiper-pagination mt-6 flex justify-center space-x-2"></div>
  </div>
</template>
<script lang="ts" setup>
import { onMounted, ref } from "vue";
import { Swiper, SwiperSlide } from "swiper/vue";
import { Navigation, Pagination } from "swiper/modules";
import { getRecommendations } from "@/api/recommendation";
const swiperModules = [Navigation, Pagination];
const props = withDefaults(
  defineProps<{
    num?: number;
  }>(),
  {
    num: 5,
  },
);
const products = ref([]);

const recTagClass = (recType: string) => {
  const classMap: Record<string, string> = {
    HOT_SALE: "bg-red-100 text-red-500",
    PERSONALIZED: "bg-blue-100 text-blue-500",
    SIMILAR_ITEM: "bg-indigo-100 text-indigo-500",
    NEW_ARRIVAL: "bg-purple-100 text-purple-500",
    TRACEABILITY_HIGH: "bg-teal-100 text-teal-500",
  };
  return classMap[recType] || "bg-gray-100 text-gray-500";
};

const fetchRecommengations = async () => {
  const res = await getRecommendations(props.num);
  if (res?.code === 200) {
    products.value = res.data;
  }
};

const openProductDetailPage = (productId: number) => {
  window.open(`/product/${productId}`, "_blank");
};

onMounted(async () => {
  await fetchRecommengations();
});
</script>
<style>
@import "swiper/css";
@import "swiper/css/navigation";
@import "swiper/css/pagination";
</style>
<style scoped>
.swiper-pagination-bullet {
  @apply w-3 h-3 bg-gray-300 opacity-100;
}
.swiper-pagination-bullet-active {
  @apply bg-green-500;
}
</style>
