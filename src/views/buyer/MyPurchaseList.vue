<template>
  <div class="my-purchase-list">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span>我的求购请求</span>
          <el-button
            type="primary"
            size="small"
            @click="$router.push('/request/center/create')"
            style="float: right"
          >
            发布新求购
          </el-button>
        </div>
      </template>

      <el-table :data="requests" border style="width: 100%">
        <el-table-column prop="title" label="商品名称" width="180" />
        <el-table-column label="数量/预算">
          <template #default="{ row }"> {{ row.quantity }} 斤 / ¥{{ row.maxTotalPrice }} </template>
        </el-table-column>
        <el-table-column prop="region" label="收货地区" />
        <el-table-column label="截止时间" width="180">
          <template #default="{ row }">
            {{ formatDate(row.expireTime) }}
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180">
          <template #default="{ row }">
            <el-button size="small" @click="viewDetail(row.id)">查看详情</el-button>
            <el-button
              v-if="row.status === 1"
              size="small"
              type="primary"
              link
              @click="handleDelete(row.id)"
            >
              删除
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
import { ElMessage, ElMessageBox } from "element-plus";
import dayjs from "dayjs";
import { getMyRequests, deleteRequest } from "@/api/groupPurchaseRequest";

const router = useRouter();
const requests = ref([]);

const getStatusText = (status) => {
  const map = { 1: "进行中", 2: "已成交", 3: "已过期" };
  return map[status] || "未知";
};

const getStatusType = (status) => {
  if (status === 1) return "success";
  if (status === 2) return "warning";
  if (status === 3) return "danger";
  return "";
};

const formatDate = (date) => {
  return date ? dayjs(date).format("YYYY-MM-DD HH:mm") : "-";
};

const viewDetail = (id) => {
  router.push(`/request/center/detail/${id}`);
};

const handleDelete = (id) => {
  ElMessageBox.confirm("确定删除此求购请求？", "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  }).then(async () => {
    try {
      await deleteRequest(id);
      ElMessage.success("删除成功");
      fetchData();
    } catch (error) {
      ElMessage.error("删除失败");
    }
  });
};

const fetchData = async () => {
  const res = await getMyRequests();
  requests.value = res.data || [];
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
