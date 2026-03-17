<template>
  <div class="p-6">
    <div class="flex items-center justify-between mb-6">
      <h2 class="text-2xl font-bold text-gray-800">全平台评价管理</h2>
      <div class="flex items-center space-x-4">
        <el-input
          v-model="queryParams.keyword"
          placeholder="搜索内容、商品或用户"
          class="!w-64"
          clearable
          @keyup.enter="handleQuery"
        >
          <template #prefix>
            <i class="fas fa-search"></i>
          </template>
        </el-input>
        <el-select v-model="queryParams.rating" placeholder="评分筛选" clearable class="!w-32">
          <el-option label="5 星" :value="5" />
          <el-option label="4 星" :value="4" />
          <el-option label="3 星" :value="3" />
          <el-option label="2 星" :value="2" />
          <el-option label="1 星" :value="1" />
        </el-select>
        <el-button type="primary" @click="handleQuery">查询</el-button>
      </div>
    </div>

    <!-- 评价列表 -->
    <el-table v-loading="loading" :data="reviews" border style="width: 100%">
      <el-table-column label="商品信息" min-width="200">
        <template #default="{ row }">
          <div class="flex items-center">
            <el-image
              :src="row.productMainImage"
              class="w-12 h-12 rounded flex-shrink-0 mr-3"
              fit="cover"
            />
            <span class="truncate">{{ row.productTitle }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="评价用户" width="150">
        <template #default="{ row }">
          <div class="flex items-center">
            <el-avatar :size="24" :src="row.userAvatar" class="mr-2" />
            <span>{{ row.username }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="评分" width="120" align="center">
        <template #default="{ row }">
          <el-rate v-model="row.rating" disabled />
        </template>
      </el-table-column>
      <el-table-column label="评价内容" min-width="300">
        <template #default="{ row }">
          <p class="text-sm text-gray-700 mb-2">{{ row.content }}</p>
          <div v-if="row.imageUrls && row.imageUrls.length > 0" class="flex flex-wrap gap-1">
            <el-image
              v-for="(url, index) in row.imageUrls"
              :key="index"
              :src="url"
              :preview-src-list="row.imageUrls"
              :initial-index="index"
              fit="cover"
              class="w-12 h-12 rounded cursor-pointer border border-gray-100"
            />
          </div>
        </template>
      </el-table-column>
      <el-table-column label="评价时间" width="180" align="center">
        <template #default="{ row }">
          {{ formatDate(row.createdAt) }}
        </template>
      </el-table-column>
      <el-table-column label="操作" width="120" align="center" fixed="right">
        <template #default="{ row }">
          <el-button type="danger" link @click="handleDelete(row)">
            <i class="fas fa-trash-alt mr-1"></i>删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <div class="mt-6 flex justify-end">
      <el-pagination
        v-model:current-page="queryParams.page"
        v-model:page-size="queryParams.size"
        :total="total"
        :page-sizes="[10, 20, 50]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handlePageChange"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { getAdminReviews, deleteReviewByAdmin } from '@/api/review';
import { ElMessage, ElMessageBox } from 'element-plus';
import dayjs from 'dayjs';

const loading = ref(false);
const reviews = ref([]);
const total = ref(0);

const queryParams = reactive({
  page: 1,
  size: 10,
  keyword: '',
  rating: null
});

const fetchData = async () => {
  loading.value = true;
  try {
    const res = await getAdminReviews(queryParams);
    if (res && res.code === 200) {
      reviews.value = res.data.data || [];
      total.value = res.data.total || 0;
    }
  } catch (error) {
    console.error('获取评价列表失败:', error);
    ElMessage.error('获取评价列表失败');
  } finally {
    loading.value = false;
  }
};

const handleQuery = () => {
  queryParams.page = 1;
  fetchData();
};

const handleSizeChange = (val: number) => {
  queryParams.size = val;
  fetchData();
};

const handlePageChange = (val: number) => {
  queryParams.page = val;
  fetchData();
};

const handleDelete = (row: any) => {
  ElMessageBox.confirm(
    `确定要删除该条评价吗？此操作不可撤格。`,
    '警告',
    {
      confirmButtonText: '确定删除',
      cancelButtonText: '取消',
      type: 'warning',
    }
  ).then(async () => {
    try {
      const res = await deleteReviewByAdmin(row.id);
      if (res && res.code === 200) {
        ElMessage.success('删除成功');
        fetchData();
      }
    } catch (error) {
      console.error('删除评价失败:', error);
    }
  }).catch(() => {});
};

const formatDate = (date: string) => {
  return dayjs(date).format('YYYY-MM-DD HH:mm:ss');
};

onMounted(() => {
  fetchData();
});
</script>

<style scoped>
.truncate {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
