<template>
  <Header />
  <div class="min-h-screen bg-white" style="padding-top: 60px">
    <!-- 顶部导航栏 -->
    <header class="fixed top-15 left-0 right-0 h-16 bg-white shadow-sm z-50 flex items-center px-8">
      <button class="mr-4 text-gray-700" @click="goBack">
        <i class="fas fa-arrow-left text-lg"></i>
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
          <!-- 商家信息 -->
          <div class="border-t border-b border-gray-200 py-6 mb-8">
            <h3 class="font-medium text-gray-900 mb-4 text-lg">商家信息</h3>
            <div class="flex items-center">
              <div class="bg-gray-200 border-2 border-dashed rounded-xl w-20 h-20" />
              <div class="ml-6">
                <h4 class="font-medium text-gray-900 text-lg">果园直供店</h4>
                <div class="flex items-center text-sm text-gray-500 mt-2">
                  <i class="fas fa-star text-yellow-400 mr-2"></i>
                  <span>4.8分</span>
                  <span class="mx-3">|</span>
                  <span>销量 12.5万</span>
                </div>
              </div>
              <button
                class="ml-auto bg-green-100 text-green-700 !rounded-button px-6 py-3 text-base whitespace-nowrap"
              >
                进店逛逛
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 评论区 -->
      <div class="mt-12">
        <h3 class="text-xl font-bold text-gray-900 mb-6 pb-3 border-b border-gray-200">
          用户评价 ({{ commentData?.total || 0 }})
        </h3>

        <!-- 评论列表 -->
        <div class="space-y-6">
          <div
            v-for="comment in commentData?.data || []"
            :key="comment.id"
            class="border-b border-gray-100 pb-6 last:border-b-0 last:pb-0"
          >
            <div class="flex">
              <!-- 用户头像 -->
              <div class="flex-shrink-0 mr-4">
                <img
                  :src="comment.userAvatar"
                  :alt="comment.username"
                  class="w-12 h-12 rounded-full object-cover border border-gray-200"
                />
              </div>

              <!-- 评论内容 -->
              <div class="flex-1">
                <div class="flex justify-between items-start">
                  <div>
                    <h4 class="font-medium text-gray-900">{{ comment.username }}</h4>
                    <div class="flex items-center mt-1">
                      <!-- 评分显示 -->
                      <div class="flex text-yellow-400">
                        <i
                          v-for="star in 5"
                          :key="star"
                          :class="[
                            'fas fa-star',
                            star <= comment.rating ? 'text-yellow-400' : 'text-gray-300',
                          ]"
                        ></i>
                      </div>
                      <span class="ml-2 text-sm text-gray-500">{{
                        formatDate(comment.createdAt)
                      }}</span>
                    </div>
                  </div>
                </div>

                <!-- 评论文本 -->
                <p class="mt-3 text-gray-700">{{ comment.content }}</p>

                <!-- 评论图片 -->
                <div
                  v-if="comment.imageUrls && comment.imageUrls.length > 0"
                  class="mt-3 custom-gap-grid"
                >
                  <div
                    v-for="(imageUrl, idx) in comment.imageUrls"
                    :key="idx"
                    class="thumbnail-container relative aspect-square"
                  >
                    <img
                      :src="imageUrl"
                      :alt="`评论图片 ${idx + 1}`"
                      class="w-full h-full object-cover rounded-md border border-gray-200 cursor-pointer hover:opacity-90 transition-opacity"
                      @click="openImagePreview(imageUrl, comment.imageUrls, idx)"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 分页信息 -->
        <div
          v-if="commentData && commentData.totalPages > 1"
          class="mt-8 flex justify-center items-center"
        >
          <nav class="flex items-center space-x-2">
            <button
              @click="changePage(currentPage - 1)"
              :disabled="currentPage <= 1"
              class="px-3 py-1 rounded border border-gray-300 text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
            >
              上一页
            </button>

            <span class="text-sm text-gray-600 mx-2">
              第 {{ currentPage }} 页，共 {{ commentData.totalPages }} 页
            </span>

            <button
              @click="changePage(currentPage + 1)"
              :disabled="currentPage >= commentData.totalPages"
              class="px-3 py-1 rounded border border-gray-300 text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
            >
              下一页
            </button>
          </nav>
        </div>
      </div>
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
        class="flex-1 flex flex-col items-center justify-center border-r border-gray-200 group"
      >
        <i class="fas fa-comment-alt text-gray-500 group-hover:text-green-500 text-xl mb-1"></i>
        <span class="text-sm text-gray-600 group-hover:text-green-500">客服</span>
      </button>
      <button
        class="flex-1 flex flex-col items-center justify-center border-r border-gray-200 group"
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
</template>

<script lang="ts" setup>
import Header from "@/components/Common/Header.vue";
import { ref, onMounted, onUnmounted } from "vue";
import { useRoute } from "vue-router";
import { Swiper, SwiperSlide } from "swiper/vue";
import { Pagination, Autoplay } from "swiper/modules";
import { getProductDetail } from "@/api/product";
import { addToCart as addToCartApi } from "@/api/cart";
import { getCommentsByProductId } from "@/api/review";
import { ElMessage } from "element-plus";

// 使用 route 获取参数
const route = useRoute();
const productId = parseInt(route.params.id as string);

// 引入Swiper样式
import "swiper/css";
import "swiper/css/pagination";

interface Sku {
  id: number;
  specification: string;
  price: number;
  stock: number;
  skuStatus: number;
}

interface Comment {
  id: number;
  userId: number;
  username: string;
  userAvatar: string;
  rating: number;
  content: string;
  imageUrls: string[];
  createdAt: string;
}

interface CommentResponse {
  data: Comment[];
  total: number;
  pageNum: number;
  pageSize: number;
  totalPages: number;
}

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
  sellerId: number;
  hasFavorited: boolean;
  [key: string]: any;
}

// 定义商品数据 - 初始值为 undefined
const product = ref<Product | undefined>(undefined);
const selectedSkuIndex = ref<number>(0);
const isFavorite = ref<boolean>(false);

// 评论相关数据
const commentData = ref<CommentResponse | null>(null);
const currentPage = ref<number>(1);
const pageSize = ref<number>(10);

// 图片预览相关数据
const showImagePreview = ref<boolean>(false);
const currentImage = ref<string>("");
const currentImages = ref<string[]>([]);
const currentIndex = ref<number>(0);

// Swiper配置
const swiperModules = [Pagination, Autoplay];

// 日期格式化函数
const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
};

// 打开图片预览
const openImagePreview = (image: string, images: string[], index: number) => {
  currentImage.value = image;
  currentImages.value = images;
  currentIndex.value = index;
  showImagePreview.value = true;
  // 防止背景滚动
  document.body.style.overflow = "hidden";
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

// 加载评论数据
const loadComments = async (page: number = 1) => {
  try {
    // 向后端接口获取评论
    const response = await getCommentsByProductId(productId, page, pageSize.value);
    if (response && response.data) {
      commentData.value = response.data as CommentResponse;
      currentPage.value = page;
    } else {
      console.error("获取评论数据失败");
    }
  } catch (error) {
    console.error("获取评论数据失败:", error);
    ElMessage.error("获取评论数据失败");
  }
};

// 更改页码
const changePage = (newPage: number) => {
  if (newPage < 1 || newPage > (commentData.value?.totalPages || 1)) {
    return;
  }
  loadComments(newPage);
};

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
const toggleFavorite = () => {
  if (product.value) {
    isFavorite.value = !isFavorite.value;
    product.value.hasFavorited = isFavorite.value;
    const message = isFavorite.value ? "已收藏此商品" : "已取消收藏";
    ElMessage.success(message);
  }
};

// 返回上一页
const goBack = () => {
  window.history.back();
};

// 获取商品信息
const loadProductDetail = async (id: number) => {
  try {
    const res = await getProductDetail(id);
    if (res && res.data) {
      product.value = res.data as Product;
      isFavorite.value = res.data.hasFavorited;

      // 商品加载完成后加载评论
      loadComments();
    } else {
      ElMessage.error("获取商品详情失败");
    }
  } catch (error) {
    console.error("获取商品详情失败:", error);
    ElMessage.error("获取商品详情失败");
  }
};

onMounted(() => {
  loadProductDetail(productId);
});

// 监听键盘事件
onMounted(() => {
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
