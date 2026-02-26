<template>
  <!-- 原有内容保持不变 -->
  <main class="flex-1 overflow-auto p-6">
    <!-- Breadcrumb -->
    <div class="mb-6">
      <nav class="text-sm text-gray-500"><span>首页</span> / <span>产品管理</span></nav>
      <!-- <h1 class="text-2xl font-bold text-gray-800 mt-2">产品管理</h1> -->
    </div>

    <!-- Product Management Section -->
    <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-xl font-semibold text-gray-800">产品列表</h2>
        <button
          @click="openAddProductModal"
          class="!rounded-button whitespace-nowrap bg-green-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-green-700"
        >
          <i class="fas fa-plus"></i>
          <span>新增产品</span>
        </button>
      </div>

      <!-- Search and Filters -->
      <div class="mb-6 flex flex-wrap items-end gap-3">
        <!-- 商品名称 -->
        <div class="w-64">
          <input
            v-model="searchForm.title"
            type="text"
            placeholder="搜索产品名称..."
            class="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm h-[32px]"
            @keyup.enter="handleSearch"
          />
        </div>

        <!-- 分类 -->
        <div class="w-64">
          <el-select
            v-model="searchForm.categoryId"
            placeholder="全部分类"
            size="small"
            class="w-full !h-[32px]"
            clearable
            filterable
          >
            <el-option
              v-for="item in categoryOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </div>

        <!-- 状态 -->
        <div class="w-64">
          <el-select
            v-model="searchForm.productStatus"
            placeholder="全部状态"
            size="small"
            class="w-full !h-[32px]"
            clearable
          >
            <el-option :value="1" label="已上架" />
            <el-option :value="0" label="已下架" />
          </el-select>
        </div>

        <!-- 操作按钮组 -->
        <div class="flex gap-2">
          <button
            @click="handleSearch"
            class="whitespace-nowrap bg-green-600 text-white px-3 py-1.5 rounded-lg text-sm hover:bg-green-700 flex items-center gap-1 h-[32px]"
          >
            <i class="fas fa-search text-xs"></i>
            <span>搜索</span>
          </button>
          <button
            @click="resetSearch"
            class="whitespace-nowrap border border-gray-300 text-gray-700 px-3 py-1.5 rounded-lg text-sm hover:bg-gray-50 h-[32px]"
          >
            重置
          </button>
        </div>
      </div>

      <!-- Products Table -->
      <div class="overflow-x-auto">
        <table class="w-full">
          <thead class="bg-gray-50">
            <tr>
              <th
                class="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                产品
              </th>
              <th
                class="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                分类
              </th>
              <th
                class="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                价格
              </th>
              <th
                class="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                库存
              </th>
              <th
                class="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                状态
              </th>
              <th
                class="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                操作
              </th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200">
            <tr v-for="product in products" :key="product.id">
              <td class="py-4 px-4">
                <div class="flex items-center">
                  <img
                    :src="product.image"
                    alt="Product Image"
                    class="w-12 h-12 rounded-md object-cover mr-3"
                  />
                  <span>{{ product.title }}</span>
                  <!-- 使用 title 替代 name -->
                </div>
              </td>
              <td class="py-4 px-4">{{ product.category }}</td>
              <td class="py-4 px-4">¥{{ product.price || "--" }}</td>
              <!-- 价格未在后端数据中返回，暂时显示为 -- -->
              <td class="py-4 px-4">{{ product.stock }}</td>
              <td class="py-4 px-4">
                <span
                  class="px-2 py-1 text-xs rounded-full"
                  :class="getProductStatusClass(product.product_status)"
                >
                  {{ getProductStatusText(product.product_status) }}
                </span>
              </td>
              <td class="py-4 px-4">
                <div class="flex space-x-2">
                  <button
                    class="text-green-600 hover:text-green-800"
                    @click="openEditProductModal(product.id)"
                  >
                    <i class="fas fa-edit"></i>
                  </button>
                  <!-- <button class="text-blue-600 hover:text-blue-800">
                    <i class="fas fa-eye"></i>
                  </button> -->
                  <button
                    class="text-red-600 hover:text-red-800"
                    @click="handleDeleteProduct(product.id)"
                  >
                    <i class="fas fa-trash"></i>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
        <!-- 分页器 -->
        <div class="mt-4 flex justify-end">
          <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :total="total"
            layout="total, prev, pager, next, sizes"
            :page-sizes="[5, 10, 20, 50]"
            @size-change="handlePageSizeChange"
            @current-change="handlePageChange"
          />
        </div>
      </div>
    </div>

    <!-- Add Product Modal -->
    <div
      v-if="showAddProductModal"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
    >
      <div class="bg-white rounded-xl w-full max-w-3xl mx-4 max-h-[80vh] overflow-y-auto">
        <div class="p-6">
          <div class="flex justify-between items-center mb-4">
            <h3 class="text-xl font-semibold text-gray-800">产品信息</h3>
            <button @click="closeAddProductModal" class="text-gray-500 hover:text-gray-700">
              <i class="fas fa-times"></i>
            </button>
          </div>

          <form @submit.prevent="submitProduct" class="space-y-4">
            <!-- 基本信息 -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">分类 *</label>
                <el-select
                  v-model="addProductForm.categoryId"
                  placeholder="请选择商品分类"
                  class="w-full"
                  :loading="loadingCategories"
                  filterable
                  clearable
                >
                  <el-option
                    v-for="item in categoryOptions"
                    :key="item.value"
                    :value="item.value"
                    :label="item.label"
                  >
                    <!-- 使用 el-tooltip 显示描述 -->
                    <el-tooltip
                      :content="item.description || '无描述'"
                      placement="right"
                      effect="light"
                      :disabled="!item.description"
                    >
                      <span>{{ item.label }}</span>
                    </el-tooltip>
                  </el-option>
                </el-select>
                <p v-if="formErrors.categoryId" class="text-red-500 text-xs mt-1">
                  {{ formErrors.categoryId }}
                </p>
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">产品标题 *</label>
                <input
                  v-model="addProductForm.title"
                  type="text"
                  class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                  placeholder="请输入产品标题"
                />
                <p v-if="formErrors.title" class="text-red-500 text-xs mt-1">
                  {{ formErrors.title }}
                </p>
              </div>

              <div class="md:col-span-2">
                <label class="block text-sm font-medium text-gray-700 mb-1">产品简述</label>
                <textarea
                  v-model="addProductForm.brief"
                  class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                  rows="2"
                  placeholder="请输入产品简述"
                ></textarea>
              </div>

              <div class="md:col-span-2">
                <label class="block text-sm font-medium text-gray-700 mb-1">产品描述</label>
                <textarea
                  v-model="addProductForm.description"
                  class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                  rows="3"
                  placeholder="请输入详细产品描述"
                ></textarea>
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">产品状态</label>
                <select
                  v-model.number="addProductForm.productStatus"
                  class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                >
                  <option value="1">已上架</option>
                  <option value="0">已下架</option>
                </select>
              </div>
            </div>

            <!-- SKU 信息 -->
            <div class="border-t pt-4">
              <div class="flex justify-between items-center mb-4">
                <h4 class="font-medium text-gray-800">规格</h4>
                <button
                  type="button"
                  @click="addSku"
                  class="bg-green-600 text-white px-3 py-1 rounded text-sm"
                >
                  + 添加规格
                </button>
              </div>

              <div
                v-for="(sku, index) in addProductForm.skus"
                :key="index"
                class="border border-gray-200 rounded-lg p-4 mb-4"
              >
                <div class="grid grid-cols-1 md:grid-cols-4 gap-3">
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">规格描述 *</label>
                    <input
                      v-model="sku.specification"
                      type="text"
                      class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                      :placeholder="`规格 ${index + 1}`"
                    />
                    <p v-if="formErrors.skus[index]" class="text-red-500 text-xs mt-1">
                      {{ formErrors.skus[index] }}
                    </p>
                  </div>

                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">价格 *</label>
                    <input
                      v-model.number="sku.price"
                      type="number"
                      step="0.01"
                      min="0"
                      class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                      placeholder="价格"
                    />
                  </div>

                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">库存 *</label>
                    <input
                      v-model.number="sku.stock"
                      type="number"
                      min="0"
                      class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                      placeholder="库存"
                    />
                  </div>

                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">规格状态</label>
                    <select
                      v-model.number="sku.skuStatus"
                      class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                    >
                      <option value="1">启用</option>
                      <option value="0">禁用</option>
                    </select>
                  </div>
                </div>

                <div class="mt-2 text-right" v-if="addProductForm.skus.length > 1">
                  <button
                    type="button"
                    @click="removeSku(index)"
                    class="text-red-600 hover:text-red-800 text-sm"
                  >
                    删除规格
                  </button>
                </div>
              </div>
            </div>

            <!-- 图片信息 -->
            <!-- 图片上传区域 -->
            <div class="border-t pt-4">
              <h4 class="font-medium text-gray-800 mb-4">产品图片（最多5张）</h4>

              <!-- 文件选择按钮 -->
              <div class="mb-3">
                <label class="block text-sm font-medium text-gray-700 mb-1">选择图片 *</label>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  @change="handleImageUpload"
                  class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                />
                <p v-if="formErrors.selectedImages" class="text-red-500 text-xs mt-1">
                  {{ formErrors.selectedImages }}
                </p>
              </div>

              <!-- 图片预览：原始图片 + 新选图片 -->
              <div class="flex flex-wrap gap-2">
                <div
                  v-for="img in imageList"
                  v-show="!img.isDeleted"
                  :key="img.id"
                  class="relative w-24 h-24 border rounded-md overflow-hidden"
                >
                  <img
                    :src="img.url || (img.file ? getImagePreviewUrl(img.file) : '')"
                    alt="Preview"
                    class="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    @click="removeImage(img.id)"
                    class="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs"
                  >
                    ×
                  </button>
                </div>
              </div>
            </div>

            <!-- 按钮 -->
            <div class="flex justify-end space-x-3 mt-6">
              <button
                type="button"
                @click="closeAddProductModal"
                class="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                取消
              </button>
              <button
                type="submit"
                class="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                提交
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </main>
</template>

<script lang="ts" setup>
import {
  getProductListByUserId,
  createProduct,
  deleteProduct,
  getProductRelativeInfo,
  updateProduct,
} from "@/api/product";
import { listProduct } from "@/api/product/product";
import { ElMessage, ElMessageBox } from "element-plus";
import { ref, onMounted, computed } from "vue";
import { uploadFile } from "@/api/upload";

// 新增：分类相关
import { getCategoryTree } from "@/api/category";

interface CategoryNode {
  id: number;
  name: string;
  description: string;
  parentId: number;
  children: CategoryNode[] | null;
}

const categoryTree = ref<CategoryNode[]>([]);
const loadingCategories = ref(false);

const loadCategoryTree = async () => {
  loadingCategories.value = true;
  try {
    const res = await getCategoryTree();
    if (res?.code === 200) {
      categoryTree.value = res.data || [];
    }
  } catch (error) {
    console.error("Failed to load category tree:", error);
    ElMessage.error("加载分类失败");
  } finally {
    loadingCategories.value = false;
  }
};

// 用于生成扁平化的选项列表（保留层级缩进）
const generateCategoryOptions = (
  nodes: CategoryNode[],
  level = 0,
): { value: number; label: string; description: string }[] => {
  let options: { value: number; label: string; description: string }[] = [];
  const prefix = "　".repeat(level); // 使用全角空格缩进

  nodes.forEach((node) => {
    options.push({
      value: node.id,
      label: `${prefix}${node.name}`,
      description: node.description || "",
    });
    if (node.children && node.children.length > 0) {
      options = options.concat(generateCategoryOptions(node.children, level + 1));
    }
  });

  return options;
};

// 计算属性：分类选项
const categoryOptions = computed(() => {
  return generateCategoryOptions(categoryTree.value);
});

interface Product {
  id: number;
  title: string;
  image: string;
  category: string;
  product_status: number; // 1表示已上架，0表示已下架
  stock: number;
  price?: number;
}

interface CreateSkuDTO {
  skuId: number;
  specification: string;
  skuStatus: number;
  price: number;
  stock: number;
}

// 修改表单结构以适应文件上传
interface CreateProductForm {
  productId: number;
  categoryId: number | null;
  title: string;
  description: string;
  brief: string;
  productStatus: number;
  skus: CreateSkuDTO[];
  selectedImages: File[]; // 用户选择的原始文件（用于预览和上传）
}

// 后端返回的商品列表
const products = ref<Product[]>([]);
const total = ref(0); // 总条数
const currentPage = ref(1); // 当前页码
const pageSize = ref(10); // 每页数量（可与后端 size 对齐）
const isEditing = ref(false); // 标记当前是编辑模式
const editingProductId = ref<number | null>(null); // 当前编辑的商品 ID

// 添加商品表单相关
const showAddProductModal = ref(false);
// 初始化表单
const addProductForm = ref<CreateProductForm>({
  productId: -1,
  categoryId: null,
  title: "",
  description: "",
  brief: "",
  productStatus: 1,
  skus: [{ skuId: -1, specification: "", skuStatus: 1, price: 0, stock: 0 }],
  selectedImages: [], // 选择的图片
});

// 图片项类型
interface ImageItem {
  id: string; // 唯一标识（用于 v-for key）
  url?: string; // 原始图片 URL（来自后端）
  file?: File; // 新上传的文件
  isDeleted: boolean; // 标记是否被删除（软删除）
}

// 获取图片浏览链接
const getImagePreviewUrl = (file: File): string => {
  if (typeof window !== "undefined" && window.URL) {
    return window.URL.createObjectURL(file);
  }
  return "";
};

// 错误消息
const formErrors = ref({
  title: "",
  categoryId: "",
  skus: [] as string[],
  selectedImages: "", // 对应 selectedImages 验证
});

// 筛选条件
const searchForm = ref({
  title: "", // 商品名称
  categoryId: null, // 分类ID
  productStatus: null, // 状态：1=上架，0=下架，null=全部
});

// 获取产品状态文本和样式
const getProductStatusText = (status: number) => {
  return status === 1 ? "已上架" : "已下架";
};

const getProductStatusClass = (status: number) => {
  return status === 1 ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800";
};

// 添加 SKU
const addSku = () => {
  addProductForm.value.skus.push({
    skuId: -1,
    specification: "",
    skuStatus: 1,
    price: 0,
    stock: 0,
  });
};

// 删除 SKU
const removeSku = (index: number) => {
  if (addProductForm.value.skus.length > 1) {
    addProductForm.value.skus.splice(index, 1);
  }
};

// 处理文件选择（允许多选）
const handleImageUpload = (event: Event) => {
  const target = event.target as HTMLInputElement;
  if (target.files && target.files.length > 0) {
    const newFiles = Array.from(target.files);
    const totalNonDeleted = imageList.value.filter((img) => !img.isDeleted).length;

    if (totalNonDeleted + newFiles.length > 5) {
      ElMessage.warning("最多只能有5张图片");
      return;
    }

    // 添加新图片（标记为 file）
    newFiles.forEach((file, index) => {
      imageList.value.push({
        id: `new-${Date.now()}-${index}`,
        url: undefined,
        file,
        isDeleted: false,
      });
    });

    target.value = "";
  }
};
const removeImage = (id: string) => {
  const img = imageList.value.find((item) => item.id === id);
  if (img) {
    img.isDeleted = true;
  }
};

// 添加图片按钮（可选，实际通过 input 触发）
const addImageInput = () => {
  // 模拟点击 input
  const fileInput = document.createElement("input");
  fileInput.type = "file";
  fileInput.accept = "image/*";
  fileInput.multiple = true;
  fileInput.onchange = (e) => handleImageUpload(e);
  fileInput.click();
};

// 验证表单
const validateForm = (): boolean => {
  let isValid = true;
  formErrors.value.title = "";
  formErrors.value.categoryId = "";
  formErrors.value.skus = [];
  formErrors.value.selectedImages = "";

  if (!addProductForm.value.title.trim()) {
    formErrors.value.title = "标题不能为空";
    isValid = false;
  }

  if (!addProductForm.value.categoryId) {
    formErrors.value.categoryId = "分类ID不能为空";
    isValid = false;
  }

  for (let i = 0; i < addProductForm.value.skus.length; i++) {
    const sku = addProductForm.value.skus[i];
    let skuError = "";
    if (!sku.specification.trim()) skuError += "规格描述不能为空;";
    if (sku.price < 0) skuError += "价格不能为负数;";
    if (sku.stock < 0) skuError += "库存不能为负数;";
    if (skuError) {
      formErrors.value.skus[i] = skuError;
      isValid = false;
    }
  }

  if (addProductForm.value.selectedImages.length === 0 && imageList.value.length === 0) {
    formErrors.value.selectedImages = "至少需要上传一张图片";
    isValid = false;
  } else if (addProductForm.value.selectedImages.length > 5) {
    formErrors.value.selectedImages = "最多只允许上传5张图片";
    isValid = false;
  }

  // 检查有效图片数量（未删除的）
  const validImageCount = imageList.value.filter((img) => !img.isDeleted).length;
  if (validImageCount === 0) {
    formErrors.value.selectedImages = "至少需要1张图片";
    isValid = false;
  } else if (validImageCount > 5) {
    formErrors.value.selectedImages = "最多5张图片";
    isValid = false;
  }

  return isValid;
};

// 提交表单
const submitProduct = async () => {
  if (!validateForm()) return;

  try {
    // 1. 分离需要上传的新图片
    const newImagesToUpload = imageList.value
      .filter((img) => img.file && !img.isDeleted)
      .map((img) => img.file!);

    // 2. 上传新图片
    let uploadedUrls: string[] = [];
    if (newImagesToUpload.length > 0) {
      const uploadPromises = newImagesToUpload.map((file) =>
        uploadFile(file).then((res) => {
          if (res.code === 200) return res.data;
          throw new Error(res.msg || "上传失败");
        }),
      );
      uploadedUrls = await Promise.all(uploadPromises);
    }

    // 3. 收集未删除的原始图片 URL
    const existingUrls = imageList.value
      .filter((img) => img.url && !img.isDeleted)
      .map((img) => img.url!);

    // 4. 合并最终图片列表（顺序：先原始图，再新图）
    const finalImageUrls = [...existingUrls, ...uploadedUrls];

    // 5. 构造 DTO 并提交
    const productDTO = {
      productId: isEditing.value ? editingProductId.value : undefined,
      categoryId: addProductForm.value.categoryId!,
      title: addProductForm.value.title,
      description: addProductForm.value.description,
      brief: addProductForm.value.brief,
      productStatus: addProductForm.value.productStatus,
      skus: addProductForm.value.skus,
      imageUrls: finalImageUrls,
    };

    let response;
    if (isEditing.value) {
      response = await updateProduct(productDTO); // 👈 调用更新接口
    } else {
      response = await createProduct(productDTO);
    }

    if (response?.code === 200) {
      ElMessage.success(isEditing.value ? "产品更新成功" : "产品创建成功");
      closeAddProductModal();
      loadMerchantProductList();
    } else {
      ElMessage.error(response?.msg || (isEditing.value ? "更新失败" : "创建失败"));
    }
  } catch (error: any) {
    console.error("操作失败:", error);
    ElMessage.error(error.message || "操作过程中出错");
  }
};

const resetForm = () => {
  addProductForm.value = {
    productId: -1,
    categoryId: null,
    title: "",
    description: "",
    brief: "",
    productStatus: 1,
    skus: [{ skuId: -1, specification: "", skuStatus: 1, price: 0, stock: 0 }],
    selectedImages: [],
  };
  imageList.value = [];
  isEditing.value = false;
  editingProductId.value = null;
};

// 专门用于新增
const openAddProductModal = () => {
  openProductModal(null);
};

// 专门用于编辑
const openEditProductModal = (productId: number) => {
  openProductModal(productId);
};

// 公共逻辑
const openProductModal = (productId: number | null) => {
  resetForm();
  isEditing.value = !!productId;
  editingProductId.value = productId;

  if (productId) {
    loadProductForEdit(productId);
  }
  showAddProductModal.value = true;
};

// 新增统一图片列表
const imageList = ref<ImageItem[]>([]);

const loadProductForEdit = async (productId: number) => {
  try {
    const res = await getProductRelativeInfo(productId);
    if (res?.code === 200) {
      const data = res.data;
      addProductForm.value = {
        productId: data.productId,
        categoryId: data.categoryId,
        title: data.title,
        description: data.description,
        brief: data.brief,
        productStatus: data.productStatus,
        skus: data.skus.map((sku: any) => ({
          skuId: sku.skuId,
          specification: sku.specification,
          skuStatus: sku.skuStatus,
          price: sku.price,
          stock: sku.stock,
        })),
        selectedImages: [], // 注意：编辑时不直接持有 File 对象，只保留 URL
      };
      // 初始化图片列表：原始图片标记为 url
      imageList.value = (data.imageUrls || []).map((url: string, index: number) => ({
        id: `original-${index}`,
        url,
        file: undefined,
        isDeleted: false,
      }));
    } else {
      ElMessage.error("加载商品信息失败");
    }
  } catch (error) {
    console.error("加载商品详情失败:", error);
    ElMessage.error("加载商品信息出错");
  }
};

// 关闭弹窗
const closeAddProductModal = () => {
  showAddProductModal.value = false;
  resetForm();
};

const loadMerchantProductList = async (page = 1, size = 10) => {
  try {
    const params = {
      current: page,
      size: size,
      title: searchForm.value.title || undefined,
      categoryId: searchForm.value.categoryId || undefined,
      productStatus:
        searchForm.value.productStatus !== null ? searchForm.value.productStatus : undefined,
    };

    const res = await listProduct(params); // 传入整个 params 对象
    if (res?.code === 200 && res.data) {
      const { data, total: totalItems, current, size: pageSizeVal } = res.data;
      products.value = data || [];
      total.value = totalItems || 0;
      currentPage.value = current || 1;
      pageSize.value = pageSizeVal || 10;
    }
  } catch (error) {
    console.error("Failed to load product list:", error);
    ElMessage.error("加载产品列表失败");
  }
};

// 执行搜索（重置到第一页）
const handleSearch = () => {
  currentPage.value = 1;
  loadMerchantProductList(1, pageSize.value);
};

// 可选：添加“重置”按钮
const resetSearch = () => {
  searchForm.value = { title: "", categoryId: null, productStatus: null };
  handleSearch();
};

// 删除商品
const handleDeleteProduct = async (productId: number) => {
  try {
    await ElMessageBox.confirm("确定要删除该产品吗？此操作不可恢复。", "删除确认", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning",
    });

    const res = await deleteProduct(productId);
    if (res?.code === 200) {
      ElMessage.success("产品删除成功");
      loadMerchantProductList(); // 刷新列表
    }
  } catch (error) {
    // 用户点击取消时，ElMessageBox 会 reject Promise，这里不做处理或可选提示
    if (error !== "cancel") {
      ElMessage.error("删除过程中发生错误");
    }
  }
};

// 页面大小改变
const handlePageSizeChange = (newSize: number) => {
  pageSize.value = newSize;
  loadMerchantProductList(1, newSize); // 切换每页数量时回到第一页
};

// 页码改变
const handlePageChange = (newPage: number) => {
  currentPage.value = newPage;
  loadMerchantProductList(newPage, pageSize.value);
};

onMounted(() => {
  loadMerchantProductList();
  loadCategoryTree();
});
</script>
