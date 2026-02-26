<template>
  <Header />
  <div class="min-h-screen bg-gray-50 py-8" style="padding-top: 80px">
    <div class="max-w-6xl mx-auto px-4">
      <!-- 头部 -->
      <div class="flex items-center justify-between mb-8">
        <div class="flex items-center">
          <i class="fas fa-arrow-left mr-4 text-gray-700 cursor-pointer" @click="goBack"></i>
          <h1 class="text-2xl font-bold text-gray-800">支付结算</h1>
        </div>
        <!-- <button class="text-gray-500 hover:text-gray-700">
          <i class="fas fa-times"></i>
        </button> -->
      </div>

      <!-- 收货地址 -->
      <div
        @click="showAddressModal = true"
        :class="[
          'rounded-lg shadow p-6 mb-6 flex items-center justify-between cursor-pointer transition-colors',
          selectedAddress.id
            ? 'bg-white hover:bg-gray-50'
            : 'bg-white border-2 border-dashed border-gray-300',
        ]"
      >
        <div v-if="selectedAddress.id">
          <div class="flex items-center">
            <span class="font-medium text-gray-800">{{ selectedAddress.recipientName }}</span>
            <span class="ml-4 text-gray-600">{{ formatPhone(selectedAddress.phone) }}</span>
          </div>
          <p class="mt-2 text-gray-600">{{ selectedAddress.fullAddress }}</p>
        </div>
        <div v-else class="text-center w-full py-8">
          <div class="text-gray-500 mb-2">请选择收货地址</div>
          <div class="text-gray-400 text-sm">点击添加或选择已有地址</div>
        </div>
        <i class="fas fa-chevron-right text-gray-400"></i>
      </div>

      <!-- 商品列表 -->
      <div class="bg-white rounded-lg shadow overflow-hidden mb-6">
        <div class="border-b border-gray-200 px-6 py-4">
          <h2 class="text-lg font-semibold text-gray-800">订单商品</h2>
        </div>
        <div class="divide-y divide-gray-100">
          <div
            v-for="item in cartItems"
            :key="item.id"
            :class="['p-6 flex', !item.inStock ? 'opacity-50' : '']"
          >
            <div class="relative">
              <img :src="item.imageUrl" alt="商品图片" class="w-20 h-20 object-cover rounded-md" />
              <div
                v-if="!item.inStock"
                class="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center rounded-md"
              >
                <span class="text-white font-medium text-sm">无货</span>
              </div>
            </div>
            <div class="ml-4 flex-1">
              <h3 class="text-gray-800 font-medium">{{ item.productTitle }}</h3>
              <p class="text-gray-500 text-sm mt-1">{{ item.specification }}</p>
              <div class="flex items-center justify-between mt-2">
                <span class="text-green-600 font-bold">¥{{ item.price.toFixed(2) }}</span>
                <div class="flex items-center">
                  <span class="text-gray-600 mr-2">× {{ item.quantity }}</span>
                  <span class="text-gray-800 font-medium">¥{{ item.totalPrice.toFixed(2) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 费用明细 -->
      <div class="bg-white rounded-lg shadow p-6 mb-6">
        <div class="space-y-3">
          <div class="flex justify-between">
            <span class="text-gray-600">商品总额</span>
            <span class="text-gray-800">¥{{ subtotal.toFixed(2) }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-600">运费</span>
            <span class="text-gray-800">¥0.00</span>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-600">优惠券</span>
            <span class="text-green-600">-¥0.00</span>
          </div>
          <div class="border-t border-gray-200 pt-3 mt-3">
            <div class="flex justify-between items-center">
              <span class="text-lg font-bold text-gray-800">合计</span>
              <span class="text-xl font-bold text-green-600">¥{{ total.toFixed(2) }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 支付方式 -->
      <div class="bg-white rounded-lg shadow p-6 mb-8">
        <h2 class="text-lg font-semibold text-gray-800 mb-4">选择支付方式</h2>
        <div class="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
          <div class="flex items-center">
            <i class="fab fa-alipay text-blue-500 text-2xl mr-3"></i>
            <span class="text-gray-800 font-medium">支付宝</span>
          </div>
          <span class="text-gray-500 text-sm">推荐使用支付宝安全支付</span>
        </div>
      </div>

      <!-- 底部固定按钮 -->
      <div class="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 py-4 px-6">
        <button
          @click="handlePayment()"
          :disabled="!hasInStockItems || !selectedAddress.id || isPaying"
          class="w-full !rounded-button whitespace-nowrap bg-green-600 hover:bg-green-700 text-white font-bold py-4 px-4 rounded-lg transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {{ isPaying ? "支付中..." : `立即支付 ¥${total.toFixed(2)}` }}
        </button>
      </div>

      <!-- 地址选择模态框 -->
      <div
        v-if="showAddressModal"
        class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      >
        <div class="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[80vh] overflow-hidden">
          <div class="p-6 border-b border-gray-200 flex items-center justify-between">
            <h3 class="text-xl font-semibold text-gray-800">选择收货地址</h3>
            <button @click="showAddressModal = false" class="text-gray-500 hover:text-gray-700">
              <i class="fas fa-times"></i>
            </button>
          </div>
          <div class="p-6 overflow-y-auto max-h-[60vh]">
            <!-- 无地址提示 -->
            <div v-if="addresses.length === 0" class="text-center py-12">
              <div class="text-gray-500 mb-4">暂无收货地址</div>
              <button
                @click="addNewAddress"
                class="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition duration-200"
              >
                <i class="fas fa-plus mr-2"></i>添加新地址
              </button>
            </div>

            <!-- 地址列表 -->
            <div v-else>
              <div
                v-for="address in addresses"
                :key="address.id"
                @click="selectAddress(address)"
                :class="[
                  'p-4 border rounded-lg mb-3 cursor-pointer transition-colors',
                  selectedAddress.id === address.id
                    ? 'border-green-500 bg-green-50'
                    : 'border-gray-200 hover:border-gray-300',
                ]"
              >
                <div class="flex items-center justify-between">
                  <div>
                    <div class="flex items-center">
                      <span class="font-medium text-gray-800">{{ address.recipientName }}</span>
                      <span class="ml-4 text-gray-600">{{ formatPhone(address.phone) }}</span>
                    </div>
                    <p class="mt-2 text-gray-600">{{ address.fullAddress }}</p>
                  </div>
                  <i
                    v-if="selectedAddress.id === address.id"
                    class="fas fa-check-circle text-green-500 text-xl"
                  ></i>
                </div>
              </div>
            </div>
          </div>

          <!-- 底部按钮 -->
          <div class="p-6 border-t border-gray-200 flex justify-between">
            <button
              @click="addNewAddress"
              class="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition duration-200"
            >
              <i class="fas fa-plus mr-2"></i>添加新地址
            </button>
            <button
              @click="showAddressModal = false"
              class="!rounded-button whitespace-nowrap px-6 py-2 bg-gray-200 text-gray-800 font-medium rounded-lg hover:bg-gray-300 transition duration-200"
            >
              取消
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ElMessage } from "element-plus";
import { ref, computed, onMounted } from "vue";
import { getCartList } from "@/api/cart";
import { getSelectList } from "@/api/address";
import Header from "@/components/Common/Header.vue";
import { useRouter, useRoute } from "vue-router";
import { createOrder } from "@/api/order";
import { payOrder } from "@/api/pay";

// 地址数据
const addresses = ref([]);
// 选中的地址 - 初始化为空对象
const selectedAddress = ref({
  id: 0,
  recipientName: "",
  phone: "",
  fullAddress: "",
});
// 是否显示地址选择模态框
const showAddressModal = ref(false);

// 路由实例
const router = useRouter();
const route = useRoute();

// 购物车数据
const cartItems = ref([]);

// 从路由获取选中的商品数据
const selectedSkuIds = ref<{ skuId: number; quantity: number }[]>([]);

// 格式化手机号
const formatPhone = (phone: string) => {
  return phone.replace(/(\d{3})\d{4}(\d{4})/, "$1****$2");
};

// 选择地址
const selectAddress = (address: any) => {
  selectedAddress.value = address;
  showAddressModal.value = false;
};

// 添加新地址
const addNewAddress = () => {
  // 关闭当前模态框
  showAddressModal.value = false;
  // 跳转到地址管理页面
  router.push("/address");
};

// 计算商品总额
const subtotal = computed(() => {
  return cartItems.value.reduce((sum, item) => {
    if (item.inStock) {
      return sum + item.totalPrice;
    }
    return sum;
  }, 0);
});

// 计算总计（含运费和优惠）
const total = computed(() => {
  // 运费为0，优惠为0
  return subtotal.value;
});

// 检查是否有有货商品
const hasInStockItems = computed(() => {
  return cartItems.value.some((item) => item.inStock);
});

// 添加支付状态变量
const isPaying = ref(false);

// 处理支付
const handlePayment = async () => {
  // 防止重复点击
  if (isPaying.value) {
    return;
  }

  if (!hasInStockItems.value) {
    ElMessage.error("购物车中没有有货商品，无法支付");
    return;
  }

  // 检查是否选择了地址
  if (!selectedAddress.value.id) {
    ElMessage.error("请选择收货地址");
    return;
  }

  // 设置支付状态为正在支付
  isPaying.value = true;

  try {
    // 使用从购物车传来的选中商品数据
    const validItems = selectedSkuIds.value;

    const res = await createOrder(validItems, selectedAddress.value.id);
    const orderId = res.data.id;
    if (res && res.code === 200 && orderId) {
      ElMessage.success("订单已创建");
      // 根据返回的订单id,进行支付
      const payRes = await payOrder(orderId);
      if (payRes && payRes.code === 200) {
        // 将支付HTML内容插入到页面中，替换当前内容
        document.body.innerHTML = payRes.data;

        // 触发支付表单自动提交
        const form = document.querySelector("form");
        if (form) {
          form.submit();
        }
      }
    }
  } catch (error) {
    console.error("支付过程出错:", error);
    ElMessage.error("支付失败，请重试");
  } finally {
    // 无论成功还是失败，都要恢复按钮状态
    isPaying.value = false;
  }
};

// 加载订单列表内容
const loadCartItems = async () => {
  const res = await getCartList();
  if (res && res.code === 200) {
    const allCartItems = res.data;

    // 如果从路由参数获取到了选中的SKU ID和数量，则过滤出对应的商品
    if (selectedSkuIds.value.length > 0) {
      // 创建一个映射表，方便快速查找
      const skuMap = new Map(allCartItems.map((item) => [item.skuId, item]));

      // 根据选中的skuId筛选商品，并更新其数量
      const filteredItems = selectedSkuIds.value
        .map(({ skuId, quantity }) => {
          const item = skuMap.get(skuId);
          if (item) {
            // 创建副本并更新数量
            return { ...item, quantity, totalPrice: item.price * quantity };
          }
          return null;
        })
        .filter(Boolean);

      cartItems.value = filteredItems as any;
    } else {
      // 如果没有从路由参数获取到数据，加载全部购物车商品
      cartItems.value = allCartItems;
    }
  }
};

// 加载地址选择列表
const loadSelectAddressList = async () => {
  const res = await getSelectList();
  if (res && res.code === 200) {
    addresses.value = res.data;
    // 如果有地址数据，选择第一个作为默认地址
    if (addresses.value.length > 0) {
      selectedAddress.value = addresses.value[0];
    }
  }
};

// 返回上一页
const goBack = () => {
  window.history.back();
};

onMounted(async () => {
  // 从路由查询参数获取选中的商品数据
  if (route.query.paymentData) {
    try {
      selectedSkuIds.value = JSON.parse(route.query.paymentData as string);
    } catch (error) {
      console.error("解析支付数据失败:", error);
      selectedSkuIds.value = [];
    }
  }

  await loadCartItems();
  await loadSelectAddressList();
});
</script>

<style scoped>
/* 可以在这里添加自定义样式 */
</style>
