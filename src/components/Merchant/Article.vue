<!-- 代码已包含 CSS：使用 TailwindCSS , 安装 TailwindCSS 后方可看到布局样式效果 -->

<template>
  <div class="min-h-screen bg-white flex flex-col">
    <!-- Header -->

    <!-- Main Content Area -->
    <main class="flex-grow max-w-7xl mx-auto w-full px-8 py-12">
      <div v-if="!showDetail" class="w-full">
        <!-- Page Title -->
        <div class="mb-10">
          <h2 class="text-3xl font-bold text-gray-800 mb-2">农业知识文章</h2>
          <p class="text-gray-600">获取最新的农业技术知识和实践经验分享</p>
        </div>

        <!-- Category Filter -->
        <div class="mb-8 flex flex-wrap gap-3">
          <!-- <button
            v-for="category in categories"
            :key="category"
            class="!rounded-button whitespace-nowrap px-4 py-2 rounded-full border border-gray-300 text-gray-700 hover:bg-green-50 hover:border-green-300 transition-colors"
            :class="{ 'bg-green-100 border-green-300': selectedCategory === category }"
            @click="selectedCategory = category"
          >
            {{ category }}
          </button> -->

          <!-- 启用 Header 中的搜索框 -->
          <div class="relative">
            <input
              v-model="keyword"
              @keyup.enter="handleSearch"
              type="text"
              placeholder="搜索知识文章..."
              class="border border-gray-300 rounded-full py-2 px-4 pl-10 w-64 focus:outline-none focus:ring-2 focus:ring-green-300 focus:border-transparent text-sm"
            />
            <i
              class="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
            ></i>
          </div>
          <button
            @click="handleSearch"
            class="ml-2 !rounded-button whitespace-nowrap bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
          >
            搜索
          </button>
        </div>

        <!-- Articles Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <div
            v-for="article in articles"
            :key="article.id"
            class="bg-white rounded-xl shadow-md overflow-hidden border border-gray-200 hover:shadow-lg transition-shadow cursor-pointer"
            @click="viewArticle(article)"
          >
            <div class="p-6">
              <div class="flex justify-between items-start mb-4">
                <span
                  class="inline-block px-3 py-1 bg-green-100 text-green-800 text-xs rounded-full"
                >
                  {{ article.category }}
                </span>
                <span class="text-gray-500 text-sm">{{ formatDate(article.createdAt) }}</span>
              </div>

              <h3 class="text-xl font-bold text-gray-800 mb-3 line-clamp-2">{{ article.title }}</h3>
              <p class="text-gray-600 mb-4 line-clamp-3">{{ article.summary }}</p>

              <div class="flex items-center justify-between">
                <div class="flex items-center">
                  <div
                    class="w-8 h-8 bg-green-200 rounded-full flex items-center justify-center mr-2"
                  >
                    <i class="fas fa-user text-green-700"></i>
                  </div>
                  <span class="text-gray-700 text-sm">{{ article.authorName }}</span>
                </div>
                <button
                  class="!rounded-button whitespace-nowrap text-green-600 hover:text-green-800 flex items-center"
                >
                  阅读全文
                  <i class="fas fa-arrow-right ml-1 text-xs"></i>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Pagination -->
        <div class="mt-12 flex justify-center">
          <div class="flex items-center space-x-2">
            <button
              @click="currentPage = Math.max(1, currentPage - 1)"
              :disabled="currentPage === 1"
              class="!rounded-button whitespace-nowrap p-2 rounded-lg border border-gray-300 text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
            >
              <i class="fas fa-chevron-left"></i>
            </button>

            <span class="text-gray-700 mx-2">
              第 {{ currentPage }} 页，共 {{ totalPages }} 页
            </span>

            <button
              @click="currentPage = Math.min(totalPages, currentPage + 1)"
              :disabled="currentPage === totalPages"
              class="!rounded-button whitespace-nowrap p-2 rounded-lg border border-gray-300 text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
            >
              <i class="fas fa-chevron-right"></i>
            </button>
          </div>
        </div>
      </div>

      <!-- Article Detail View -->
      <div v-else class="w-full">
        <button
          @click="showDetail = false"
          class="!rounded-button whitespace-nowrap mb-8 flex items-center text-green-600 hover:text-green-800"
        >
          <i class="fas fa-arrow-left mr-2"></i>
          返回文章列表
        </button>

        <article class="bg-white rounded-xl shadow-md overflow-hidden border border-gray-200">
          <!-- Article Header -->
          <div class="p-8 border-b border-gray-200">
            <div class="flex flex-wrap justify-between items-start mb-4">
              <span
                class="inline-block px-3 py-1 bg-green-100 text-green-800 text-sm rounded-full mb-4"
              >
                {{ currentArticle.category }}
              </span>
              <span class="text-gray-500 text-sm">{{
                formatDate(currentArticle.publishedAt)
              }}</span>
            </div>

            <h1 class="text-3xl font-bold text-gray-800 mb-4">{{ currentArticle.title }}</h1>

            <div class="flex items-center">
              <div
                class="w-10 h-10 bg-green-200 rounded-full flex items-center justify-center mr-3"
              >
                <i class="fas fa-user text-green-700"></i>
              </div>
              <div>
                <p class="font-medium text-gray-800">{{ currentArticle.authorName }}</p>
                <p class="text-gray-600 text-sm">农业技术专家</p>
              </div>
            </div>
          </div>

          <!-- Article Content -->
          <div class="p-8">
            <div class="prose max-w-none" v-html="currentArticle.content"></div>
          </div>
        </article>
      </div>
    </main>
  </div>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted, watch } from "vue";
import { getArticleList, getArticleDetail, searchArticles } from "@/api/article";

// 状态管理
const showDetail = ref(false);
const currentArticle = ref<any>(null);
const currentPage = ref(1);
const selectedCategory = ref("全部");
const keyword = ref(""); // ✅ 新增搜索关键词

// 列表数据
const articleData = ref({
  data: [],
  total: 0,
  pages: 0,
});

const categories = ["全部", "动物养殖", "作物种植", "土壤肥料", "农业机械"];
const pageSize = 10;

// ✅ 计算属性：根据 keyword 和 category 过滤
const articles = computed(() => {
  let list = articleData.value.data;
  if (keyword.value) {
    // 搜索时，后端已返回匹配结果，无需再过滤
    return list;
  }
  // 无搜索时，按分类前端过滤
  if (selectedCategory.value !== "全部") {
    list = list.filter((item) => item.category === selectedCategory.value);
  }
  return list;
});

// ⚠️ 注意：totalPages 在前端过滤时不准！
// 所以仅当无关键词时显示分页，有关键词时由后端控制分页
const totalPages = computed(() => {
  if (keyword.value) {
    return articleData.value.pages; // 来自搜索接口
  } else {
    // 前端过滤后的总页数（不准确，仅用于 UI）
    return Math.ceil(articles.value.length / pageSize);
  }
});

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

const viewArticle = async (article: any) => {
  try {
    const res = await getArticleDetail(article.id);
    currentArticle.value = res.data;
    showDetail.value = true;
  } catch (error) {
    console.error("获取文章详情失败:", error);
  }
};

// ✅ 统一获取数据方法
const fetchArticles = async () => {
  try {
    let res;
    if (keyword.value.trim()) {
      // 有关键词：调用搜索接口
      res = await searchArticles(keyword.value.trim(), currentPage.value, pageSize);
    } else {
      // 无关键词：调用列表接口
      res = await getArticleList(currentPage.value, pageSize);
    }
    articleData.value = res.data;
  } catch (error) {
    console.error("获取文章失败:", error);
  }
};

// ✅ 搜索处理
const handleSearch = () => {
  currentPage.value = 1; // 重置页码
  fetchArticles();
};

// ✅ 分类切换时，清空搜索（或反之）
watch(selectedCategory, (newVal) => {
  if (newVal !== "全部" && keyword.value) {
    keyword.value = ""; // 互斥：选分类则清空搜索
  }
  currentPage.value = 1;
  fetchArticles();
});

// 监听 keyword 变化（可选：实时搜索，但建议用按钮触发）
// watch(keyword, (newVal) => {
//   if (newVal === "") {
//     currentPage.value = 1;
//     fetchArticles();
//   }
// });

watch([currentPage], fetchArticles);
onMounted(fetchArticles);
</script>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.line-clamp-3 {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.prose h2 {
  margin-top: 1.5em;
  margin-bottom: 0.75em;
}

.prose p {
  margin-bottom: 1em;
}

.prose blockquote {
  margin: 1.5em 0;
}
</style>
