<template>
  <Header />
  <BottomSideBar />
  <div class="min-h-screen bg-gray-50 flex flex-col" style="padding-top: 60px">
    <!-- Header -->
    <header class="bg-white py-4 px-6 shadow-sm fixed left-0 right-0 z-10">
      <div class="flex items-center justify-between max-w-6xl mx-auto">
        <div class="flex items-center">
          <i class="fas fa-arrow-left text-green-600 mr-4 cursor-pointer" @click="goBack"></i>
          <h1 class="text-xl font-bold text-green-600">购物车</h1>
        </div>
        <button
          @click="clearCart"
          class="!rounded-button whitespace-nowrap text-sm text-green-600 hover:text-red-500 transition-colors"
        >
          清空购物车
        </button>
      </div>
    </header>

    <!-- Main Content -->
    <main class="pt-20 pb-32 max-w-6xl mx-auto w-full px-4">
      <div class="bg-white rounded-lg shadow-sm overflow-hidden">
        <div v-if="cartItems.length === 0" class="py-20 text-center">
          <i class="fas fa-shopping-cart text-5xl text-gray-300 mb-4"></i>
          <p class="text-gray-500">购物车为空</p>
        </div>

        <div v-else>
          <!-- 全选按钮 -->
          <div class="p-4 border-b border-gray-100 flex items-center">
            <label class="flex items-center cursor-pointer">
              <input
                type="checkbox"
                :checked="allSelected"
                @change="toggleAllSelection"
                class="mr-2 h-4 w-4 text-green-600 rounded focus:ring-green-500"
              />
              <span class="text-gray-700">全选</span>
            </label>
            <span class="ml-4 text-gray-600">已选 {{ selectedItemsCount }} 件商品</span>
          </div>

          <div
            v-for="item in cartItems"
            :key="item.id"
            class="border-b border-gray-100 last:border-b-0 p-6 flex items-center"
          >
            <!-- 选择框 -->
            <div class="mr-4 flex-shrink-0">
              <input
                type="checkbox"
                :checked="isSelected(item.id)"
                @change="toggleSelection(item.id)"
                class="h-4 w-4 text-green-600 rounded focus:ring-green-500"
              />
            </div>

            <!-- Product Image -->
            <div class="w-20 h-20 rounded-md overflow-hidden flex-shrink-0">
              <img
                :src="item.imageUrl"
                :alt="item.productTitle"
                class="w-full h-full object-cover"
              />
            </div>

            <!-- Product Info -->
            <div class="ml-4 flex-grow">
              <h3 class="font-medium text-gray-800">{{ item.productTitle }}</h3>
              <p class="text-sm text-gray-500 mt-1">{{ item.specification }}</p>
              <div class="mt-2 flex items-center justify-between">
                <span class="text-green-600 font-bold">¥{{ item.price.toFixed(2) }}</span>

                <!-- Quantity Controls -->
                <div class="flex items-center border border-gray-300 rounded-md">
                  <button
                    @click="decreaseQuantity(item)"
                    :disabled="item.quantity <= 1"
                    class="!rounded-button whitespace-nowrap w-8 h-8 flex items-center justify-center text-gray-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <i class="fas fa-minus text-xs"></i>
                  </button>

                  <input
                    type="number"
                    v-model.number="item.quantity"
                    @change="updateQuantity(item)"
                    class="w-12 h-8 text-center border-x border-gray-300 border-solid focus:outline-none"
                    min="1"
                  />

                  <button
                    @click="increaseQuantity(item)"
                    class="!rounded-button whitespace-nowrap w-8 h-8 flex items-center justify-center text-gray-600 hover:bg-gray-100"
                  >
                    <i class="fas fa-plus text-xs"></i>
                  </button>
                </div>
              </div>
            </div>

            <!-- Delete Button -->
            <button
              @click="removeItem(item.id)"
              class="!rounded-button whitespace-nowrap ml-4 text-red-500 hover:text-red-700"
            >
              <i class="fas fa-trash-alt"></i>
            </button>
          </div>
        </div>
      </div>
    </main>

    <!-- Footer with Total and Checkout -->
    <footer
      class="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 py-4 px-6 shadow-lg"
    >
      <div class="max-w-6xl mx-auto flex items-center justify-between">
        <div>
          <span class="text-gray-600">选中商品总计：</span>
          <span class="text-xl font-bold text-green-600"
            >¥{{ selectedTotalAmount.toFixed(2) }}</span
          >
        </div>
        <button
          @click="checkout"
          :disabled="selectedItemsCount === 0"
          class="!rounded-button whitespace-nowrap bg-green-600 text-white px-6 py-3 font-medium hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          去结算({{ selectedItemsCount }})
        </button>
      </div>
    </footer>
  </div>
</template>

<script lang="ts" setup>
import Header from "@/components/Common/Header.vue";
import BottomSideBar from "@/components/Common/BottomSideBar.vue";
import { ref, computed, onMounted } from "vue";
import { getCartList, updateCart, removeByCartId, clearCart as clearCartApi } from "@/api/cart";
import { ElMessage } from "element-plus";
import router from "@/router";

interface CartItem {
  id: number;
  skuId: number;
  productTitle: string;
  specification: string;
  price: number;
  quantity: number;
  totalPrice: number;
  imageUrl: string;
  inStock: boolean;
  productId: number;
}

let cartItems = ref<CartItem[]>([]);
const selectedItems = ref<number[]>([]); // 存储选中的项目ID

// 加载购物车列表
const loadCartList = async () => {
  const res = await getCartList();
  if (res && res.data) {
    cartItems.value = res.data;
    // 默认全选
    selectedItems.value = cartItems.value.map((item) => item.id);
  }
};

// 计算属性：是否全选
const allSelected = computed(() => {
  return cartItems.value.length > 0 && selectedItems.value.length === cartItems.value.length;
});

// 计算属性：选中项目的数量
const selectedItemsCount = computed(() => {
  return selectedItems.value.length;
});

// 计算选中项目的总价
const selectedTotalAmount = computed(() => {
  return cartItems.value
    .filter((item) => isSelected(item.id))
    .reduce((sum, item) => sum + item.totalPrice, 0);
});

// 判断某项是否被选中
const isSelected = (id: number) => {
  return selectedItems.value.includes(id);
};

// 切换某项的选择状态
const toggleSelection = (id: number) => {
  const index = selectedItems.value.indexOf(id);
  if (index > -1) {
    // 如果已选中，则取消选中
    selectedItems.value.splice(index, 1);
  } else {
    // 如果未选中，则选中
    selectedItems.value.push(id);
  }
};

// 切换全选状态
const toggleAllSelection = () => {
  if (allSelected.value) {
    // 如果当前是全选，则取消全选
    selectedItems.value = [];
  } else {
    // 否则全选
    selectedItems.value = cartItems.value.map((item) => item.id);
  }
};

// 更新数量的方法
const updateQuantity = async (item: CartItem) => {
  if (item.quantity < 1) {
    item.quantity = 1;
  }

  // 发送数量更改请求
  const res = await updateCart(item.skuId, item.quantity);

  // 重新计算总价
  if (res && res.code === 200) {
    item.totalPrice = item.price * item.quantity;
  }
};

const increaseQuantity = async (item: CartItem) => {
  item.quantity += 1;
  await updateQuantity(item);
};

const decreaseQuantity = async (item: CartItem) => {
  if (item.quantity > 1) {
    item.quantity -= 1;
    await updateQuantity(item);
  }
};

// 移除购物车项
const removeItem = async (itemId: number) => {
  // 根据购物车项id移除
  const res = await removeByCartId(itemId);

  if (res && res.code === 200) {
    ElMessage.success("移除成功");
    const index = cartItems.value.findIndex((item) => item.id === itemId);
    if (index !== -1) {
      cartItems.value.splice(index, 1);

      // 如果移除的是选中项，则从选中列表中也移除
      const selectedIndex = selectedItems.value.indexOf(itemId);
      if (selectedIndex > -1) {
        selectedItems.value.splice(selectedIndex, 1);
      }
    }
  }
};

// 清空购物车
const clearCart = async () => {
  const res = await clearCartApi();
  if (res && res.code === 200) {
    ElMessage.success("清空成功");
    cartItems.value = [];
    selectedItems.value = [];
  }
};

// Go back to previous page
const goBack = () => {
  window.history.back();
};

// 前往支付
const checkout = async () => {
  if (selectedItems.value.length === 0) {
    ElMessage.error("请至少选择一件商品");
    return;
  }

  // 获取选中的商品
  const selectedCartItems = cartItems.value.filter((item) => isSelected(item.id));

  // 构造支付所需的数据
  const paymentData = selectedCartItems.map((item) => ({
    skuId: item.skuId,
    quantity: item.quantity,
  }));

  // 跳转到支付页面并传递数据
  router.push({
    path: "/pay",
    query: {
      paymentData: JSON.stringify(paymentData),
    },
  });
};

onMounted(() => {
  loadCartList();
});
</script>

<style scoped>
/* Custom styles can be added here if needed */
input[type="number"]::-webkit-inner-spin-button,
input[type="number"]::-webkit-outer-spin-button {
  -webkit-appearance: none;
  margin: 0;
}
</style>
