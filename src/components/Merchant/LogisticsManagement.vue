<!-- 代码已包含 CSS：使用 TailwindCSS , 安装 TailwindCSS 后方可看到布局样式效果 -->

<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Header -->
    <header class="bg-white shadow-sm">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
        <h1 class="text-2xl font-bold text-gray-800">发货管理</h1>
        <div class="flex items-center space-x-4">
          <button class="text-gray-600 hover:text-green-600">
            <i class="fas fa-filter"></i>
          </button>
          <button class="text-gray-600 hover:text-green-600">
            <i class="fas fa-question-circle"></i>
          </button>
        </div>
      </div>
    </header>

    <!-- Main Content -->
    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="bg-white rounded-lg shadow overflow-hidden">
        <div class="px-6 py-4 border-b border-gray-200">
          <h2 class="text-lg font-medium text-gray-800">所有相关订单</h2>
        </div>

        <!-- Order List -->
        <div class="divide-y divide-gray-200">
          <div v-for="order in orders" :key="order.orderDetailId" class="p-6">
            <div class="flex items-start">
              <!-- Product Image -->
              <div class="flex-shrink-0 w-24 h-24 rounded-md overflow-hidden">
                <img
                  :src="order.productMainImage"
                  alt="Product Image"
                  class="w-full h-full object-cover"
                />
              </div>

              <!-- Product Info -->
              <div class="ml-4 flex-1">
                <div class="flex items-start justify-between">
                  <div>
                    <h3 class="text-lg font-medium text-gray-900">{{ order.productTitle }}</h3>
                    <p class="mt-1 text-sm text-gray-500">{{ order.skuSpecification }}</p>
                    <div class="mt-2 flex items-center">
                      <span class="text-lg font-semibold text-gray-900"
                        >¥{{ order.price.toFixed(2) }}</span
                      >
                      <span class="ml-4 text-gray-700">数量: {{ order.quantity }}</span>
                    </div>
                  </div>

                  <!-- Status and Action Buttons -->
                  <div class="flex flex-col items-end space-y-3">
                    <!-- Status Tag -->
                    <span
                      :class="{
                        'bg-gray-100 text-gray-800': order.shippedStatus === 0,
                        'bg-green-100 text-green-800': order.shippedStatus === 1,
                        'bg-blue-100 text-blue-800': order.shippedStatus === 2,
                      }"
                      class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium"
                    >
                      {{ getStatusText(order.shippedStatus) }}
                    </span>

                    <!-- Action Button -->
                    <div v-if="order.shippedStatus === 0">
                      <button
                        @click="openShipModal(order)"
                        class="!rounded-button whitespace-nowrap bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
                      >
                        发货
                      </button>
                    </div>
                    <div v-else class="text-sm text-gray-600">
                      <p>物流: {{ order.logisticsCompany || "-" }}</p>
                      <p>单号: {{ order.trackingNumber || "-" }}</p>
                    </div>
                    <div v-if="order.shippedStatus === 1">
                      <button
                        @click="viewLogistics(order.orderDetailId)"
                        class="!rounded-button whitespace-nowrap bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
                      >
                        查看物流
                      </button>
                    </div>
                  </div>
                </div>

                <!-- Destination Info -->
                <div class="mt-4 text-sm text-gray-600">
                  <p><i class="fas fa-map-marker-alt mr-2"></i>{{ order.destination }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>

    <!-- Shipping Modal -->
    <div
      v-if="showModal"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
    >
      <div class="bg-white rounded-lg shadow-xl max-w-md w-full">
        <div class="px-6 py-4 border-b border-gray-200">
          <h3 class="text-lg font-medium text-gray-900">填写发货信息</h3>
        </div>

        <form @submit.prevent="submitShipment" class="px-6 py-4">
          <!-- <div class="mb-4">
            <label class="block text-sm font-medium text-gray-700 mb-1">订单项 ID</label>
            <input
              type="text"
              :value="currentOrder?.orderDetailId"
              readonly
              class="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100 text-gray-500"
            />
          </div> -->

          <div class="mb-4">
            <label class="block text-sm font-medium text-gray-700 mb-1">物流单号 *</label>
            <input
              v-model="shipmentForm.trackingNumber"
              type="text"
              placeholder="请输入物流单号"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
            />
          </div>

          <div class="mb-4">
            <label class="block text-sm font-medium text-gray-700 mb-1">物流公司 *</label>
            <div class="relative">
              <select
                v-model="shipmentForm.logisticsCompany"
                class="w-full px-3 py-2 border border-gray-300 rounded-md appearance-none focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
              >
                <option value="" disabled>请选择物流公司</option>
                <option value="顺丰速运">顺丰速运</option>
                <option value="圆通快递">圆通快递</option>
                <option value="中通快递">中通快递</option>
                <option value="申通快递">申通快递</option>
                <option value="韵达快递">韵达快递</option>
                <option value="百世快递">百世快递</option>
                <option value="邮政EMS">邮政EMS</option>
              </select>
              <div
                class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700"
              >
                <i class="fas fa-chevron-down"></i>
              </div>
            </div>
          </div>

          <div class="mb-4">
            <label class="block text-sm font-medium text-gray-700 mb-1">买家收货信息</label>
            <div class="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50">
              {{ currentOrder?.destination }}
            </div>
          </div>

          <div class="flex justify-end space-x-3 mt-6">
            <button
              type="button"
              @click="closeModal"
              class="!rounded-button whitespace-nowrap px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              取消
            </button>
            <button
              type="submit"
              :disabled="!shipmentForm.trackingNumber || !shipmentForm.logisticsCompany"
              class="!rounded-button whitespace-nowrap px-4 py-2 bg-green-600 text-white rounded-md text-sm font-medium hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
              @click="handleShipItem"
            >
              确认发货
            </button>
          </div>
        </form>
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
</template>

<script lang="ts" setup>
import { getOrderDetailLogistics, shipOrderItem } from "@/api/logistics";
import { ElMessage } from "element-plus";
import { onMounted, ref } from "vue";
import LogisticsMap from "@/components/Logistics/LogisticsMap.vue";

interface OrderItem {
  orderDetailId: number;
  productTitle: string;
  skuSpecification: string;
  price: number;
  quantity: number;
  productMainImage: string;
  shippedStatus: number;
  trackingNumber: string | null;
  logisticsCompany: string | null;
  startAt: string | null;
  currentLocation: string | null;
  destination: string;
}

interface ShipmentForm {
  orderDetailId: number | null;
  trackingNumber: string;
  logisticsCompany: string;
}

const orders = ref<OrderItem[]>([]);

const showModal = ref(false);
const currentOrder = ref<OrderItem | null>(null);
const shipmentForm = ref<ShipmentForm>({
  orderDetailId: null,
  trackingNumber: "",
  logisticsCompany: "",
});

const showLogisticsModal = ref(false);
const selectedOrderDetailId = ref<number | null>(null);

const getStatusText = (status: number): string => {
  switch (status) {
    case 0:
      return "未发货";
    case 1:
      return "已发货";
    case 2:
      return "已签收";
    default:
      return "未知状态";
  }
};

const openShipModal = (order: OrderItem) => {
  currentOrder.value = order;
  shipmentForm.value = {
    orderDetailId: order.orderDetailId,
    trackingNumber: "",
    logisticsCompany: "",
  };
  showModal.value = true;
};

const closeModal = () => {
  showModal.value = false;
  currentOrder.value = null;
};

const viewLogistics = (orderDetailId: number) => {
  selectedOrderDetailId.value = orderDetailId;
  showLogisticsModal.value = true;
};

const closeLogisticsModal = () => {
  showLogisticsModal.value = false;
  selectedOrderDetailId.value = null;
};

const submitShipment = () => {
  if (!shipmentForm.value.trackingNumber || !shipmentForm.value.logisticsCompany) {
    ElMessage("请填写完整的发货信息");
    return;
  }

  // Find the order in the list and update its status
  const orderIndex = orders.value.findIndex(
    (o) => o.orderDetailId === currentOrder.value?.orderDetailId,
  );
  if (orderIndex !== -1) {
    orders.value[orderIndex].shippedStatus = 1;
    orders.value[orderIndex].trackingNumber = shipmentForm.value.trackingNumber;
    orders.value[orderIndex].logisticsCompany = shipmentForm.value.logisticsCompany;
  }

  closeModal();
};

// 获取订单物流详情列表
const loadOrderLogisticsList = async () => {
  const res = await getOrderDetailLogistics();
  if (res && res.code === 200) {
    orders.value = res.data;
  }
};

// 发送请求到后端进行发货处理
const handleShipItem = async () => {
  const res = await shipOrderItem(shipmentForm.value);
  if (res?.code === 200) {
    ElMessage.success("发货成功");
  }
};

onMounted(() => {
  loadOrderLogisticsList();
});
</script>

<style scoped>
/* Additional custom styles can be added here if needed */
</style>
