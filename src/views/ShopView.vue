<template>
  <Header />
  <BottomSideBar />
  <div class="min-h-screen bg-gray-50" style="padding-top: 60px">
    <div class="container mx-auto px-6 py-6 max-w-6xl">
      <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6" v-loading="loadingMerchant">
        <div class="flex items-start gap-4">
          <img
            v-if="merchant?.logo"
            :src="merchant.logo"
            :alt="merchant.name"
            class="w-16 h-16 rounded-xl object-cover border border-gray-200"
          />
          <div v-else class="w-16 h-16 rounded-xl bg-gray-100 border border-gray-200"></div>

          <div class="flex-1 min-w-0">
            <div class="flex items-center justify-between gap-3">
              <h1 class="text-xl font-bold text-gray-900 truncate">{{ merchant?.name || "店铺" }}</h1>
              <el-button @click="goBack">返回</el-button>
            </div>
            <p v-if="merchant?.description" class="mt-2 text-sm text-gray-600">
              {{ merchant.description }}
            </p>
            <p v-else class="mt-2 text-sm text-gray-400">暂无店铺简介</p>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-6" v-loading="loadingProducts">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-lg font-semibold text-gray-900">店铺商品</h2>
          <div class="text-sm text-gray-500">共 {{ products.length }} 件</div>
        </div>

        <el-empty v-if="products.length === 0" description="暂无上架商品" />

        <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div
            v-for="item in products"
            :key="item.id"
            class="bg-white border border-gray-100 rounded-xl overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
            @click="goProduct(item.id)"
          >
            <div class="h-44 bg-gray-50 overflow-hidden">
              <img
                v-if="item.image"
                :src="item.image"
                :alt="item.title"
                class="w-full h-full object-cover"
              />
              <div v-else class="w-full h-full bg-gray-100"></div>
            </div>
            <div class="p-4">
              <div class="flex items-start justify-between gap-3">
                <h3 class="font-medium text-gray-900 line-clamp-2">{{ item.title }}</h3>
                <div class="text-green-600 font-bold whitespace-nowrap">¥{{ item.price || 0 }}</div>
              </div>
              <div class="mt-2 flex items-center justify-between text-xs text-gray-500">
                <span class="truncate">{{ item.category || "未分类" }}</span>
                <span>库存 {{ item.stock || 0 }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import Header from "@/components/Common/Header.vue";
import BottomSideBar from "@/components/Common/BottomSideBar.vue";
import { selectById as getMerchantById } from "@/api/merchant";
import { getShopProductsByMerchantId } from "@/api/product";
import { ElMessage } from "element-plus";

interface MerchantInfo {
  id: number;
  name: string;
  logo: string;
  description: string;
  status?: number;
}

interface ShopProduct {
  id: number;
  title: string;
  image: string;
  category: string;
  product_status: number;
  stock: number;
  price: number;
}

const route = useRoute();
const router = useRouter();

const merchantId = Number(route.params.merchantId);

const loadingMerchant = ref(false);
const loadingProducts = ref(false);

const merchant = ref<MerchantInfo | null>(null);
const products = ref<ShopProduct[]>([]);

const loadMerchant = async () => {
  loadingMerchant.value = true;
  try {
    const res = await getMerchantById(merchantId);
    if (res?.code === 200) {
      merchant.value = res.data;
    } else {
      ElMessage.error(res?.msg || "获取店铺信息失败");
    }
  } catch (e) {
    ElMessage.error("获取店铺信息失败");
    console.error(e);
  } finally {
    loadingMerchant.value = false;
  }
};

const loadProducts = async () => {
  loadingProducts.value = true;
  try {
    const res = await getShopProductsByMerchantId(merchantId);
    if (res?.code === 200) {
      products.value = Array.isArray(res.data) ? res.data : [];
    } else {
      ElMessage.error(res?.msg || "获取店铺商品失败");
    }
  } catch (e) {
    ElMessage.error("获取店铺商品失败");
    console.error(e);
  } finally {
    loadingProducts.value = false;
  }
};

const goProduct = (id: number) => {
  router.push({ name: "product", params: { id } });
};

const goBack = () => {
  router.back();
};

onMounted(async () => {
  if (!merchantId || Number.isNaN(merchantId)) {
    ElMessage.error("店铺参数错误");
    return;
  }
  await Promise.all([loadMerchant(), loadProducts()]);
});
</script>
