<!-- src/components/Backstage/merchant/index.vue -->
<template>
  <div class="p-6">
    <!-- 查询条件 -->
    <el-card class="mb-6">
      <el-form :model="queryParams" ref="queryFormRef" :inline="true" @submit.prevent>
        <el-form-item label="店铺名称" prop="name">
          <el-input
            v-model="queryParams.name"
            placeholder="请输入店铺名称"
            clearable
            style="width: 200px"
            @keyup.enter="handleQuery"
          />
        </el-form-item>

        <el-form-item label="状态" prop="status">
          <el-select
            v-model="queryParams.status"
            placeholder="请选择状态"
            clearable
            style="width: 120px"
            @change="handleQuery"
          >
            <el-option :value="1" label="审核中" />
            <el-option :value="2" label="已上线" />
            <el-option :value="0" label="已封禁" />
          </el-select>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleQuery">查询</el-button>
          <el-button @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 商家列表 -->
    <el-card>
      <el-table :data="merchantList" v-loading="loading" border>
        <!-- <el-table-column label="ID" prop="id" width="80" align="center" /> -->
        <!-- <el-table-column label="用户ID" prop="userId" width="100" align="center" /> -->

        <el-table-column label="店铺名称" prop="name" min-width="150" />

        <el-table-column label="Logo" width="120" align="center">
          <template #default="scope">
            <el-image
              v-if="scope.row.logo"
              :src="scope.row.logo"
              :preview-src-list="[scope.row.logo]"
              fit="cover"
              style="width: 60px; height: 60px; border-radius: 4px"
              class="cursor-pointer"
              :preview-teleported="true"
              @load="onImageLoad"
            />
            <span v-else class="text-gray-400">无</span>
          </template>
        </el-table-column>

        <el-table-column label="简介" prop="description" min-width="150" show-overflow-tooltip />

        <el-table-column label="状态" prop="status" width="100" align="center">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.status)" effect="plain" size="small">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column label="创建时间" prop="createdAt" width="180" align="center">
          <template #default="scope">
            {{ formatDate(scope.row.createdAt) }}
          </template>
        </el-table-column>

        <el-table-column label="更新时间" prop="updatedAt" width="180" align="center">
          <template #default="scope">
            {{ formatDate(scope.row.updatedAt) }}
          </template>
        </el-table-column>

        <el-table-column label="操作" width="200" fixed="right" align="center">
          <template #default="scope">
            <!-- 通过申请按钮（仅审核中状态显示） -->
            <el-button
              v-if="scope.row.status === 1"
              size="small"
              type="success"
              @click="handleApprove(scope.row)"
            >
              通过申请
            </el-button>

            <!-- 编辑按钮 -->
            <el-button size="small" type="primary" link @click="handleEdit(scope.row)">
              编辑
            </el-button>

            <!-- 封禁/解封按钮 -->
            <el-button
              size="small"
              :type="scope.row.status === 0 ? 'success' : 'danger'"
              @click="handleToggleStatus(scope.row)"
            >
              {{ scope.row.status === 0 ? "解封" : "封禁" }}
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <el-pagination
        v-if="total > 0"
        class="mt-4 flex justify-end"
        background
        layout="total, prev, pager, next, sizes"
        :page-sizes="[10, 20, 30, 50]"
        v-model:current-page="queryParams.pageNum"
        v-model:page-size="queryParams.pageSize"
        :total="total"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </el-card>

    <!-- 编辑商家对话框 -->
    <el-dialog
      :title="editDialogTitle"
      v-model="editDialogVisible"
      width="600px"
      append-to-body
      @close="closeEditDialog"
    >
      <el-form
        ref="editFormRef"
        :model="editForm"
        :rules="editRules"
        label-width="100px"
        v-loading="editLoading"
      >
        <el-form-item label="店铺名称" prop="name">
          <el-input v-model="editForm.name" placeholder="请输入店铺名称" />
        </el-form-item>

        <el-form-item label="店铺简介" prop="description">
          <el-input
            v-model="editForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入店铺简介"
          />
        </el-form-item>

        <el-form-item label="店铺Logo" prop="logo">
          <ImageUpload
            v-model="editForm.logo"
            :limit="1"
            :fileSize="2"
            :fileType="['png', 'jpg', 'jpeg']"
          />
        </el-form-item>

        <el-form-item label="营业执照" prop="licenseImage">
          <div v-if="editForm.licenseImage" class="mb-2">
            <el-image
              :src="editForm.licenseImage"
              :preview-src-list="[editForm.licenseImage]"
              fit="cover"
              style="width: 200px; height: 150px; border: 1px solid #dcdfe6; border-radius: 4px"
              class="cursor-pointer"
            />
          </div>
          <el-button v-else type="primary" @click="viewLicense" size="small">
            查看营业执照
          </el-button>
        </el-form-item>

        <el-form-item label="状态" prop="status">
          <el-select v-model="editForm.status" placeholder="请选择状态">
            <el-option :value="0" label="已封禁" />
            <el-option :value="1" label="审核中" />
            <el-option :value="2" label="已上线" />
          </el-select>
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="closeEditDialog">取消</el-button>
          <el-button type="primary" @click="submitEditForm" :loading="editLoading">保存</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 营业执照预览对话框 -->
    <el-dialog title="营业执照预览" v-model="licenseDialogVisible" width="600px" append-to-body>
      <el-image
        v-if="currentLicenseImage"
        :src="currentLicenseImage"
        :preview-src-list="[currentLicenseImage]"
        fit="contain"
        style="width: 100%; height: 400px"
        class="cursor-pointer"
      />
      <div v-else class="text-center text-gray-500 py-10">无营业执照图片</div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { listMerchant, updateMerchant, selectById } from "@/api/merchant";
import ImageUpload from "@/components/ImageUpload/index.vue";

// 查询参数
const queryParams = ref({
  name: "",
  status: null as number | null,
  pageNum: 1,
  pageSize: 10,
});

// 数据
const merchantList = ref<any[]>([]);
const total = ref(0);
const loading = ref(false);

// 编辑相关
const editDialogVisible = ref(false);
const editLoading = ref(false);
const editFormRef = ref();
const currentEditId = ref<number | null>(null);
const currentLicenseImage = ref<string | null>(null);
const licenseDialogVisible = ref(false);

// 编辑表单
const editForm = reactive({
  id: null as number | null,
  userId: null as number | null,
  name: "",
  logo: "",
  description: "",
  status: 1 as number,
  licenseImage: "",
  categoryIds: [] as number[],
});

const onImageLoad = (e) => {
  console.log("图片加载完成", e);
};

// 表单验证规则
const editRules = reactive({
  name: [
    { required: true, message: "请输入店铺名称", trigger: "blur" },
    { max: 100, message: "店铺名称不能超过100个字符", trigger: "blur" },
  ],
  description: [{ max: 255, message: "店铺简介不能超过255个字符", trigger: "blur" }],
  status: [{ required: true, message: "请选择状态", trigger: "change" }],
});

// 获取列表
const getList = async () => {
  loading.value = true;
  try {
    const params = {
      ...queryParams.value,
      pageNum: queryParams.value.pageNum,
      pageSize: queryParams.value.pageSize,
    };
    const res = await listMerchant(params);
    if (res.code === 200) {
      merchantList.value = res.data.data || [];
      total.value = res.data.total || 0;
    } else {
      ElMessage.error(res.msg || "获取数据失败");
    }
  } catch (error) {
    ElMessage.error("请求失败");
    console.error(error);
  } finally {
    loading.value = false;
  }
};

// 状态映射
const getStatusText = (status: number): string => {
  switch (status) {
    case 0:
      return "已封禁";
    case 1:
      return "审核中";
    case 2:
      return "已上线";
    default:
      return "未知";
  }
};

const getStatusType = (status: number): "" | "success" | "warning" | "danger" => {
  switch (status) {
    case 2:
      return "success"; // 已上线 - 成功
    case 1:
      return "warning"; // 审核中 - 警告
    case 0:
      return "danger"; // 已封禁 - 危险
    default:
      return "";
  }
};

// 格式化时间
const formatDate = (dateStr: string): string => {
  if (!dateStr) return "-";
  const date = new Date(dateStr);
  return date.toLocaleString("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
};

// 查询
const handleQuery = () => {
  queryParams.value.pageNum = 1;
  getList();
};

// 重置
const resetQuery = () => {
  queryParams.value.name = "";
  queryParams.value.status = null;
  queryParams.value.pageNum = 1;
  getList();
};

// 分页事件
const handleSizeChange = (val: number) => {
  queryParams.value.pageSize = val;
  getList();
};

const handleCurrentChange = (val: number) => {
  queryParams.value.pageNum = val;
  getList();
};

// 通过申请
const handleApprove = (row: any) => {
  ElMessageBox.confirm(
    `确定要通过商家 "${row.name}" 的申请吗？通过后商家将可以上线营业。`,
    "确认通过",
    {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning",
    },
  )
    .then(async () => {
      try {
        // 更新状态为已上线(2)
        const updateData = {
          id: row.id,
          status: 2,
        };
        await updateMerchant(updateData);
        ElMessage.success("商家申请已通过");
        getList(); // 刷新列表
      } catch (error) {
        ElMessage.error("操作失败，请重试");
        console.error(error);
      }
    })
    .catch(() => {
      // 取消操作
    });
};

// 编辑商家
const handleEdit = async (row: any) => {
  try {
    editLoading.value = true;
    // 获取完整商家信息
    const res = await selectById(row.id);
    if (res.code === 200) {
      const merchantData = res.data;
      editForm.id = merchantData.id;
      editForm.userId = merchantData.userId;
      editForm.name = merchantData.name;
      editForm.logo = merchantData.logo;
      editForm.description = merchantData.description;
      editForm.status = merchantData.status;
      editForm.licenseImage = merchantData.licenseImage;
      editForm.categoryIds = merchantData.categoryIds || [];
      currentEditId.value = row.id;
      editDialogVisible.value = true;
    } else {
      ElMessage.error("获取商家详情失败");
    }
  } catch (error) {
    ElMessage.error("获取商家详情失败");
    console.error(error);
  } finally {
    editLoading.value = false;
  }
};

// 查看营业执照
const viewLicense = () => {
  if (editForm.licenseImage) {
    currentLicenseImage.value = editForm.licenseImage;
    licenseDialogVisible.value = true;
  } else {
    ElMessage.warning("该商家未上传营业执照");
  }
};

// 封禁/解封商家
const handleToggleStatus = (row: any) => {
  const newStatus = row.status === 0 ? 2 : 0; // 0->2(解封), 其他->0(封禁)
  const actionText = row.status === 0 ? "解封" : "封禁";
  const confirmMessage =
    row.status === 0
      ? `确定要解封商家 "${row.name}" 吗？解封后商家将恢复上线状态。`
      : `确定要封禁商家 "${row.name}" 吗？封禁后商家将无法营业。`;

  ElMessageBox.confirm(confirmMessage, `确认${actionText}`, {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  })
    .then(async () => {
      try {
        const updateData = {
          id: row.id,
          status: newStatus,
        };
        await updateMerchant(updateData);
        ElMessage.success(`商家已${actionText}`);
        getList(); // 刷新列表
      } catch (error) {
        ElMessage.error("操作失败，请重试");
        console.error(error);
      }
    })
    .catch(() => {
      // 取消操作
    });
};

// 提交编辑表单
const submitEditForm = () => {
  editFormRef.value?.validate(async (valid: boolean) => {
    if (valid) {
      try {
        editLoading.value = true;
        await updateMerchant(editForm);
        ElMessage.success("商家信息更新成功");
        editDialogVisible.value = false;
        getList(); // 刷新列表
      } catch (error) {
        ElMessage.error("更新失败，请重试");
        console.error(error);
      } finally {
        editLoading.value = false;
      }
    }
  });
};

// 关闭编辑对话框
const closeEditDialog = () => {
  editDialogVisible.value = false;
  // 重置表单
  editForm.id = null;
  editForm.userId = null;
  editForm.name = "";
  editForm.logo = "";
  editForm.description = "";
  editForm.status = 1;
  editForm.licenseImage = "";
  editForm.categoryIds = [];
  if (editFormRef.value) {
    editFormRef.value.clearValidate();
  }
};

// 计算编辑对话框标题
const editDialogTitle = computed(() => {
  return currentEditId.value ? "编辑商家信息" : "商家详情";
});

// 初始化
onMounted(() => {
  getList();
});
</script>

<style scoped>
.cursor-pointer {
  cursor: pointer;
}

/* 预览模态框整体样式 */
:deep(.el-image-viewer__wrapper) {
  backdrop-filter: blur(10px);
}

/* 预览图片样式 */
:deep(.el-image-viewer__img) {
  border-radius: 8px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
}

/* 操作按钮样式 */
:deep(.el-image-viewer__btn) {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
}

:deep(.el-image-viewer__btn i) {
  color: white;
  font-size: 18px;
}

/* 关闭按钮 */
:deep(.el-image-viewer__close) {
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 20px;
}
</style>
