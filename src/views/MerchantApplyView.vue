<!-- src/views/MerchantApplyView.vue -->
<template>
  <Header />
  <div class="min-h-screen bg-gray-50" style="padding-top: 60px">
    <!-- Header -->
    <div class="bg-white shadow-sm">
      <div class="container mx-auto px-6 py-4 flex items-center">
        <button
          class="text-gray-600 hover:text-green-600 transition-colors"
          @click="$router.back()"
        >
          <i class="fas fa-arrow-left text-lg"></i>
        </button>
        <h1 class="text-2xl font-semibold text-gray-800 ml-4">商家入驻</h1>
      </div>
    </div>

    <!-- Main Content -->
    <div class="container mx-auto px-6 py-8 max-w-4xl">
      <div class="bg-white rounded-lg shadow-md overflow-hidden">
        <!-- Form Section -->
        <div class="p-8">
          <h2 class="text-xl font-medium text-gray-800 mb-6">填写店铺信息</h2>

          <!-- Store Name -->
          <div class="mb-6">
            <label class="block text-gray-700 text-sm font-medium mb-2" for="storeName">
              店铺名称 <span class="text-red-500">*</span>
            </label>
            <input
              id="storeName"
              v-model="form.name"
              type="text"
              maxlength="100"
              placeholder="请输入店铺名称"
              class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
            <div class="text-xs text-gray-500 mt-1">不超过 100 个字符</div>
          </div>

          <!-- Store Logo -->
          <div class="mb-6">
            <label class="block text-gray-700 text-sm font-medium mb-2">
              店铺 Logo <span class="text-red-500">*</span>
            </label>
            <ImageUpload
              v-model="form.logo"
              :limit="1"
              :fileSize="2"
              :fileType="['png', 'jpg', 'jpeg']"
            />
            <div class="text-xs text-gray-500 mt-1">
              建议尺寸：200×200 像素，支持 JPG/PNG 格式，≤2MB
            </div>
          </div>

          <!-- Store Description -->
          <div class="mb-6">
            <label class="block text-gray-700 text-sm font-medium mb-2" for="description">
              店铺简介
            </label>
            <textarea
              id="description"
              v-model="form.description"
              maxlength="255"
              rows="4"
              placeholder="请简单描述您的店铺特色、主营产品等"
              class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
            ></textarea>
            <div class="text-xs text-gray-500 mt-1 text-right">
              {{ form.description ? form.description.length : 0 }}/255
            </div>
          </div>

          <!-- Business License -->
          <div class="mb-6">
            <label class="block text-gray-700 text-sm font-medium mb-2">
              营业/生产执照 <span class="text-red-500">*</span>
            </label>
            <ImageUpload
              v-model="form.licenseImage"
              :limit="1"
              :fileSize="5"
              :fileType="['png', 'jpg', 'jpeg']"
            />
            <div class="text-xs text-gray-500 mt-1">请上传清晰、完整的营业执照照片，≤5MB</div>
          </div>

          <!-- Business Categories -->
          <div class="mb-8">
            <label class="block text-gray-700 text-sm font-medium mb-2">
              经营类目 <span class="text-red-500">*</span>
            </label>
            <el-select
              v-model="form.categoryIds"
              multiple
              filterable
              collapse-tags
              collapse-tags-tooltip
              class="w-full"
              placeholder="请选择经营类目"
              :loading="loadingCategories"
            >
              <el-option
                v-for="option in categoryOptions"
                :key="option.value"
                :label="option.label"
                :value="option.value"
              />
            </el-select>
            <div class="text-xs text-gray-500 mt-2">支持多选，可输入关键词快速筛选</div>
          </div>
        </div>

        <!-- Notice Section -->
        <div class="bg-green-50 border-t border-green-100 px-8 py-6">
          <h3 class="text-lg font-medium text-green-800 mb-3 flex items-center">
            <i class="fas fa-info-circle mr-2"></i>
            商家入驻须知
          </h3>
          <ul class="text-sm text-gray-700 space-y-2">
            <li class="flex items-start">
              <i class="fas fa-check-circle text-green-500 mt-1 mr-2"></i>
              <span>营业执照需为有效期内的真实证件，且与注册信息一致</span>
            </li>
            <li class="flex items-start">
              <i class="fas fa-check-circle text-green-500 mt-1 mr-2"></i>
              <span>经营类目需与实际经营范围一致，不得超范围经营</span>
            </li>
            <li class="flex items-start">
              <i class="fas fa-check-circle text-green-500 mt-1 mr-2"></i>
              <span>店铺 Logo 需符合平台规范，不得使用侵权或违规内容</span>
            </li>
            <li class="flex items-start">
              <i class="fas fa-check-circle text-green-500 mt-1 mr-2"></i>
              <span>承诺所售农产品质量安全，符合国家相关标准</span>
            </li>
            <li class="flex items-start">
              <i class="fas fa-check-circle text-green-500 mt-1 mr-2"></i>
              <span>平台将在 1-3 个工作日内完成审核，请耐心等待</span>
            </li>
          </ul>
        </div>

        <!-- Submit Section -->
        <div class="bg-white border-t border-gray-200 px-8 py-4">
          <button
            type="button"
            class="w-full py-3 bg-green-600 text-white font-medium !rounded-button whitespace-nowrap hover:bg-green-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
            :disabled="!formValid"
            @click="submitForm"
          >
            提交申请
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from "vue";
import { ElMessage } from "element-plus";
import ImageUpload from "@/components/ImageUpload/index.vue";
import { applyMerchant } from "@/api/merchant";
import Header from "@/components/Common/Header.vue";
import { getCategoryTree } from "@/api/category";

interface CategoryNode {
  id: number;
  name: string;
  description?: string;
  children?: CategoryNode[] | null;
}

interface FormData {
  name: string;
  logo: string;
  description: string;
  licenseImage: string;
  categoryIds: number[];
}

const form = ref<FormData>({
  name: "",
  logo: "",
  description: "",
  licenseImage: "",
  categoryIds: [],
});

const categoryTree = ref<CategoryNode[]>([]);
const loadingCategories = ref(false);

const generateCategoryOptions = (
  nodes: CategoryNode[],
  level = 0,
): { value: number; label: string }[] => {
  let options: { value: number; label: string }[] = [];
  const prefix = "　".repeat(level);

  nodes.forEach((node) => {
    options.push({
      value: node.id,
      label: `${prefix}${node.name}`,
    });

    if (node.children && node.children.length > 0) {
      options = options.concat(generateCategoryOptions(node.children, level + 1));
    }
  });

  return options;
};

const categoryOptions = computed(() => generateCategoryOptions(categoryTree.value));

const loadCategoryTree = async () => {
  loadingCategories.value = true;
  try {
    const res = await getCategoryTree();
    if (res?.code === 200) {
      categoryTree.value = res.data || [];
    } else {
      ElMessage.error(res?.msg || "加载分类失败");
    }
  } catch (error) {
    ElMessage.error("加载分类失败");
    console.error("加载分类失败:", error);
  } finally {
    loadingCategories.value = false;
  }
};

onMounted(() => {
  loadCategoryTree();
});

const formValid = computed(() => {
  return (
    form.value.name.trim() !== "" &&
    form.value.logo !== "" &&
    form.value.licenseImage !== "" &&
    form.value.categoryIds.length > 0
  );
});

const submitForm = async () => {
  if (!formValid.value) return;

  try {
    await applyMerchant(form.value);
    ElMessage.success("申请已提交，请等待审核结果！");
    form.value = { name: "", logo: "", description: "", licenseImage: "", categoryIds: [] };
  } catch (error) {
    ElMessage.error("提交失败，请稍后重试");
    console.error("提交失败:", error);
  }
};
</script>

<style scoped>
/* 移除原 file input 隐藏样式，已不再需要 */
/* 其他样式保留 */
[type="file"] {
  display: none;
}
</style>
