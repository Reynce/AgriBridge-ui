<template>
  <Header />
  <BottomSideBar />
  <div class="min-h-screen bg-gray-50" style="padding-top: 80px">
    <!-- Header -->
    <header class="bg-white shadow-sm">
      <div class="container mx-auto px-4 py-4 flex justify-between items-center">
        <div style="display: flex; flex: auto">
          <i class="fas fa-arrow-left text-green-600 mr-4 cursor-pointer" @click="goBack"></i>
          <h1 class="text-2xl font-bold text-green-700">我的订单</h1>
        </div>
        <div class="flex items-center space-x-4">
          <div class="relative">
            <input
              v-model="keyword"
              type="text"
              placeholder="搜索订单..."
              class="border border-gray-300 rounded-full py-2 px-4 pl-10 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              @keyup.enter="handleSearch"
            />
            <i class="fas fa-search absolute left-3 top-3 text-gray-400"></i>
          </div>
        </div>
      </div>
    </header>

    <!-- Filters -->
    <div class="container mx-auto px-4 py-6">
      <div class="bg-white rounded-lg shadow-sm p-4 mb-6">
        <div class="flex flex-wrap gap-3">
          <button
            v-for="(filter, index) in filters"
            :key="index"
            @click="changeFilter(filter.value)"
            :class="[
              'px-4 py-2 rounded-full transition-colors duration-200 !rounded-button whitespace-nowrap',
              currentFilter === filter.value
                ? 'bg-green-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200',
            ]"
          >
            {{ filter.label }}
          </button>
        </div>
      </div>

      <!-- Pagination -->
      <div class="mt-8 flex flex-col items-center">
        <p class="text-gray-600 text-sm">
          共 {{ totalOrders }} 条订单，第 {{ currentPage }} / {{ totalPages }} 页
        </p>

        <div class="flex items-center space-x-2 mb-4">
          <button
            @click="prevPage"
            :disabled="currentPage <= 1"
            :class="[
              'px-3 py-1 rounded-lg',
              currentPage <= 1
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-green-100 text-green-700 hover:bg-green-200',
            ]"
          >
            上一页
          </button>

          <div class="flex space-x-1">
            <button
              v-for="page in totalPages"
              :key="page"
              @click="goToPage(page)"
              :class="[
                'w-10 h-10 flex items-center justify-center rounded-lg',
                currentPage === page
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200',
              ]"
            >
              {{ page }}
            </button>
          </div>

          <button
            @click="nextPage"
            :disabled="currentPage >= totalPages"
            :class="[
              'px-3 py-1 rounded-lg',
              currentPage >= totalPages
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-green-100 text-green-700 hover:bg-green-200',
            ]"
          >
            下一页
          </button>
        </div>
      </div>

      <!-- Orders List -->
      <div class="space-y-6">
        <div
          v-for="order in orders"
          :key="order.id"
          class="bg-white rounded-lg shadow-sm overflow-hidden"
        >
          <div class="p-6">
            <div class="flex justify-between items-start mb-4">
              <div>
                <p class="text-gray-500 text-sm">订单号: {{ order.orderNo }}</p>
                <p class="text-gray-500 text-sm mt-1">{{ formatDate(order.createdAt) }}</p>
              </div>
              <div class="flex items-center space-x-2">
                <span
                  :class="[
                    'px-3 py-1 rounded-full text-xs font-medium',
                    getOrderStatusClass(order.orderStatus, order.paymentStatus),
                  ]"
                >
                  {{ getOrderStatusText(order.orderStatus, order.paymentStatus) }}
                </span>
                <!-- <span
                  v-if="order.paymentStatus === 0 && order.orderStatus === 1"
                  class="px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800"
                >
                  待支付
                </span> -->
              </div>
            </div>

            <div class="mb-6">
              <p class="font-medium text-gray-900">收货地址:</p>
              <p class="text-gray-600">{{ order.shippingAddress }}</p>
            </div>

            <div class="border-t border-gray-200 pt-4 mb-6">
              <h3 class="font-medium text-gray-900 mb-3">商品信息</h3>
              <div
                v-for="detail in order.orderDetails"
                :key="detail.id"
                class="flex items-center space-x-4 pb-4 border-b border-gray-100 last:border-0 last:pb-0"
              >
                <img
                  :src="`${detail.imgUrl}`"
                  alt="Product"
                  class="w-16 h-16 object-cover rounded-md"
                />
                <div class="flex-1">
                  <!-- 商品标题 -->
                  <p class="font-semibold text-lg text-gray-900 mb-1">{{ detail.productTitle }}</p>
                  <!-- 规格信息 - 使用不同样式突出显示 -->
                  <p
                    class="font-medium text-sm text-blue-600 bg-blue-50 px-2 py-1 rounded inline-block mb-2"
                  >
                    {{ detail.skuSpecification }}
                  </p>
                  <p class="text-gray-600">
                    数量: {{ detail.quantity }} x ¥{{ detail.price.toFixed(2) }}
                  </p>
                </div>
                <!-- 根据 shippedStatus 显示按钮状态 -->
                <!-- 在 OrderView.vue 中，替换原来的 shippedStatus 判断区域 -->
                <div class="flex flex-col items-end">
                  <template v-if="detail.shippedStatus === 1">
                    <button
                      @click="viewLogistics(detail.id)"
                      class="px-3 py-2 mb-2 bg-blue-100 text-blue-700 text-xs rounded hover:bg-blue-300 transition-colors"
                    >
                      查看物流
                    </button>
                    <button
                      @click="showConfirmReceiveDialog(detail.id)"
                      class="px-3 py-2 bg-green-600 text-white text-xs rounded hover:bg-green-700 transition-colors"
                    >
                      确认收货
                    </button>
                  </template>

                  <template v-else-if="detail.shippedStatus === 2">
                    <span
                      class="px-3 py-1 mb-2 bg-green-100 text-green-800 text-xs rounded font-medium"
                    >
                      已签收
                    </span>
                    <button
                      v-if="detail.isReview === 0"
                      @click="openReviewModal(detail.id)"
                      class="px-3 py-2 bg-yellow-500 text-white text-xs rounded hover:bg-yellow-600 transition-colors"
                    >
                      去评价
                    </button>
                    <span
                      v-if="detail.isReview === 1"
                      class="px-3 py-1 mb-2 bg-yellow-100 text-green-800 text-xs rounded font-medium"
                    >
                      已评价
                    </span>
                  </template>
                </div>
              </div>
            </div>

            <div class="flex justify-between items-center">
              <div>
                <p class="text-gray-900 font-semibold">总计: ¥{{ order.totalPrice.toFixed(2) }}</p>
              </div>
              <div class="flex space-x-3">
                <button
                  v-if="order.paymentStatus === 0 && order.orderStatus === 1"
                  @click="payOrder(order.id)"
                  class="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200 !rounded-button whitespace-nowrap"
                >
                  去支付
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Logistics Modal -->
      <div
        v-if="showLogisticsModal"
        class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      >
        <div class="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[85vh] overflow-auto">
          <div class="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
            <h3 class="text-lg font-medium text-gray-900">物流详情</h3>
            <button @click="closeLogisticsModal" class="text-gray-500 hover:text-gray-700">
              <i class="fas fa-times"></i>
            </button>
          </div>
          <div class="p-6">
            <LogisticsMap :order-detail-id="selectedOrderDetailId!" />
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- 评价弹窗 -->
  <el-dialog
    v-model="showReviewModal"
    title="商品评价"
    width="500px"
    append-to-body
    @close="closeReviewModal"
  >
    <ReviewForm
      v-if="showReviewModal && reviewOrderDetailId"
      :order-detail-id="reviewOrderDetailId"
    />
  </el-dialog>
</template>

<script lang="ts" setup>
import { getUserOrders } from "@/api/order";
import BottomSideBar from "@/components/Common/BottomSideBar.vue";
import LogisticsMap from "@/components/Logistics/LogisticsMap.vue";
import Header from "@/components/Common/Header.vue";
import router from "@/router";
import { ref, onMounted } from "vue";
import { confirmReceive } from "@/api/orderDetail";
import ReviewForm from "@/components/ReviewForm/index.vue";
import { ElMessageBox, ElMessage } from "element-plus";

interface OrderDetail {
  id: number;
  orderId: number;
  productTitle: String;
  skuId: number;
  skuSpecification: String;
  quantity: number;
  price: number;
  imgUrl: String;
  shippedStatus: number;
  isReview: number;
}

interface Order {
  id: number;
  orderNo: string;
  buyerId: number | null;
  totalPrice: number;
  orderStatus: number;
  paymentStatus: number;
  shippingAddress: string;
  orderDetails: OrderDetail[];
  createdAt: string;
  updatedAt: string;
}

interface FilterOption {
  label: string;
  value: number | null;
}

const orders = ref<Order[]>([]);
const currentPage = ref(1);
const totalOrders = ref(0);
const totalPages = ref(1);
const currentFilter = ref<number | null>(null);
const showLogisticsModal = ref(false);
const selectedOrderDetailId = ref<number | null>(null);

// ====== 评价弹窗相关变量 ======
const showReviewModal = ref(false);
const reviewOrderDetailId = ref<number | null>(null);

// ====== 确认收货弹窗 ======
const showConfirmReceiveDialog = (orderDetailId: number) => {
  ElMessageBox.confirm("确认已收到货物？确认后将无法修改物流状态。", "确认收货", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  })
    .then(async () => {
      try {
        await confirmReceive(orderDetailId);
        ElMessage.success("收货成功！");
        // 刷新订单列表
        fetchOrders(currentPage.value);
      } catch (error) {
        ElMessage.error("操作失败，请重试");
      }
    })
    .catch(() => {
      // 用户取消
    });
};

// ====== 打开评价弹窗 ======
const openReviewModal = (orderDetailId: number) => {
  reviewOrderDetailId.value = orderDetailId;
  showReviewModal.value = true;
};

// ====== 关闭评价弹窗并刷新 ======
const closeReviewModal = () => {
  showReviewModal.value = false;
  reviewOrderDetailId.value = null;
  // 可选：提交成功后自动刷新订单（已在 ReviewForm 内部处理）
};

const viewLogistics = (orderDetailId: number) => {
  selectedOrderDetailId.value = orderDetailId;
  showLogisticsModal.value = true;
};

const closeLogisticsModal = () => {
  showLogisticsModal.value = false;
  selectedOrderDetailId.value = null;
};

const handleSearch = () => {
  currentPage.value = 1;
  fetchOrders(1);
  keyword.value = "";
};

const filters: FilterOption[] = [
  { label: "全部订单", value: null },
  { label: "待发货", value: 1 },
  { label: "已发货", value: 2 },
  { label: "已完成", value: 3 },
  { label: "已取消", value: 4 },
];

const keyword = ref("");
const fetchOrders = async (page: number) => {
  const params = {
    keyword: keyword.value.trim() || undefined, // 空字符串转为 undefined，避免传空串
    orderStatus: currentFilter.value, // null 表示“全部”
    paymentStatus: undefined, // 暂不筛选支付状态（除非业务需要）
    buyerId: undefined, // 通常由后端从 token 获取，前端无需传
    page,
    size: 10, // 如果后端需要 size，可加上；若后端用 PageHelper 默认 size 可省略
  };

  const res = await getUserOrders(params); // 确保 api/order.ts 中 getUserOrders 支持传参
  if (res && res.code === 200) {
    orders.value = res.data.data;
    currentPage.value = res.data.current;
    totalOrders.value = res.data.total;
    totalPages.value = res.data.pages;
  }
};

const changeFilter = (value: number | null) => {
  currentFilter.value = value;
  currentPage.value = 1;
  fetchOrders(1);
};

const getOrderStatusText = (status: number, paymentStatus: number): string => {
  if (status === 1 && paymentStatus === 1) {
    return "待发货";
  }
  switch (status) {
    case 1:
      return paymentStatus === 0 ? "待支付" : "待发货";
    case 2:
      return "已发货";
    case 3:
      return "已完成";
    case 4:
      return "已取消";
    default:
      return "未知状态";
  }
};

const getOrderStatusClass = (status: number, paymentStatus: number): string => {
  if (status === 1 && paymentStatus === 1) {
    return "bg-blue-100 text-blue-800"; // 待发货状态样式
  }
  switch (status) {
    case 1:
      return paymentStatus === 0 ? "bg-yellow-100 text-yellow-800" : "bg-blue-100 text-blue-800"; // 待支付或待发货
    case 2:
      return "bg-yellow-100 text-yellow-800";
    case 3:
      return "bg-green-100 text-green-800";
    case 4:
      return "bg-red-100 text-red-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
};

const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const payOrder = (orderId: number) => {
  router.push(`/payOrder/${orderId}`);
};

const prevPage = () => {
  if (currentPage.value > 1) {
    currentPage.value--;
    fetchOrders(currentPage.value);
  }
};

const nextPage = () => {
  if (currentPage.value < totalPages.value) {
    currentPage.value++;
    fetchOrders(currentPage.value);
  }
};

const goToPage = (page: number) => {
  currentPage.value = page;
  fetchOrders(page);
};

const goBack = () => {
  window.history.back();
};

onMounted(() => {
  fetchOrders(1);
});
</script>

<style scoped>
/* Additional custom styles can be added here if needed */
</style>
