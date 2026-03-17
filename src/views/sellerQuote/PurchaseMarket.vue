<template>
  <div class="purchase-market">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">求购广场</div>
      </template>

      <!-- 搜索与筛选 -->
      <el-form :inline="true" :model="searchForm" size="small">
        <el-form-item label="商品名称">
          <el-input v-model="searchForm.title" placeholder="关键词" clearable />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="fetchData">查询</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>

      <!-- 列表 -->
      <el-table :data="requests" border style="width: 100%" v-loading="loading">
        <el-table-column prop="title" label="商品名称" width="180" />
        <el-table-column label="数量/预算">
          <template #default="{ row }">
            {{ row.quantity }} 斤 / ¥{{ row.maxTotalPrice }}
          </template>
        </el-table-column>
        <el-table-column prop="region" label="收货地区" />
        <el-table-column label="截止时间" width="180">
          <template #default="{ row }">
            {{ formatDate(row.expireTime) }}
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag type="success">进行中</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120">
          <template #default="{ row }">
            <el-button size="small" type="primary" @click="viewDetail(row.id)">
              报价
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <el-pagination
        v-if="total > 0"
        background
        layout="total, prev, pager, next"
        :total="total"
        :current-page="searchForm.current"
        :page-size="searchForm.size"
        @current-change="handlePageChange"
        style="margin-top: 16px; text-align: right"
      />
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import dayjs from 'dayjs';
import { getRequestList } from '@/api/groupPurchaseRequest';

const router = useRouter();
const loading = ref(false);
const requests = ref([]);
const total = ref(0);

const searchForm = reactive({
  current: 1,
  size: 10,
  title: '',
  status: 1, // 只查进行中
});

const fetchData = async () => {
  loading.value = true;
  try {
    const res = await getRequestList(searchForm);
    requests.value = res.rows || [];
    total.value = res.total || 0;
  } finally {
    loading.value = false;
  }
};

const viewDetail = (id) => {
  router.push(`/seller/quote/detail/${id}`);
};

const handlePageChange = (page) => {
  searchForm.current = page;
  fetchData();
};

const resetSearch = () => {
  searchForm.title = '';
  searchForm.current = 1;
  fetchData();
};

const formatDate = (date) => {
  return date ? dayjs(date).format('YYYY-MM-DD HH:mm') : '-';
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
</style>