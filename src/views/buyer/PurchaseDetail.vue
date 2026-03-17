<template>
  <div class="purchase-detail">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span>求购详情</span>
          <el-button @click="$router.back()" style="float: right">返回</el-button>
        </div>
      </template>

      <el-descriptions :column="1" border>
        <el-descriptions-item label="商品名称">{{ detail.title }}</el-descriptions-item>
        <el-descriptions-item label="需求数量">{{ detail.quantity }} 斤</el-descriptions-item>
        <el-descriptions-item label="最高预算">¥{{ detail.maxTotalPrice }}</el-descriptions-item>
        <el-descriptions-item label="收货地区">{{
          detail.region || "未填写"
        }}</el-descriptions-item>
        <el-descriptions-item label="截止时间">{{
          formatDate(detail.expireTime)
        }}</el-descriptions-item>
        <el-descriptions-item label="当前状态">
          <el-tag :type="getStatusType(detail.status)">{{ getStatusText(detail.status) }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="创建时间">{{
          formatDate(detail.createdAt)
        }}</el-descriptions-item>
      </el-descriptions>

      <!-- 所有报价列表 -->
      <div class="quotes-list" style="margin-top: 20px">
        <h4>所有报价 (共 {{ quotes.length }} 条)</h4>
        <el-empty v-if="quotes.length === 0" description="暂无报价" />
        <el-table v-else :data="quotes" style="width: 100%; margin-top: 10px">
          <el-table-column label="报价单价" width="120">
            <template #default="scope"> ¥{{ scope.row.quotedPrice }}/斤 </template>
          </el-table-column>
          <el-table-column label="发货说明" prop="deliveryDesc" />
          <el-table-column label="产品图片" width="120">
            <template #default="scope">
              <el-image
                v-if="scope.row.product_image"
                :src="getImageUrl(scope.row.product_image)"
                :preview-src-list="[getImageUrl(scope.row.product_image)]"
                fit="cover"
                style="width: 60px; height: 60px; border-radius: 4px"
                lazy
              />
              <span v-else>无</span>
            </template>
          </el-table-column>
          <el-table-column label="报价时间" width="180">
            <template #default="scope">
              {{ formatDate(scope.row.createdAt) }}
            </template>
          </el-table-column>
          <el-table-column label="操作" width="120" fixed="right">
            <template #default="scope">
              <el-button
                type="primary"
                size="small"
                @click="openAddressModal(scope.row.id)"
                :disabled="detail.status !== 1"
              >
                确认成交
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <!-- 操作按钮（仅进行中） -->
      <div
        v-if="detail.status === 1"
        class="action-buttons"
        style="margin-top: 20px; text-align: right"
      >
        <el-button type="success" @click="updateStatus(2)">标记为已成交</el-button>
        <el-button type="danger" @click="updateStatus(3)">提前关闭</el-button>
      </div>
    </el-card>

    <!-- 地址选择弹窗（仿 PayView.vue） -->
    <el-dialog
      v-model="showAddressModal"
      title="选择收货地址"
      width="600px"
      append-to-body
      @close="showAddressModal = false"
    >
      <div v-if="addresses.length === 0" class="text-center py-8">
        <p class="text-gray-500 mb-4">暂无收货地址</p>
        <el-button type="primary" @click="goToAddressList">+ 添加新地址</el-button>
      </div>

      <el-radio-group v-else v-model="selectedAddressId" style="width: 100%">
        <el-row :gutter="10">
          <el-col v-for="addr in addresses" :key="addr.id" :span="24" style="margin-bottom: 12px">
            <el-radio :label="addr.id" border style="width: 100%; padding: 12px">
              <div>
                <div>
                  <strong>{{ addr.recipientName }}</strong>
                  <span class="ml-4 text-gray-600">{{ formatPhone(addr.phone) }}</span>
                </div>
                <div class="mt-1 text-gray-700">{{ addr.fullAddress }}</div>
              </div>
            </el-radio>
          </el-col>
        </el-row>
      </el-radio-group>

      <template #footer>
        <el-button @click="showAddressModal = false">取消</el-button>
        <el-button
          type="primary"
          :loading="isCreatingOrder"
          :disabled="!selectedAddressId"
          @click="confirmCreateOrder"
        >
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
  
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import dayjs from "dayjs";
import { getRequestDetail, updateRequestStatus } from "@/api/groupPurchaseRequest";
import { getQuotesByRequest, createOrderFromQuote } from "@/api/groupPurchaseQuote";
import { getSelectList } from "@/api/address"; // ✅ 获取地址列表
import { payOrder } from "@/api/pay"; // ✅ 支付接口

const route = useRoute();
const router = useRouter();
const detail = ref({});
const quotes = ref([]);
const addresses = ref([]);
const showAddressModal = ref(false);
const selectedAddressId = ref(null);
const currentQuoteId = ref(null); // 临时存储当前要成交的 quoteId
const isCreatingOrder = ref(false);


const id = Number(route.params.id);
const baseUrl = import.meta.env.VITE_APP_BASE_API || "";

// 工具方法
const getImageUrl = (path) => {
  if (!path) return "";
  return path.startsWith("http") ? path : baseUrl + path;
};

const formatDate = (date) => {
  return date ? dayjs(date).format("YYYY-MM-DD HH:mm:ss") : "-";
};

const formatPhone = (phone) => {
  if (!phone) return "";
  return phone.replace(/(\d{3})\d{4}(\d{4})/, "$1****$2");
};

const getStatusText = (status) => ({ 1: "进行中", 2: "已成交", 3: "已过期" })[status] || "未知";
const getStatusType = (status) => ["", "success", "warning", "danger"][status] || "";

// 加载地址列表
const loadAddresses = async () => {
  try {
    const res = await getSelectList();
    addresses.value = res.data || [];
    if (addresses.value.length > 0) {
      selectedAddressId.value = addresses.value[0].id;
    }
  } catch (error) {
    ElMessage.error("加载地址失败");
  }
};

// 打开地址选择弹窗
const openAddressModal = (quoteId) => {
  currentQuoteId.value = quoteId;
  loadAddresses();
  showAddressModal.value = true;
};

// 跳转到地址管理页
const goToAddressList = () => {
  showAddressModal.value = false;
  router.push("/address");
};

// 确认创建订单并支付
const confirmCreateOrder = async () => {
  if (!selectedAddressId.value) {
    ElMessage.warning("请选择收货地址");
    return;
  }

  isCreatingOrder.value = true;
  try {
    // 1. 创建订单
    const createRes = await createOrderFromQuote({
      quoteId: currentQuoteId.value,
      addressId: selectedAddressId.value,
      remark: "",
    });

    if (createRes.code !== 200) throw new Error("创建订单失败");

    const orderId = createRes.data.orderId; // ✅ 从 Map.of("orderId", id) 中取值
    if (!orderId) throw new Error("订单ID为空");

    // 2. 调用支付接口
    const payRes = await payOrder(orderId);
    if (payRes.code !== 200) throw new Error("支付初始化失败");

    // 3. 替换页面内容并提交表单（支付宝/微信等）
    document.body.innerHTML = payRes.data;
    const form = document.querySelector("form");
    if (form) form.submit();

    // 更新状态
    detail.value.status = 2;
  } catch (error) {
    ElMessage.error(error.message || "操作失败，请重试");
  } finally {
    isCreatingOrder.value = false;
    showAddressModal.value = false;
  }
};

// 其他方法（保持不变）
const updateStatus = async (status) => {
  try {
    await updateRequestStatus(id, status);
    ElMessage.success("状态更新成功");
    detail.value.status = status;
  } catch (error) {
    ElMessage.error("更新失败");
  }
};

const fetchData = async () => {
  const res = await getRequestDetail(id);
  detail.value = res.data;

  try {
    const quoteRes = await getQuotesByRequest(id);
    quotes.value = quoteRes.data || [];
  } catch (error) {
    quotes.value = [];
  }
};

onMounted(() => {
  fetchData();
});
</script>

<style scoped>
.card-header {
  font-size: 18px;
  font-weight: bold;
}
.quotes-list {
  margin-top: 20px;
}
::v-deep(.el-table__empty-block) {
  min-height: 100px;
}
</style>
