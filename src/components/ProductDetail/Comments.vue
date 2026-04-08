<template>
  <div class="mt-12">
    <!-- 评分统计 -->
    <div v-if="reviewSummary" class="bg-gray-50 rounded-lg p-6 mb-8">
      <div class="flex items-center justify-between">
        <div class="flex items-center flex-1">
          <div class="text-center mr-12">
            <div class="text-4xl font-bold text-gray-900">
              {{ reviewSummary.averageRating || "0.0" }}
            </div>
            <div class="flex items-center mt-2 justify-center">
              <div class="flex text-yellow-400">
                <i
                  v-for="star in 5"
                  :key="star"
                  :class="[
                    'fas fa-star',
                    star <= Math.floor(reviewSummary.averageRating || 0)
                      ? 'text-yellow-400'
                      : 'text-gray-300',
                  ]"
                ></i>
              </div>
            </div>
            <div class="text-sm text-gray-500 mt-2">{{ reviewSummary.totalReviews }} 条评价</div>
          </div>

          <div class="flex-1 max-w-md">
            <div v-for="n in 5" :key="n" class="flex items-center mb-1.5">
              <span class="text-xs text-gray-500 w-10">{{ 6 - n }} 星</span>
              <div class="flex-1 mx-3 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  class="h-full bg-yellow-400"
                  :style="{
                    width: `${calculateRatingPercentage(6 - n)}%`,
                  }"
                ></div>
              </div>
              <span class="text-xs text-gray-400 w-12 text-right">{{ getRatingCount(6 - n) }}</span>
            </div>
          </div>
        </div>

        <div class="bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex flex-col justify-center min-w-[140px]">
          <div class="flex items-center mb-3">
            <span class="inline-block w-2.5 h-2.5 bg-green-500 rounded-full mr-3"></span>
            <span class="text-sm text-gray-600">好评: {{ reviewSummary.positiveReviews }}</span>
          </div>
          <div class="flex items-center mb-3">
            <span class="inline-block w-2.5 h-2.5 bg-yellow-500 rounded-full mr-3"></span>
            <span class="text-sm text-gray-600">中评: {{ reviewSummary.neutralReviews }}</span>
          </div>
          <div class="flex items-center">
            <span class="inline-block w-2.5 h-2.5 bg-red-500 rounded-full mr-3"></span>
            <span class="text-sm text-gray-600">差评: {{ reviewSummary.negativeReviews }}</span>
          </div>
        </div>
      </div>
    </div>

    <h3 class="text-xl font-bold text-gray-900 mb-6 pb-3 border-b border-gray-200">
      用户评价 ({{ commentData?.total || 0 }})
    </h3>

    <!-- 评论列表 -->
    <div v-if="commentData === null" class="py-10 text-center text-gray-500">
      正在加载评价...
    </div>
    <div v-else-if="(commentData?.data || []).length === 0" class="py-6">
      <el-empty description="暂无评价" />
    </div>
    <div v-else class="space-y-6">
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
</template>

<script lang="ts" setup>
import { ref, onMounted, defineProps } from "vue";
import { getCommentsByProductId, getReviewSummary } from "@/api/review";
import { ElMessage } from "element-plus";

// 定义属性
interface Props {
  productId: number;
}

const props = withDefaults(defineProps<Props>(), {
  productId: 0,
});

// 评价总览
interface ReviewSummary {
  averageRating: number;
  totalReviews: number;
  ratingCount5: number;
  ratingCount4: number;
  ratingCount3: number;
  ratingCount2: number;
  ratingCount1: number;
  positiveReviews: number;
  neutralReviews: number;
  negativeReviews: number;
}

// 单挑评论数据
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

// 分页评论数据
interface CommentResponse {
  data: Comment[];
  total: number;
  pageNum: number;
  pageSize: number;
  totalPages: number;
}

// 评论相关数据
const commentData = ref<CommentResponse | null>(null);
const currentPage = ref<number>(1);
const pageSize = ref<number>(10);

// 评论总体概览
const reviewSummary = ref<ReviewSummary | null>(null);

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

// 计算特定星级的百分比
const calculateRatingPercentage = (stars: number): number => {
  if (!reviewSummary.value || reviewSummary.value.totalReviews === 0) return 0;

  let count = 0;
  switch (stars) {
    case 5:
      count = reviewSummary.value.ratingCount5;
      break;
    case 4:
      count = reviewSummary.value.ratingCount4;
      break;
    case 3:
      count = reviewSummary.value.ratingCount3;
      break;
    case 2:
      count = reviewSummary.value.ratingCount2;
      break;
    case 1:
      count = reviewSummary.value.ratingCount1;
      break;
    default:
      count = 0;
  }

  return Math.round((count / reviewSummary.value.totalReviews) * 100);
};

// 获取特定星级的数量
const getRatingCount = (stars: number): number => {
  if (!reviewSummary.value) return 0;

  switch (stars) {
    case 5:
      return reviewSummary.value.ratingCount5;
    case 4:
      return reviewSummary.value.ratingCount4;
    case 3:
      return reviewSummary.value.ratingCount3;
    case 2:
      return reviewSummary.value.ratingCount2;
    case 1:
      return reviewSummary.value.ratingCount1;
    default:
      return 0;
  }
};

// 加载评论数据
const loadComments = async (page: number = 1) => {
  try {
    // 向后端接口获取评论
    const response = await getCommentsByProductId(props.productId, page, pageSize.value);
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

// 加载评论总结
const loadReviewSummary = async () => {
  try {
    const res = await getReviewSummary(props.productId);
    if (res && res.code === 200) {
      reviewSummary.value = res.data;
    } else {
      console.error("获取评价汇总失败:", res.msg);
    }
  } catch (error) {
    console.error("获取评价汇总失败:", error);
    ElMessage.error("获取评价统计信息失败");
  }
};

// 更改页码
const changePage = (newPage: number) => {
  if (newPage < 1 || newPage > (commentData.value?.totalPages || 1)) {
    return;
  }
  loadComments(newPage);
};

// 打开图片预览事件
const openImagePreview = (image: string, images: string[], index: number) => {
  // 触发自定义事件，让父组件处理
  emit("open-image-preview", { image, images, index });
};

// 定义 emits
const emit = defineEmits<{
  "open-image-preview": [payload: { image: string; images: string[]; index: number }];
}>();

// 初始化数据
onMounted(() => {
  loadComments();
  loadReviewSummary();
});
</script>

<style scoped>
.custom-gap-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(48px, 1fr));
  gap: 3px;
  width: max-content;
  max-width: 100%;
}

.thumbnail-container {
  width: 3rem;
  height: 3rem;
}
</style>
