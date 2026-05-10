<template>
  <div class="p-6">
    <div class="flex items-center justify-between mb-6">
      <h2 class="text-2xl font-bold text-gray-800">商品评价总览</h2>
      <el-radio-group v-model="viewMode" @change="handleModeChange">
        <el-radio-button label="all">全部评价</el-radio-button>
        <el-radio-button label="recent">最近一周</el-radio-button>
      </el-radio-group>
    </div>

    <!-- 评价总览卡片 -->
    <div v-if="summary" class="grid grid-cols-4 gap-4 mb-8">
      <div
        class="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center justify-center"
      >
        <div class="text-gray-500 text-sm mb-1">平均评分</div>
        <div class="text-3xl font-bold text-yellow-500">{{ summary.averageRating || "0.0" }}</div>
        <el-rate v-model="summary.averageRating" disabled />
      </div>
      <div
        class="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center justify-center"
      >
        <div class="text-gray-500 text-sm mb-1">评价总数</div>
        <div class="text-3xl font-bold text-blue-600">{{ summary.totalReviews || 0 }}</div>
      </div>
      <div
        class="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center justify-center"
      >
        <div class="text-gray-500 text-sm mb-1">好评数</div>
        <div class="text-3xl font-bold text-green-600">{{ summary.positiveReviews || 0 }}</div>
      </div>
      <div
        class="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center justify-center"
      >
        <div class="text-gray-500 text-sm mb-1">中/差评数</div>
        <div class="text-3xl font-bold text-orange-500">
          {{ (summary.neutralReviews || 0) + (summary.negativeReviews || 0) }}
        </div>
      </div>
    </div>

    <!-- 评价列表 -->
    <div v-loading="loading" class="space-y-4">
      <div
        v-if="reviews.length === 0"
        class="bg-white rounded-xl p-12 text-center shadow-sm border border-gray-100"
      >
        <div class="text-gray-400 mb-2 text-5xl">
          <i class="fas fa-comment-slash"></i>
        </div>
        <p class="text-gray-500 text-lg">暂无相关评价数据</p>
      </div>

      <div
        v-for="review in reviews"
        :key="review.id"
        class="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
      >
        <div class="flex items-start">
          <!-- 商品信息快照 -->
          <div
            class="w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 border border-gray-100 mr-4"
          >
            <img
              :src="review.productMainImage"
              :alt="review.productTitle"
              class="w-full h-full object-cover"
            />
          </div>

          <div class="flex-1 min-w-0">
            <div class="flex items-center justify-between mb-2">
              <h4 class="text-base font-semibold text-gray-900 truncate pr-4">
                {{ review.productTitle }}
              </h4>
              <span class="text-xs text-gray-500">{{ formatDate(review.createdAt) }}</span>
            </div>

            <div class="flex items-center mb-3">
              <div class="flex text-yellow-400 mr-3">
                <i
                  v-for="star in 5"
                  :key="star"
                  :class="[
                    'fas fa-star text-xs',
                    star <= review.rating ? 'text-yellow-400' : 'text-gray-200',
                  ]"
                ></i>
              </div>
              <div class="flex items-center text-sm text-gray-600">
                <img :src="review.userAvatar" class="w-5 h-5 rounded-full mr-2" />
                <span>{{ review.username }}</span>
              </div>
            </div>

            <p
              class="text-gray-700 text-sm leading-relaxed mb-4 bg-gray-50 p-3 rounded-lg border-l-4 border-green-500"
            >
              {{ review.content }}
            </p>

            <!-- 评价图片 -->
            <div
              v-if="review.imageUrls && review.imageUrls.length > 0"
              class="flex flex-wrap gap-2"
            >
              <el-image
                v-for="(url, index) in review.imageUrls"
                :key="index"
                :src="url"
                :preview-src-list="review.imageUrls"
                :initial-index="index"
                fit="cover"
                class="w-16 h-16 rounded-md cursor-pointer border border-gray-200"
              />
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 分页 -->
    <div v-if="total > 0" class="mt-8 flex justify-center">
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :total="total"
        :page-sizes="[10, 20, 50]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handlePageChange"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { getMerchantReviews, getMerchantReviewSummary } from "@/api/review";
import { ElMessage } from "element-plus";
import dayjs from "dayjs";

const loading = ref(false);
const reviews = ref<any[]>([]);
const summary = ref<any>(null);
const total = ref(0);
const currentPage = ref(1);
const pageSize = ref(10);
const viewMode = ref("all");

const fetchSummary = async () => {
  try {
    const res = await getMerchantReviewSummary();
    if (res && res.code === 200) {
      summary.value = res.data;
    }
  } catch (error) {
    console.error("获取评价总览失败:", error);
  }
};

const fetchData = async () => {
  loading.value = true;
  try {
    const params = {
      page: currentPage.value,
      size: pageSize.value,
      recentOnly: viewMode.value === "recent",
    };
    const res = await getMerchantReviews(params);
    if (res && res.data) {
      reviews.value = res.data.data || [];
      total.value = res.data.total || 0;
    }
  } catch (error) {
    console.error("获取评价列表失败:", error);
    ElMessage.error("获取评价列表失败");
  } finally {
    loading.value = false;
  }
};

const handleModeChange = () => {
  currentPage.value = 1;
  fetchData();
};

const handleSizeChange = (val: number) => {
  pageSize.value = val;
  fetchData();
};

const handlePageChange = (val: number) => {
  currentPage.value = val;
  fetchData();
};

const formatDate = (date: string) => {
  return dayjs(date).format("YYYY-MM-DD HH:mm");
};

onMounted(() => {
  fetchData();
  fetchSummary();
});
</script>

<style scoped>
:deep(.el-radio-button__inner) {
  @apply px-6;
}
</style>
