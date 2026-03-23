<template>
  <div class="p-6">
    <div class="flex items-center justify-between mb-6">
      <div>
        <h2 class="text-2xl font-bold text-gray-800">品牌管理</h2>
        <p class="text-sm text-gray-500 mt-1">维护店铺信息与经营类目</p>
      </div>

      <div v-if="merchantStatusText" class="flex items-center gap-2">
        <span class="text-sm text-gray-600">当前状态：</span>
        <span
          class="px-3 py-1 rounded-full text-xs font-medium"
          :class="merchantStatusClass"
        >
          {{ merchantStatusText }}
        </span>
      </div>
    </div>

    <div v-loading="loading" class="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <div v-if="!merchantLoaded" class="text-gray-500">
        暂无商家信息，请先提交商家入驻申请。
      </div>

      <div v-else class="space-y-6">
        <div>
          <label class="block text-gray-700 text-sm font-medium mb-2">
            店铺名称 <span class="text-red-500">*</span>
          </label>
          <input
            v-model="form.name"
            type="text"
            maxlength="100"
            placeholder="请输入店铺名称"
            class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
        </div>

        <div>
          <label class="block text-gray-700 text-sm font-medium mb-2">
            店铺 Logo <span class="text-red-500">*</span>
          </label>
          <ImageUpload v-model="form.logo" :limit="1" :fileSize="2" :fileType="['png', 'jpg', 'jpeg']" />
        </div>

        <div>
          <label class="block text-gray-700 text-sm font-medium mb-2">店铺简介</label>
          <textarea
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

        <div>
          <label class="block text-gray-700 text-sm font-medium mb-2">
            营业/生产执照 <span class="text-red-500">*</span>
          </label>
          <ImageUpload v-model="form.licenseImage" :limit="1" :fileSize="5" :fileType="['png', 'jpg', 'jpeg']" />
        </div>

        <div>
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

        <div class="pt-2">
          <el-button
            type="primary"
            :disabled="!formValid"
            @click="save"
          >
            保存修改
          </el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed, onMounted, ref } from "vue";
import { ElMessage } from "element-plus";
import ImageUpload from "@/components/ImageUpload/index.vue";
import { getCategoryTree } from "@/api/category";
import { getMyMerchant, updateMyMerchant } from "@/api/merchant";

interface CategoryNode {
  id: number;
  name: string;
  description?: string;
  children?: CategoryNode[] | null;
}

interface MerchantForm {
  name: string;
  logo: string;
  description: string;
  licenseImage: string;
  categoryIds: number[];
  status?: number;
}

const loading = ref(false);
const merchantLoaded = ref(false);

const form = ref<MerchantForm>({
  name: "",
  logo: "",
  description: "",
  licenseImage: "",
  categoryIds: [],
  status: undefined,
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
    options.push({ value: node.id, label: `${prefix}${node.name}` });
    if (node.children && node.children.length > 0) {
      options = options.concat(generateCategoryOptions(node.children, level + 1));
    }
  });

  return options;
};

const categoryOptions = computed(() => generateCategoryOptions(categoryTree.value));

const merchantStatusText = computed(() => {
  const s = form.value.status;
  if (s === 0) return "已封禁";
  if (s === 1) return "审核中";
  if (s === 2) return "已上线";
  if (s === 3) return "已拒绝";
  return "";
});

const merchantStatusClass = computed(() => {
  const s = form.value.status;
  if (s === 2) return "bg-green-100 text-green-800";
  if (s === 1) return "bg-blue-100 text-blue-800";
  if (s === 3) return "bg-orange-100 text-orange-800";
  if (s === 0) return "bg-red-100 text-red-800";
  return "bg-gray-100 text-gray-700";
});

const formValid = computed(() => {
  return (
    form.value.name.trim() !== "" &&
    form.value.logo !== "" &&
    form.value.licenseImage !== "" &&
    Array.isArray(form.value.categoryIds) &&
    form.value.categoryIds.length > 0
  );
});

const loadCategoryTree = async () => {
  loadingCategories.value = true;
  try {
    const res = await getCategoryTree();
    if (res?.code === 200) {
      categoryTree.value = res.data || [];
    } else {
      ElMessage.error(res?.msg || "加载分类失败");
    }
  } catch (e) {
    ElMessage.error("加载分类失败");
    console.error(e);
  } finally {
    loadingCategories.value = false;
  }
};

const loadMerchant = async () => {
  loading.value = true;
  try {
    const res = await getMyMerchant();
    if (res?.code === 200 && res.data) {
      merchantLoaded.value = true;
      form.value = {
        name: res.data.name || "",
        logo: res.data.logo || "",
        description: res.data.description || "",
        licenseImage: res.data.licenseImage || "",
        categoryIds: Array.isArray(res.data.categoryIds) ? res.data.categoryIds : [],
        status: res.data.status,
      };
    } else {
      merchantLoaded.value = false;
    }
  } catch (e) {
    merchantLoaded.value = false;
    ElMessage.error("加载商家信息失败");
    console.error(e);
  } finally {
    loading.value = false;
  }
};

const save = async () => {
  if (!formValid.value) return;

  try {
    const res = await updateMyMerchant({
      name: form.value.name,
      logo: form.value.logo,
      description: form.value.description,
      licenseImage: form.value.licenseImage,
      categoryIds: form.value.categoryIds,
    });

    if (res?.code === 200) {
      ElMessage.success("保存成功");
      await loadMerchant();
    } else {
      ElMessage.error(res?.msg || "保存失败");
    }
  } catch (e) {
    ElMessage.error("保存失败");
    console.error(e);
  }
};

onMounted(async () => {
  await Promise.all([loadCategoryTree(), loadMerchant()]);
});
</script>