<!-- src/components/ReviewForm.vue -->
<template>
  <div class="review-form bg-white p-6 rounded-lg shadow">
    <h3 class="text-xl font-semibold mb-4">发表商品评价</h3>

    <!-- 评分 -->
    <div class="mb-4">
      <label class="block text-sm font-medium mb-2">您的评分</label>
      <div class="flex space-x-1">
        <button
          v-for="star in 5"
          :key="star"
          type="button"
          @click="rating = star"
          class="text-2xl focus:outline-none"
          :class="{ 'text-yellow-500': star <= rating, 'text-gray-300': star > rating }"
        >
          ★
        </button>
      </div>
    </div>

    <!-- 评论内容 -->
    <div class="mb-4">
      <label class="block text-sm font-medium mb-2">评价内容</label>
      <el-input
        v-model="content"
        type="textarea"
        :rows="4"
        placeholder="分享您的使用体验..."
        maxlength="500"
        show-word-limit
      />
    </div>

    <!-- 图片上传（最多3张） -->
    <div class="mb-6">
      <label class="block text-sm font-medium mb-2">上传图片（最多3张）</label>
      <ImageUpload
        v-model="imageUrls"
        :limit="3"
        :file-size="5"
        :file-type="['png', 'jpg', 'jpeg']"
        :is-show-tip="true"
      />
    </div>

    <!-- 提交按钮 -->
    <el-button type="primary" :loading="loading" @click="handleSubmit" class="w-full">
      {{ loading ? "提交中..." : "提交评价" }}
    </el-button>
  </div>
</template>

<script lang="ts" setup>
import { ref, watch } from "vue";
import { ElMessage } from "element-plus";
import ImageUpload from "@/components/ImageUpload/index.vue";
import { addProductReview } from "@/api/review";

// Props: 接收 orderDetailId
const props = defineProps<{
  orderDetailId: number;
}>();

// 表单数据
const rating = ref<number>(5);
const content = ref<string>("");
const imageUrls = ref<string>(""); // ImageUpload 返回的是逗号分隔的字符串
const loading = ref<boolean>(false);

// 监听 orderDetailId 变化（可选）
watch(
  () => props.orderDetailId,
  (newId) => {
    if (!newId) {
      ElMessage.warning("无效的订单项ID");
    }
  },
  { immediate: true },
);

// 提交评论
const handleSubmit = async () => {
  const orderId = props.orderDetailId;
  if (!orderId || orderId <= 0) {
    ElMessage.error("缺少有效的订单项ID");
    return;
  }

  if (!content.value.trim()) {
    ElMessage.warning("请输入评价内容");
    return;
  }

  if (rating.value < 1 || rating.value > 5) {
    ElMessage.warning("请选择有效评分");
    return;
  }

  // 处理图片：转为数组（后端需要 List<String>）
  const reviewImages = imageUrls.value
    ? imageUrls.value.split(",").filter((url) => url.trim())
    : [];

  // 构造 DTO
  const dto = {
    orderDetailId: orderId,
    content: content.value.trim(),
    rating: rating.value, // 后端是 Short，但 JSON 中 number 即可
    reviewImages,
  };

  loading.value = true;
  try {
    await addProductReview(dto);
    ElMessage.success("评价提交成功！");

    // 重置表单
    content.value = "";
    rating.value = 5;
    imageUrls.value = "";
  } catch (error) {
    console.error("提交失败:", error);
    ElMessage.error("评价提交失败，请稍后重试");
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.review-form {
  border: 1px solid #e5e7eb;
}
</style>
