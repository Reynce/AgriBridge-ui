<template>
  <div class="my-quotes">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span>我的报价记录</span>
        </div>
      </template>

      <el-table v-loading="loading" :data="quotes" style="width: 100%">
        <el-table-column label="求购标题" prop="requestTitle" min-width="150" show-overflow-tooltip />
        <el-table-column label="报价单价" width="120">
          <template #default="scope"> ¥{{ scope.row.quotedPrice }}/斤 </template>
        </el-table-column>
        <el-table-column label="发货说明" prop="deliveryDesc" show-overflow-tooltip />
        <el-table-column label="求购状态" width="120">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.requestStatus)">
              {{ getStatusText(scope.row.requestStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="报价时间" width="180">
          <template #default="scope">
            {{ formatDate(scope.row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="scope">
            <el-button size="small" type="primary" link @click="viewDetail(scope.row.requestId)">
              查看求购
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { getMyQuotes } from "@/api/groupPurchaseQuote";
import dayjs from "dayjs";

const router = useRouter();
const loading = ref(false);
const quotes = ref([]);

const fetchData = async () => {
  loading.value = true;
  try {
    const res = await getMyQuotes();
    quotes.value = res.data || [];
  } finally {
    loading.value = false;
  }
};

const getStatusType = (status) => {
  const types = {
    1: "success", // 进行中
    2: "info",    // 已成交
    3: "danger",  // 已过期
  };
  return types[status] || "";
};

const getStatusText = (status) => {
  const texts = {
    1: "进行中",
    2: "已成交",
    3: "已过期",
  };
  return texts[status] || "未知";
};

const formatDate = (date) => {
  return date ? dayjs(date).format("YYYY-MM-DD HH:mm:ss") : "-";
};

const viewDetail = (requestId) => {
  router.push(`/seller/quote/detail/${requestId}`);
};

onMounted(() => {
  fetchData();
});
</script>

<style scoped>
.my-quotes {
  padding: 0;
}
.card-header {
  font-size: 18px;
  font-weight: bold;
}
</style>
