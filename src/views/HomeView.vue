<script setup>
import Header from "../components/Common/Header.vue";
import BottomSideBar from "@/components/Common/BottomSideBar.vue";
import RecommendationCarousel from "@/components/Common/RecommendationCarousel.vue";
import { ref, onMounted, onUnmounted, nextTick } from "vue";
import { getProductOverviewList } from "@/api/product";
import { addToCart } from "@/api/cart";
import { getSkuListByProductId } from "@/api/sku"; // 导入SKU API
import { getCategoryTree } from "@/api/category";
import { useRouter } from "vue-router";
import { ElMessage, ElDialog, ElRadioGroup, ElRadio, ElButton } from "element-plus";

const router = useRouter();
const products = ref([]);
const current = ref(1);
const size = ref(12);
const loadingProducts = ref(false);
const finished = ref(false);
const loadMoreRef = ref(null);
let observer = null;
const queryVersion = ref(0);
const keyword = ref("");
const selectedCategoryId = ref(0);
const categoryTree = ref([]);
const categoryOptions = ref([]);
const skuDialogVisible = ref(false);
const selectedSku = ref(null);
const skuList = ref([]);
const currentProductId = ref(null);

// 打开商品详情页
const openProductDetailPage = (productId) => {
  window.open(`/product/${productId}`, "_blank");
};

// 显示SKU选择弹窗
const showSkuSelection = async (productId) => {
  try {
    currentProductId.value = productId;
    const res = await getSkuListByProductId(productId);
    if (res && res.code === 200) {
      skuList.value = res.data || [];
      if (skuList.value.length > 0) {
        // 默认选择第一个SKU
        selectedSku.value = skuList.value[0].id;
        skuDialogVisible.value = true;
      } else {
        ElMessage.warning("该商品暂无规格可选");
      }
    } else {
      ElMessage.error(res.message || "获取商品规格失败");
    }
  } catch (error) {
    console.error("获取商品规格失败:", error);
    ElMessage.error("获取商品规格失败");
  }
};

// 添加商品到购物车
const handleAddToCart = async (productId) => {
  try {
    // 获取SKU列表
    const res = await getSkuListByProductId(productId);
    if (res && res.code === 200 && res.data && res.data.length > 0) {
      // 如果有多个SKU，显示选择弹窗
      if (res.data.length > 1) {
        skuList.value = res.data;
        selectedSku.value = res.data[0].id;
        currentProductId.value = productId;
        skuDialogVisible.value = true;
      } else {
        // 如果只有一个SKU，直接添加到购物车
        const skuId = res.data[0].id;
        const cartRes = await addToCart(skuId, 1);
        if (cartRes && cartRes.code === 200) {
          ElMessage.success("添加购物车成功");
        } else {
          ElMessage.error(cartRes.message || "添加购物车失败");
        }
      }
    } else if (res && res.data && res.data.length === 0) {
      ElMessage.warning("该商品暂无规格可选");
    } else {
      ElMessage.error(res.message || "获取商品规格失败");
    }
  } catch (error) {
    console.error("操作失败:", error);
    ElMessage.error("操作失败");
  }
};

// 确认添加到购物车
const confirmAddToCart = async () => {
  if (!selectedSku.value) {
    ElMessage.warning("请选择商品规格");
    return;
  }

  try {
    const res = await addToCart(selectedSku.value, 1);
    if (res && res.code === 200) {
      ElMessage.success("添加购物车成功");
      skuDialogVisible.value = false;
      selectedSku.value = null;
    } else {
      ElMessage.error(res.message || "添加购物车失败");
    }
  } catch (error) {
    console.error("添加购物车失败:", error);
    ElMessage.error("添加购物车失败");
  }
};

const buildCategoryOptions = (nodes, level = 0) => {
  const result = [];
  const prefix = "　".repeat(level);
  (nodes || []).forEach((n) => {
    result.push({ value: n.id, label: `${prefix}${n.name}` });
    if (n.children && n.children.length > 0) {
      result.push(...buildCategoryOptions(n.children, level + 1));
    }
  });
  return result;
};

const loadCategories = async () => {
  try {
    const res = await getCategoryTree();
    if (res?.code === 200) {
      categoryTree.value = res.data || [];
      categoryOptions.value = buildCategoryOptions(categoryTree.value);
    }
  } catch (e) {
    console.error("加载分类失败:", e);
  }
};

const resetAndSearch = async () => {
  queryVersion.value += 1;
  current.value = 1;
  finished.value = false;
  products.value = [];
  await loadNextPage();
};

const loadNextPage = async () => {
  if (loadingProducts.value || finished.value) return;
  const localVersion = queryVersion.value;
  loadingProducts.value = true;
  try {
    const params = {
      current: current.value,
      size: size.value,
      keyword: keyword.value && keyword.value.trim() ? keyword.value.trim() : undefined,
      categoryId: selectedCategoryId.value > 0 ? selectedCategoryId.value : undefined,
    };
    const res = await getProductOverviewList(params);
    if (localVersion !== queryVersion.value) return;
    const page = res?.data;
    const list = page?.data || [];

    if (current.value === 1) {
      products.value = list;
    } else {
      products.value = products.value.concat(list);
    }

    const pages = Number(page?.pages || 0);
    if (pages > 0 && current.value >= pages) {
      finished.value = true;
    } else if (list.length === 0) {
      finished.value = true;
    } else {
      current.value += 1;
    }
  } catch (error) {
    console.error("获取商品数据失败:", error);
  } finally {
    loadingProducts.value = false;
  }
};

const initInfiniteScroll = async () => {
  await nextTick();
  if (!loadMoreRef.value) return;

  observer = new IntersectionObserver(
    (entries) => {
      const entry = entries[0];
      if (entry && entry.isIntersecting) {
        loadNextPage();
      }
    },
    { root: null, rootMargin: "200px", threshold: 0 },
  );
  observer.observe(loadMoreRef.value);
};

onMounted(async () => {
  await loadCategories();
  await loadNextPage();
  await initInfiniteScroll();
});

onUnmounted(() => {
  if (observer) {
    observer.disconnect();
    observer = null;
  }
});
</script>

<template>
  <!-- 头部 -->
  <Header />
  <!-- 右下侧边栏 -->
  <BottomSideBar />

  <div class="agri-home" style="padding-top: 80px">
    <!-- 主内容区域 -->
    <main class="main-content">
      <!-- 轮播图区域 -->
      <section class="carousel-section">
        <div class="carousel">
          <div class="carousel-content">
            <h2 class="carousel-title">新鲜水果蔬菜，从田间到餐桌</h2>
            <p class="carousel-desc">精选优质农产品，健康生活每一天</p>
            <div class="carousel-tags">
              <span class="tag">新鲜直达</span>
              <span class="tag">有机认证</span>
              <span class="tag">产地直供</span>
            </div>
            <button class="carousel-btn">立即选购</button>
          </div>
          <div class="carousel-image">
            <img
              src="https://images.unsplash.com/photo-1542838132-92c53300491e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=500&q=80"
              alt="新鲜农产品"
            />
          </div>
        </div>
      </section>

      <RecommendationCarousel />

      <!-- 商品列表区域 -->
      <section class="product-section">
        <div class="product-header">
          <h2 class="section-title">商品浏览</h2>
          <div class="filters">
            <el-input
              v-model="keyword"
              placeholder="搜索商品名称/关键词"
              clearable
              class="filter-input"
              @keyup.enter="resetAndSearch"
            />
            <el-select
              v-model="selectedCategoryId"
              filterable
              class="filter-select"
              placeholder="选择分类"
              @change="resetAndSearch"
            >
              <el-option :value="0" label="全部分类" />
              <el-option
                v-for="opt in categoryOptions"
                :key="opt.value"
                :value="opt.value"
                :label="opt.label"
              />
            </el-select>
            <el-button type="primary" @click="resetAndSearch">搜索</el-button>
            <el-button
              @click="
                keyword = '';
                selectedCategoryId = 0;
                resetAndSearch();
              "
            >
              重置
            </el-button>
          </div>
        </div>
        <div class="product-list">
          <div v-for="product in products" :key="product.id" class="product-item">
            <div class="product-image" @click="openProductDetailPage(product.id)">
              <img :src="product.mainImageUrl" :alt="product.title" class="product-cover" />
              <div class="product-hover-info">
                <h3>{{ product.title }}</h3>
                <p>{{ product.brief || product.categoryName }}</p>
                <div class="product-meta">
                  <span class="category">分类: {{ product.categoryName }}</span>
                  <span class="price-range">¥{{ product.minPrice }} - ¥{{ product.maxPrice }}</span>
                </div>
              </div>
            </div>
            <div class="product-info">
              <h3 class="product-title">{{ product.title }}</h3>
              <p class="product-brief">{{ product.brief || product.categoryName }}</p>
              <div class="product-footer">
                <span class="product-price">¥{{ product.minPrice }}</span>
                <div style="display: flex; gap: 10px">
                  <button class="add-to-cart-btn" @click="handleAddToCart(product.id)">
                    加入购物车
                  </button>
                  <button
                    class="add-to-cart-btn"
                    style="background-color: dodgerblue"
                    @click="openProductDetailPage(product.id)"
                  >
                    查看详情
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="mt-6 flex justify-center">
          <div v-if="loadingProducts" class="text-gray-500 text-sm">正在加载更多商品...</div>
          <div v-else-if="finished" class="text-gray-400 text-sm">没有更多商品了</div>
        </div>
        <div ref="loadMoreRef" class="h-1"></div>
      </section>
    </main>

    <!-- 页脚 -->
    <footer class="footer">
      <p>© 2026 助农销售服务平台 | 让优质农产品走进千家万户</p>
    </footer>
  </div>

  <!-- SKU选择弹窗 -->
  <el-dialog
    v-model="skuDialogVisible"
    title="选择商品规格"
    width="400px"
    :close-on-click-modal="false"
  >
    <div v-if="skuList.length > 0">
      <p style="margin-bottom: 15px; font-weight: bold">请选择规格：</p>
      <el-radio-group v-model="selectedSku" style="display: block">
        <div v-for="sku in skuList" :key="sku.id" style="margin-bottom: 10px">
          <el-radio :label="sku.id" style="width: 100%">
            <div
              style="
                display: flex;
                justify-content: space-between;
                align-items: center;
                width: 100%;
              "
            >
              <span>{{ sku.specification }}</span>
              <div>
                <span style="color: #00c853; font-weight: bold">¥{{ sku.price }}</span>
                <span style="margin-left: 10px; color: #999">库存: {{ sku.stock }}</span>
              </div>
            </div>
          </el-radio>
        </div>
      </el-radio-group>
    </div>

    <template #footer>
      <span class="dialog-footer">
        <el-button @click="skuDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmAddToCart">确定</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<style scoped>
.agri-home {
  min-height: 100vh;
  background: linear-gradient(135deg, #f0f9ff 0%, #e6f7ff 100%);
  font-family: "微软雅黑", "Microsoft YaHei", Arial, sans-serif;
}

.main-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px;
}

.carousel-section {
  margin-bottom: 32px;
}

.carousel {
  display: flex;
  background: white;
  border-radius: 14px;
  overflow: hidden;
  box-shadow: 0 4px 16px rgba(0, 150, 136, 0.1);
  transition: box-shadow 0.3s;
  height: 300px;
}

.carousel:hover {
  box-shadow: 0 6px 20px rgba(0, 150, 136, 0.15);
}

.carousel-content {
  flex: 1;
  padding: 40px 40px 40px 60px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  background: linear-gradient(135deg, #f0f9ff 0%, #e6f7ff 100%);
}

.carousel-title {
  font-size: 1.8rem;
  font-weight: bold;
  margin-bottom: 12px;
  color: #00665c;
}

.carousel-desc {
  font-size: 1.1rem;
  margin-bottom: 20px;
  color: #4a5568;
}

.carousel-tags {
  margin-bottom: 20px;
}

.tag {
  display: inline-block;
  background: #00c853;
  color: white;
  border-radius: 20px;
  padding: 6px 12px;
  margin-right: 10px;
  font-size: 0.9rem;
}

.carousel-btn {
  background: #00c853;
  color: white;
  border: none;
  border-radius: 6px;
  padding: 12px 24px;
  font-size: 1rem;
  cursor: pointer;
  width: fit-content;
  transition: background 0.3s;
}

.carousel-btn:hover {
  background: #00a846;
}

.carousel-image {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.carousel-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.section-title {
  font-size: 1.5rem;
  font-weight: bold;
  margin-bottom: 20px;
  color: #00665c;
  padding-bottom: 10px;
  border-bottom: 2px solid #00c853;
  display: inline-block;
}

.product-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.filters {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 18px;
}

.filter-input {
  width: 260px;
}

.filter-select {
  width: 220px;
}

.product-section {
  margin-top: 20px;
}

.product-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 24px;
}

.product-item {
  background: white;
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 150, 136, 0.08);
  transition:
    transform 0.3s,
    box-shadow 0.3s;
  display: flex;
  flex-direction: column;
}

.product-item:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 20px rgba(0, 150, 136, 0.15);
}

.product-image {
  position: relative;
  overflow: hidden;
  height: 200px;
  cursor: pointer;
}

.product-cover {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s;
}

.product-item:hover .product-cover {
  transform: scale(1.05);
}

.product-hover-info {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 100, 92, 0.9);
  padding: 20px;
  opacity: 0;
  transform: translateY(100%);
  transition: all 0.3s;
  color: white;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.product-item:hover .product-hover-info {
  opacity: 1;
  transform: translateY(0);
}

.product-hover-info h3 {
  font-size: 1.2rem;
  margin-bottom: 8px;
}

.product-hover-info p {
  font-size: 0.95rem;
  margin-bottom: 15px;
}

.product-meta {
  font-size: 0.9rem;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.category {
  background: rgba(255, 255, 255, 0.2);
  padding: 4px 8px;
  border-radius: 4px;
  display: inline-block;
}

.product-info {
  padding: 16px;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.product-title {
  font-size: 1.1rem;
  margin: 0 0 8px 0;
  color: #2d3748;
  font-weight: 600;
}

.product-brief {
  font-size: 0.95rem;
  color: #718096;
  margin: 0 0 12px 0;
  flex: 1;
}

.product-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: auto;
}

.product-price {
  font-size: 1.2rem;
  font-weight: bold;
  color: #00c853;
}

.add-to-cart-btn {
  background: #00c853;
  color: white;
  border: none;
  border-radius: 4px;
  padding: 8px;
  font-size: 0.9rem;
  cursor: pointer;
  transition: background 0.3s;
}

.add-to-cart-btn:hover {
  background: #00a846;
}

.footer {
  background: #00665c;
  color: white;
  text-align: center;
  padding: 20px 0;
  margin-top: 40px;
}

.footer p {
  margin: 0;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .carousel {
    flex-direction: column;
    height: auto;
  }

  .carousel-content {
    padding: 20px;
  }

  .carousel-image {
    height: 200px;
  }

  .product-list {
    grid-template-columns: 1fr;
  }
}
</style>
