<template>
  <Header />
  <div class="min-h-screen bg-gray-50 py-8" style="padding-top: 80px">
    <div class="max-w-6xl mx-auto px-4">
      <!-- 头部 -->
      <div class="flex items-center justify-between mb-8">
        <div class="flex items-center">
          <i class="fas fa-arrow-left mr-4 text-gray-700 cursor-pointer" @click="goBack"></i>
          <h1 class="text-2xl font-bold text-gray-800">订单支付</h1>
        </div>
      </div>

      <!-- 订单信息 -->
      <div class="bg-white rounded-lg shadow p-6 mb-6">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-lg font-semibold text-gray-800">订单信息</h2>
          <span class="px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
            待支付
          </span>
        </div>
        <div class="text-sm text-gray-600">
          <p>订单编号: {{ orderInfo.orderNo }}</p>
          <p>下单时间: {{ formatDate(orderInfo.createdAt) }}</p>
        </div>
      </div>

      <!-- 固定收货地址 -->
      <div class="bg-white rounded-lg shadow p-6 mb-6">
        <div class="flex items-center justify-between">
          <div>
            <div class="flex items-center">
              <span class="font-medium text-gray-800">{{
                orderInfo.addressVO?.recipientName || orderInfo.shippingAddress?.split(",")[0]
              }}</span>
              <span class="ml-4 text-gray-600">{{
                formatPhone(orderInfo.addressVO?.phone || orderInfo.shippingAddress?.split(",")[1])
              }}</span>
            </div>
            <p class="mt-2 text-gray-600">
              {{
                orderInfo.addressVO?.fullAddress ||
                orderInfo.shippingAddress?.substring(orderInfo.shippingAddress?.indexOf(",") + 1)
              }}
            </p>
          </div>
          <i class="fas fa-map-marker-alt text-green-500 text-xl"></i>
        </div>
      </div>

      <!-- 商品列表 -->
      <div class="bg-white rounded-lg shadow overflow-hidden mb-6">
        <div class="border-b border-gray-200 px-6 py-4">
          <h2 class="text-lg font-semibold text-gray-800">订单商品</h2>
        </div>
        <div class="divide-y divide-gray-100">
          <!-- 商品列表部分的修改 -->
          <div
            v-for="item in orderInfo.orderDetailVOList || orderInfo.orderDetails"
            :key="item.id"
            class="p-6 flex"
          >
            <div class="relative">
              <img
                :src="item.imgUrl || ''"
                alt="商品图片"
                class="w-20 h-20 object-cover rounded-md"
              />
            </div>
            <div class="ml-4 flex-1">
              <h3 class="text-gray-800 font-medium">{{ item.productTitle }}</h3>
              <p class="text-gray-500 text-sm mt-1">{{ item.skuSpecification }}</p>
              <div class="flex items-center justify-between mt-2">
                <span class="text-green-600 font-bold"
                  >¥{{ typeof item.price === "number" ? item.price.toFixed(2) : "0.00" }}</span
                >
                <div class="flex items-center">
                  <span class="text-gray-600 mr-2">× {{ item.quantity || 0 }}</span>
                  <span class="text-gray-800 font-medium"
                    >¥{{
                      typeof item.price === "number" && typeof item.quantity === "number"
                        ? (item.price * item.quantity).toFixed(2)
                        : "0.00"
                    }}</span
                  >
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
            <span class="text-gray-800"
              >¥{{ typeof subtotal === "number" ? subtotal.toFixed(2) : "0.00" }}</span
            >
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
              <span class="text-xl font-bold text-green-600"
                >¥{{
                  typeof (orderInfo.totalPrice || orderInfo.totalAmount) === "number"
                    ? (orderInfo.totalPrice || orderInfo.totalAmount).toFixed(2)
                    : "0.00"
                }}</span
              >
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
          :disabled="isPaying"
          class="w-full !rounded-button whitespace-nowrap bg-green-600 hover:bg-green-700 text-white font-bold py-4 px-4 rounded-lg transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {{
            isPaying
              ? "支付中..."
              : `立即支付 ¥${typeof (orderInfo.totalPrice || orderInfo.totalAmount) === "number" ? (orderInfo.totalPrice || orderInfo.totalAmount).toFixed(2) : "0.00"}`
          }}
        </button>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ElMessage } from "element-plus";
import { ref, computed, onMounted } from "vue";
import Header from "@/components/Common/Header.vue";
import { useRouter, useRoute } from "vue-router";
import { orderDetailAndAddress } from "@/api/order";
import { payOrder } from "@/api/pay";

// 订单信息 - 初始值为空对象，稍后会被API返回的数据覆盖
const orderInfo = ref<any>({});

// 支付状态
const isPaying = ref(false);

// 路由实例
const router = useRouter();
const route = useRoute();

// 获取订单ID
const orderId = Number(route.params.orderId);

// 计算商品总额
const subtotal = computed(() => {
  const details = orderInfo.value.orderDetailVOList || orderInfo.value.orderDetails;

  if (!details || !Array.isArray(details)) {
    return 0;
  }

  return details.reduce((sum: number, item: any) => {
    // 确保 price 和 quantity 存在且为数字
    const price = typeof item?.price === "number" ? item.price : 0;
    const quantity = typeof item?.quantity === "number" ? item.quantity : 0;
    return sum + price * quantity;
  }, 0);
});

// 格式化手机号
const formatPhone = (phone: string) => {
  if (!phone) return "";
  return phone.replace(/(\d{3})\d{4}(\d{4})/, "$1****$2");
};

// 格式化日期
const formatDate = (dateString: string) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  return date.toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
};

// 处理支付
const handlePayment = async () => {
  // 防止重复点击
  if (isPaying.value) {
    return;
  }

  if (!orderId) {
    ElMessage.error("订单ID无效");
    return;
  }

  // 设置支付状态为正在支付
  isPaying.value = true;

  try {
    // 直接使用当前订单ID进行支付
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
  } catch (error) {
    console.error("支付过程出错:", error);
    ElMessage.error("支付失败，请重试");
  } finally {
    // 无论成功还是失败，都要恢复按钮状态
    isPaying.value = false;
  }
};

// 加载订单详情
const loadOrderDetail = async () => {
  try {
    const res = await orderDetailAndAddress(orderId);
    if (res && res.code === 200) {
      // 直接赋值整个响应数据
      orderInfo.value = res.data;
    } else {
      ElMessage.error("订单不存在或已失效");
      router.push("/orders"); // 返回订单列表
    }
  } catch (error) {
    console.error("获取订单详情失败:", error);
    ElMessage.error("获取订单详情失败");
    router.push("/orders"); // 返回订单列表
  }
};

// 返回上一页
const goBack = () => {
  window.history.back();
};

onMounted(async () => {
  if (!orderId) {
    ElMessage.error("订单ID不能为空");
    router.push("/orders");
    return;
  }

  await loadOrderDetail();
});
</script>

<style scoped>
/* 可以在这里添加自定义样式 */
</style>
