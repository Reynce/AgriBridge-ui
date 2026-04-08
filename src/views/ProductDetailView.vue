<template>
  <Header />
  <BottomSideBar />
  <div class="min-h-screen bg-white" style="padding-top: 60px">
    <!-- 顶部导航栏 -->
    <header class="fixed top-15 left-0 right-0 h-16 bg-white shadow-sm z-50 flex items-center px-8">
      <button class="mr-4 text-gray-700" @click="goBack">
        <i class="fas fa-arrow-left text-lg"></i>
        回到首页
      </button>
      <div class="flex-1 text-center">
        <h1 class="text-lg font-medium text-gray-800">商品详情</h1>
      </div>
      <button class="text-gray-700">
        <i class="fas fa-ellipsis-v text-lg"></i>
      </button>
    </header>

    <!-- 主体内容 -->
    <main class="pt-16 pb-24 max-w-7xl mx-auto px-8">
      <!-- 显示加载状态或错误信息 -->
      <div v-if="!product" class="flex justify-center items-center h-64">
        <div class="text-center">
          <i class="fas fa-spinner fa-spin text-2xl text-green-600"></i>
          <p class="mt-2 text-gray-600">正在加载商品信息...</p>
        </div>
      </div>

      <!-- 商品详情内容 -->
      <div v-else class="grid grid-cols-2 gap-12">
        <!-- 左侧图片区域 -->
        <div
          class="relative h-[600px] bg-gradient-to-br from-green-50 to-emerald-100 rounded-xl overflow-hidden"
        >
          <Swiper
            :modules="swiperModules"
            :pagination="{ clickable: true }"
            :autoplay="{ delay: 3000, disableOnInteraction: false }"
            class="w-full h-full"
          >
            <SwiperSlide v-for="(img, index) in product.imageUrls" :key="index">
              <div class="w-full h-full flex items-center justify-center overflow-hidden">
                <img :src="img" :alt="product.title" class="w-full h-full object-cover" />
              </div>
            </SwiperSlide>
          </Swiper>
        </div>
        <!-- 右侧商品信息 -->
        <div class="py-4">
          <div class="flex justify-between items-start mb-4">
            <h2 class="text-2xl font-bold text-gray-900">{{ product.title }}</h2>
            <span class="bg-green-100 text-green-800 text-sm px-3 py-1 rounded-full">
              {{ product.categoryName }}
            </span>
          </div>
          <div class="mb-6">
            <div class="flex items-baseline space-x-3">
              <span class="text-3xl font-bold text-green-600">¥{{ product.minPrice }}</span>
              <span class="text-xl text-gray-500 line-through">¥{{ product.maxPrice }}</span>
            </div>
            <p class="text-sm text-gray-500 mt-2">
              价格区间：¥{{ product.minPrice }} - ¥{{ product.maxPrice }}
            </p>
          </div>
          <!-- SKU选择 -->
          <div class="mb-8">
            <h3 class="font-medium text-gray-900 mb-3 text-lg">规格选择</h3>
            <div class="space-y-3">
              <div
                v-for="(sku, index) in product.skus"
                :key="sku.id"
                :class="[
                  'border rounded-lg p-4 cursor-pointer transition-all',
                  selectedSkuIndex === index ? 'border-green-500 bg-green-50' : 'border-gray-200',
                ]"
                @click="selectSku(index)"
              >
                <div class="flex justify-between items-center">
                  <span class="font-medium text-base">{{ sku.specification }}</span>
                  <span class="text-green-600 font-bold text-lg">¥{{ sku.price }}</span>
                </div>
                <div class="flex justify-between items-center mt-2 text-sm text-gray-500">
                  <span>库存 {{ sku.stock }} 件</span>
                  <span>{{ sku.skuStatus === 1 ? "有货" : "缺货" }}</span>
                </div>
              </div>
            </div>
          </div>
          <!-- 商品描述 -->
          <div class="mb-8">
            <h3 class="font-medium text-gray-900 mb-3 text-lg">商品详情</h3>
            <div class="prose max-w-none text-gray-700" v-html="product.description"></div>
          </div>
          <div class="border-t border-b border-gray-200 py-6 mb-8">
            <h3 class="font-medium text-gray-900 mb-4 text-lg">店铺信息</h3>
            <div class="flex items-center">
              <img
                v-if="merchant?.logo"
                :src="merchant.logo"
                :alt="merchant.name"
                class="w-20 h-20 rounded-xl object-cover border border-gray-200"
              />
              <div v-else class="bg-gray-100 border border-gray-200 rounded-xl w-20 h-20" />
              <div class="ml-6 min-w-0">
                <h4 class="font-medium text-gray-900 text-lg truncate">
                  {{ merchant?.name || "商家店铺" }}
                </h4>
                <div class="text-sm text-gray-500 mt-2 line-clamp-2">
                  {{ merchant?.description || "暂无店铺简介" }}
                </div>
              </div>
              <button
                class="ml-auto bg-green-100 text-green-700 !rounded-button px-6 py-3 text-base whitespace-nowrap"
                @click="goToShop"
              >
                进店逛逛
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 评论组件 -->
      <ProductComments :product-id="productId" @open-image-preview="handleOpenImagePreview" />

      <!-- 溯源信息 -->
      <TraceabilityPreview :product-info="{}" :trace-data="traceData" :validate-all="true" />
    </main>

    <!-- 图片预览弹窗 -->
    <div
      v-if="showImagePreview"
      class="fixed inset-0 bg-black bg-opacity-80 z-50 flex items-center justify-center p-4"
      @click="closeImagePreview"
    >
      <div class="relative max-w-4xl max-h-full w-full">
        <!-- 关闭按钮 -->
        <button
          class="absolute top-4 right-4 text-white text-2xl z-10 hover:text-gray-300 focus:outline-none"
          @click="closeImagePreview"
        >
          <i class="fas fa-times"></i>
        </button>

        <!-- 导航按钮 -->
        <button
          v-if="currentImages.length > 1"
          class="absolute left-4 top-1/2 transform -translate-y-1/2 text-white text-2xl z-10 hover:text-gray-300 focus:outline-none"
          @click.stop="prevImage"
        >
          <i class="fas fa-chevron-left"></i>
        </button>

        <button
          v-if="currentImages.length > 1"
          class="absolute right-12 top-1/2 transform -translate-y-1/2 text-white text-2xl z-10 hover:text-gray-300 focus:outline-none"
          @click.stop="nextImage"
        >
          <i class="fas fa-chevron-right"></i>
        </button>

        <!-- 图片计数 -->
        <div
          v-if="currentImages.length > 1"
          class="absolute top-4 left-1/2 transform -translate-x-1/2 text-white text-sm bg-black bg-opacity-50 px-3 py-1 rounded"
        >
          {{ currentIndex + 1 }} / {{ currentImages.length }}
        </div>

        <!-- 大图显示 -->
        <div class="flex items-center justify-center h-full">
          <img
            :src="currentImage"
            :alt="`预览图片 ${currentIndex + 1}`"
            class="max-h-[80vh] max-w-full object-contain"
            @click.stop
          />
        </div>
      </div>
    </div>

    <!-- 底部操作栏 -->
    <footer class="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex h-20 z-50">
      <button
        @click="showChat = true"
        class="flex-1 flex flex-col items-center justify-center border-r border-gray-200 group"
      >
        <i class="fas fa-comment-alt text-gray-500 group-hover:text-green-500 text-xl mb-1"></i>
        <span class="text-sm text-gray-600 group-hover:text-green-500">客服</span>
      </button>
      <button
        class="flex-1 flex flex-col items-center justify-center border-r border-gray-200 group"
        :disabled="!product?.merchantId"
        @click="goToShop"
      >
        <i class="fas fa-store text-gray-500 group-hover:text-green-500 text-xl mb-1"></i>
        <span class="text-sm text-gray-600 group-hover:text-green-500">店铺</span>
      </button>
      <button
        @click="toggleFavorite"
        class="flex-1 flex flex-col items-center justify-center border-r border-gray-200 group"
      >
        <i
          :class="[
            isFavorite
              ? 'fas fa-heart text-red-500'
              : 'far fa-heart text-gray-500 group-hover:text-red-500',
            'text-xl mb-1',
          ]"
        ></i>
        <span class="text-sm text-gray-600 group-hover:text-red-500">
          {{ isFavorite ? "已收藏" : "收藏" }}
        </span>
      </button>
      <button
        @click="addToCart"
        class="flex-1 flex items-center justify-center bg-green-500 hover:bg-green-600 !rounded-button whitespace-nowrap"
      >
        <i class="fas fa-shopping-cart text-white text-xl mr-3"></i>
        <span class="text-white font-medium text-lg">加入购物车</span>
      </button>
    </footer>
  </div>
  <MerchantCustomerServiceChat
    v-if="product"
    v-model="showChat"
    :user-id="currentUserId"
    :merchant-id="product.sallerId"
    :merchant-name="merchant?.name || '商家'"
    :product-card="chatProductCard"
  />
</template>

<script lang="ts" setup>
import Header from "@/components/Common/Header.vue";
import ProductComments from "@/components/ProductDetail/Comments.vue"; // 导入评论组件
import { ref, onMounted, onUnmounted, computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { Swiper, SwiperSlide } from "swiper/vue";
import { Pagination, Autoplay } from "swiper/modules";
import { getProductDetail } from "@/api/product";
import { addToCart as addToCartApi } from "@/api/cart";
import { addFavorite, cancelFavorite } from "@/api/favorite";
import { ElMessage } from "element-plus";
import BottomSideBar from "@/components/Common/BottomSideBar.vue";
import { useUserStore } from "@/stores/userStore"; // 如果需要获取用户信息
import MerchantCustomerServiceChat from "@/components/chat/MerchantCustomerServiceChat.vue";
import TraceabilityPreview from "@/components/Traceability/TraceabilityPreview.vue";
import { selectById as getMerchantById } from "@/api/merchant";
// 引入Swiper样式
import "swiper/css";
import "swiper/css/pagination";
import { getTraceabilityByProductId } from "@/api/traceability";

const showChat = ref(false);

const userStore = useUserStore();
const currentUserId = userStore.id; // 从用户认证信息获取

// 使用 route 获取参数
const route = useRoute();
const productId = parseInt(route.params.id as string);
const traceData = ref({});

const router = useRouter();

interface MerchantInfo {
  id: number;
  name: string;
  logo: string;
  description: string;
}

const merchant = ref<MerchantInfo | null>(null);

const loadMerchantInfo = async (merchantId: number) => {
  try {
    const res = await getMerchantById(merchantId);
    if (res?.code === 200) {
      merchant.value = res.data;
    }
  } catch (e) {
    merchant.value = null;
  }
};

const loadTraceData = async () => {
  const res = await getTraceabilityByProductId(productId);
  if (res?.code === 200 && res.data) {
    traceData.value = res.data;
  }
};

// 规格
interface Sku {
  id: number;
  specification: string;
  price: number;
  stock: number;
  skuStatus: number;
}

// 商品信息
interface Product {
  id: number;
  title: string;
  brief: string | null;
  description: string;
  categoryName: string;
  minPrice: number;
  maxPrice: number;
  imageUrls: string[];
  mainImageUrl: string;
  skus: Sku[];
  sallerId: number;
  merchantId: number;
  hasFavorited: boolean;
  [key: string]: any;
}

// 定义商品数据 - 初始值为 undefined
const product = ref<Product | undefined>(undefined);
const selectedSkuIndex = ref<number>(0);
const isFavorite = ref<boolean>(false);

// 图片预览相关数据
const showImagePreview = ref<boolean>(false);
const currentImage = ref<string>("");
const currentImages = ref<string[]>([]);
const currentIndex = ref<number>(0);

// Swiper配置
const swiperModules = [Pagination, Autoplay];

const chatProductCard = computed(() => {
  if (!product.value) return null;
  const sku = product.value.skus?.[selectedSkuIndex.value];
  return {
    productId: product.value.id,
    title: product.value.title,
    imageUrl: product.value.mainImageUrl || product.value.imageUrls?.[0] || "",
    minPrice: product.value.minPrice,
    maxPrice: product.value.maxPrice,
    price: sku?.price ?? product.value.minPrice,
    specification: sku?.specification ?? "",
    skuId: sku?.id ?? null,
    merchantId: product.value.merchantId,
    sallerId: product.value.sallerId,
  };
});

// 选择SKU
const selectSku = (index: number) => {
  if (product.value && product.value.skus[index]?.skuStatus === 1) {
    selectedSkuIndex.value = index;
  }
};

// 添加到购物车
const addToCart = async () => {
  if (!product.value) {
    ElMessage.warning("商品信息尚未加载完成");
    return;
  }

  const selectedSku = product.value.skus[selectedSkuIndex.value];

  if (selectedSku.stock <= 0) {
    ElMessage.warning("该规格商品暂无库存");
    return;
  }

  try {
    const res = await addToCartApi(selectedSku.id, 1);
    if (res && res.code === 200) {
      ElMessage.success("已成功添加到购物车");
    } else {
      ElMessage.error(res.msg || "添加购物车失败");
    }
  } catch (error) {
    console.error("添加购物车失败:", error);
    ElMessage.error("添加购物车失败，请稍后重试");
  }
};

// 切换收藏状态
const toggleFavorite = async () => {
  if (!product.value) return;

  try {
    let res;
    if (isFavorite.value) {
      // 如果当前已收藏，则取消收藏
      res = await cancelFavorite(product.value.id);
      if (res && res.code === 200) {
        isFavorite.value = false;
        product.value.hasFavorited = false;
        ElMessage.success("已取消收藏");
      } else {
        // 请求失败，恢复原状态
        isFavorite.value = true;
        product.value.hasFavorited = true;
        ElMessage.error(res?.msg || "取消收藏失败");
      }
    } else {
      // 如果当前未收藏，则添加收藏
      res = await addFavorite(product.value.id);
      if (res && res.code === 200) {
        isFavorite.value = true;
        product.value.hasFavorited = true;
        ElMessage.success("已收藏此商品");
      } else {
        // 请求失败，恢复原状态
        isFavorite.value = false;
        product.value.hasFavorited = false;
        ElMessage.error(res?.msg || "收藏失败");
      }
    }
  } catch (error) {
    console.error("收藏操作失败:", error);
    // 操作失败，恢复原状态
    isFavorite.value = !isFavorite.value;
    product.value.hasFavorited = !isFavorite.value;
    ElMessage.error("网络错误，请稍后重试");
  }
};
// 返回首页
const goBack = () => {
  // window.history.back();
  router.push("/");
};

// 获取商品信息
const loadProductDetail = async (id: number) => {
  try {
    const res = await getProductDetail(id);
    if (res && res.data) {
      const data = res.data as Product;
      if (Array.isArray(data.skus)) {
        data.skus = [...data.skus].sort((a, b) => {
          const pa = Number(a.price ?? 0);
          const pb = Number(b.price ?? 0);
          if (pa !== pb) return pa - pb;
          return Number(a.id ?? 0) - Number(b.id ?? 0);
        });
      }
      product.value = data;
      selectedSkuIndex.value = 0;
      isFavorite.value = data.hasFavorited;
      if (data.merchantId) {
        loadMerchantInfo(Number(data.merchantId));
      } else {
        merchant.value = null;
      }
    } else {
      ElMessage.error("获取商品详情失败");
    }
  } catch (error) {
    console.error("获取商品详情失败:", error);
    ElMessage.error("获取商品详情失败");
  }
};

const goToShop = () => {
  if (!product.value?.merchantId) return;
  router.push({ name: "shop", params: { merchantId: product.value.merchantId } });
};

// 处理打开图片预览事件
const handleOpenImagePreview = ({
  image,
  images,
  index,
}: {
  image: string;
  images: string[];
  index: number;
}) => {
  currentImage.value = image;
  currentImages.value = images;
  currentIndex.value = index;
  showImagePreview.value = true;
  // 防止背景滚动
  document.body.style.overflow = "hidden";
};

// 打开图片预览
const openImagePreview = (image: string, images: string[], index: number) => {
  handleOpenImagePreview({ image, images, index });
};

// 关闭图片预览
const closeImagePreview = () => {
  showImagePreview.value = false;
  // 恢复背景滚动
  document.body.style.overflow = "";
};

// 显示上一张图片
const prevImage = () => {
  if (currentImages.value.length <= 1) return;
  currentIndex.value =
    (currentIndex.value - 1 + currentImages.value.length) % currentImages.value.length;
  currentImage.value = currentImages.value[currentIndex.value];
};

// 显示下一张图片
const nextImage = () => {
  if (currentImages.value.length <= 1) return;
  currentIndex.value = (currentIndex.value + 1) % currentImages.value.length;
  currentImage.value = currentImages.value[currentIndex.value];
};

onMounted(() => {
  loadProductDetail(productId);
});

// 监听键盘事件
onMounted(async () => {
  await loadTraceData();
  const handleKeyDown = (e: KeyboardEvent) => {
    if (!showImagePreview.value) return;

    if (e.key === "Escape") {
      closeImagePreview();
    } else if (e.key === "ArrowLeft") {
      prevImage();
    } else if (e.key === "ArrowRight") {
      nextImage();
    }
  };

  window.addEventListener("keydown", handleKeyDown);

  // 组件卸载时移除事件监听
  onUnmounted(() => {
    window.removeEventListener("keydown", handleKeyDown);
    // 确保恢复滚动
    document.body.style.overflow = "";
  });
});
</script>

<style scoped>
.prose {
  font-size: 1rem;
  line-height: 1.6;
}
.prose p {
  margin-bottom: 1em;
}
.swiper {
  width: 100%;
  height: 100%;
}
.swiper-slide img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
:deep(.swiper-pagination-bullet-active) {
  background-color: #10b981;
}

/* 自定义网格间距为3px，使用 auto-fill 使列宽自适应 */
.custom-gap-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(48px, 1fr)); /* 最小48px，最大1fr */
  gap: 3px;
  width: max-content; /* 只占用实际内容宽度 */
  max-width: 100%; /* 不超过父容器 */
}

.thumbnail-container {
  width: 3rem; /* 48px */
  height: 3rem; /* 48px */
}
</style>
