<template>
  <Header />
  <div class="min-h-screen bg-white" style="padding-top: 60px">
    <!-- 顶部导航栏 -->
    <header class="bg-white shadow-sm py-4 px-8 flex items-center justify-between">
      <div class="flex items-center">
        <button
          class="flex items-center text-green-700 hover:text-green-800 transition-colors"
          @click="goToProducts"
        >
          <i class="fas fa-arrow-left mr-2"></i>
          返回首页
        </button>
        <h1 class="ml-6 text-2xl font-bold text-gray-800">我的收藏</h1>
      </div>
      <div class="flex items-center space-x-4">
        <div class="relative">
          <input
            type="text"
            v-model="searchKeyword"
            @keyup.enter="handleSearch"
            placeholder="搜索收藏商品..."
            class="pl-10 pr-4 py-2 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm"
          />
          <i
            class="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
          ></i>
        </div>
        <button
          class="p-2 rounded-full hover:bg-gray-100 bg-blue-100"
          @click="handleSearch(searchKeyword)"
        >
          <i class="fas fa-bell text-gray-600">搜索</i>
        </button>
        <button class="p-2 rounded-full hover:bg-gray-100 bg-blue-100" @click="handleResetSearch">
          <i class="fas fa-bell text-gray-600">重置</i>
        </button>
      </div>
    </header>

    <!-- 主内容区 -->
    <main class="container mx-auto px-8 py-8">
      <div class="flex justify-between items-center mb-6">
        <p class="text-gray-600">共收藏 {{ collectionData.length }} 件商品</p>
        <!-- <div class="flex space-x-2">
          <button class="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors">
            <i class="fas fa-list mr-2"></i>列表视图
          </button>
          <button class="px-4 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700 transition-colors">
            <i class="fas fa-th mr-2"></i>网格视图
          </button>
        </div> -->
      </div>

      <!-- 收藏商品列表 -->
      <div v-if="collectionData.length > 0" class="space-y-6">
        <div
          v-for="item in collectionData"
          :key="item.id"
          class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow"
        >
          <div class="grid grid-cols-12 gap-6 p-6">
            <!-- 商品图片 -->
            <div class="col-span-3 flex justify-center items-center">
              <img
                :src="item.mainImageUrl"
                :alt="item.productTitle"
                class="w-40 h-40 object-cover rounded-lg border border-gray-200"
              />
            </div>

            <!-- 商品信息 -->
            <div class="col-span-6">
              <h3 class="text-xl font-semibold text-gray-800 mb-2">{{ item.productTitle }}</h3>
              <p class="text-gray-600 mb-4">{{ item.productBrief }}</p>
              <div class="flex items-center text-sm text-gray-500">
                <i class="fas fa-heart text-red-500 mr-1"></i>
                <span>收藏于 {{ formatDate(item.createdAt) }}</span>
              </div>
            </div>

            <!-- 操作按钮 -->
            <div class="col-span-3 flex flex-col space-y-3 justify-center">
              <button
                @click="removeFromCollection(item.id)"
                class="!rounded-button whitespace-nowrap flex items-center justify-center px-4 py-2 bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
              >
                <i class="fas fa-trash-alt mr-2"></i>
                取消收藏
              </button>
              <button
                @click="addToCart(item.productId)"
                class="!rounded-button whitespace-nowrap flex items-center justify-center px-4 py-2 bg-green-600 text-white hover:bg-green-700 transition-colors"
              >
                <i class="fas fa-shopping-cart mr-2"></i>
                添加购物车
              </button>
              <button
                @click="viewDetails(item.productId)"
                class="!rounded-button whitespace-nowrap flex items-center justify-center px-4 py-2 bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors"
              >
                <i class="fas fa-eye mr-2"></i>
                查看详情
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <div v-else class="flex flex-col items-center justify-center py-20">
        <i class="fas fa-heart text-gray-300 text-6xl mb-6"></i>
        <h3 class="text-xl font-semibold text-gray-700 mb-2">暂无收藏商品</h3>
        <p class="text-gray-500 mb-6">您还没有收藏任何商品，快去浏览我们的农产品吧！</p>
        <button
          @click="goToProducts"
          class="!rounded-button whitespace-nowrap px-6 py-3 bg-green-600 text-white hover:bg-green-700 transition-colors"
        >
          去浏览商品
        </button>
      </div>

      <!-- 分页 -->
      <div v-if="collectionData.length > 0" class="flex justify-center mt-10">
        <div class="flex space-x-2">
          <button
            class="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50"
          >
            <i class="fas fa-chevron-left"></i>
          </button>
          <button class="px-4 py-2 rounded-lg bg-green-600 text-white">1</button>
          <button
            class="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50"
          >
            2
          </button>
          <button
            class="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50"
          >
            3
          </button>
          <button
            class="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50"
          >
            <i class="fas fa-chevron-right"></i>
          </button>
        </div>
      </div>
    </main>

    <!-- 底部 -->
    <Footer />
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import Footer from "@/components/Common/Footer.vue";
import Header from "@/components/Common/Header.vue";
import { cancelFavorite, getFavoriteList, searchByKeyword } from "@/api/favorite";
import { ElMessage } from "element-plus";
import { useRouter } from "vue-router";

// interface CollectionItem {
//   id: number;
//   productId: number;
//   productTitle: string;
//   productBrief: string;
//   mainImageUrl: string;
//   createdAt: string;
// }

const collectionData = ref([]); // 收藏列表数据
const router = useRouter();

let searchKeyword = ""; // 搜索关键词

onMounted(() => {
  loadFavoriteList();
});

const loadFavoriteList = async () => {
  const response = await getFavoriteList();
  collectionData.value = response.data || [];
};

const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString("zh-CN");
};

const removeFromCollection = async (id) => {
  const res = await cancelFavorite(id);
  if (res && res.code === 200) {
    ElMessage.success("移除收藏成功");
    loadFavoriteList();
  }
};

const addToCart = (productId) => {
  alert(`已将商品ID: ${productId} 添加到购物车`);
};

const viewDetails = (productId) => {
  alert(`查看商品ID: ${productId} 的详情`);
};

// 跳转到商品列表页面
const goToProducts = () => {
  router.push("/");
};

// 根据关键词搜索收藏
const handleSearch = async (keyword) => {
  if (!keyword) return;
  const response = await searchByKeyword(keyword);
  collectionData.value = response.data || [];
};

// 重置搜索
const handleResetSearch = () => {
  loadFavoriteList();
  searchKeyword = "";
};
</script>

<style scoped>
/* 全局样式 */
body {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  min-height: 1024px;
}

/* 按钮圆角样式 */
.rounded-button {
  border-radius: 8px;
}
</style>
