<template>
  <div class="app-container">
    <el-form
      :model="queryParams"
      ref="queryRef"
      :inline="true"
      v-show="showSearch"
      label-width="68px"
    >
      <el-form-item label="用户名" prop="username">
        <el-input
          v-model="queryParams.username"
          placeholder="请输入用户名"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="登录账号" prop="account">
        <el-input
          v-model="queryParams.account"
          placeholder="请输入登录账号"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="邮箱" prop="email">
        <el-input
          v-model="queryParams.email"
          placeholder="请输入邮箱"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="电话号码" prop="phone">
        <el-input
          v-model="queryParams.phone"
          placeholder="请输入电话号码"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="Plus"
          @click="handleAdd"
          v-hasPermi="['userBackstage:userBackstage:add']"
          >新增</el-button
        >
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="success"
          plain
          icon="Edit"
          :disabled="single"
          @click="handleUpdate"
          v-hasPermi="['userBackstage:userBackstage:edit']"
          >修改</el-button
        >
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="Delete"
          :disabled="multiple"
          @click="handleDelete"
          v-hasPermi="['userBackstage:userBackstage:remove']"
          >删除</el-button
        >
      </el-col>
      <!-- ✅ 新增：批量禁用按钮 -->
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="CircleClose"
          :disabled="multiple"
          @click="handleBatchForbid"
          v-hasPermi="['userBackstage:userBackstage:forbid']"
          >批量禁用</el-button
        >
      </el-col>
      <!-- 批量重置密码 -->
      <el-col :span="1.5">
        <el-button
          type="success"
          plain
          icon="Refresh"
          :disabled="multiple"
          @click="handleResetPwd"
          v-hasPermi="['userBackstage:userBackstage:forbid']"
          >批量重置密码</el-button
        >
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table
      v-loading="loading"
      :data="userBackstageList"
      @selection-change="handleSelectionChange"
      row-key="id"
    >
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="用户ID" align="center" prop="id" />
      <el-table-column label="用户名" align="center" prop="username" />
      <el-table-column label="登录账号" align="center" prop="account" />
      <el-table-column label="邮箱" align="center" prop="email" />
      <el-table-column label="电话号码" align="center" prop="phone" />
      <!-- ✅ 修改：状态列使用 el-switch -->
      <el-table-column label="状态" align="center" width="100">
        <template #default="scope">
          <el-switch
            v-model="scope.row.accountStatus"
            :active-value="1"
            :inactive-value="0"
            active-text="启用"
            inactive-text="禁用"
            inline-prompt
            @change="handleStatusChange(scope.row)"
          />
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="createdAt" width="180">
        <template #default="scope">
          <span>{{ parseTime(scope.row.createdAt, "{y}-{m}-{d}") }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)"
            >修改</el-button
          >
          <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)"
            >删除</el-button
          >
          <el-button link type="primary" icon="Refresh" @click="handleResetPwd(scope.row)"
            >重置密码</el-button
          >
        </template>
      </el-table-column>
    </el-table>

    <div class="mt-4 flex justify-end">
      <el-pagination
        v-if="total > 0"
        v-model:current-page="queryParams.pageNum"
        v-model:page-size="queryParams.pageSize"
        :total="total"
        layout="total, prev, pager, next, sizes"
        :page-sizes="[10, 20, 30, 50]"
        @size-change="getList"
        @current-change="getList"
        background
      />
    </div>

    <!-- 添加或修改用户信息对话框 -->
    <el-dialog :title="title" v-model="open" width="500px" append-to-body>
      <el-form ref="userBackstageRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="form.username" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="登录账号" prop="account">
          <el-input v-model="form.account" placeholder="请输入登录账号" />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="form.password" placeholder="请输入密码" show-password />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="form.email" placeholder="请输入邮箱" />
        </el-form-item>
        <el-form-item label="电话号码" prop="phone">
          <el-input v-model="form.phone" placeholder="请输入电话号码" />
        </el-form-item>
        <el-form-item label="头像地址" prop="avatar">
          <image-upload v-model="form.avatar" :limit="1" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="UserBackstage">
import { ref, reactive, toRefs } from "vue";
import {
  listUserBackstage,
  getUserBackstage,
  delUserBackstage,
  addUserBackstage,
  updateUserBackstage,
  forbidUserBackstage,
  resetPwdUserBackstage,
} from "@/api/userBackstage/userBackstage";
import { parseTime } from "@/utils/ruoyi";
import { ElMessageBox, ElMessage } from "element-plus";
import ImageUpload from "@/components/ImageUpload/index.vue";

// refs
const userBackstageList = ref([]);
const open = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);
const title = ref("");

// 表单 refs
const queryRef = ref();
const userBackstageRef = ref();

const data = reactive({
  form: {},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    username: null,
    account: null,
    email: null,
    phone: null,
  },
  rules: {
    username: [{ required: true, message: "用户名不能为空", trigger: "blur" }],
    account: [{ required: true, message: "登录账号不能为空", trigger: "blur" }],
    // 密码非必填（编辑时可不改）
  },
});

const { queryParams, form, rules } = toRefs(data);

/** 查询用户列表 */
function getList() {
  loading.value = true;
  listUserBackstage(queryParams.value).then((response) => {
    userBackstageList.value = response.rows;
    total.value = response.total;
    loading.value = false;
  });
}

// 取消按钮
function cancel() {
  open.value = false;
  reset();
}

// 表单重置
function reset() {
  form.value = {
    id: null,
    username: null,
    account: null,
    password: "",
    email: null,
    phone: null,
    avatar: null,
    accountStatus: null,
    createdAt: null,
    updatedAt: null,
  };
  userBackstageRef.value?.resetFields();
}

/** 搜索 */
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

/** 重置查询 */
function resetQuery() {
  queryRef.value?.resetFields();
  handleQuery();
}

// 多选
function handleSelectionChange(selection) {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length !== 1;
  multiple.value = !selection.length;
}

/** 切换状态（单个） */
async function handleStatusChange(row) {
  try {
    // 调用修改接口，只传 id 和 accountStatus
    await updateUserBackstage({
      id: row.id,
      accountStatus: row.accountStatus,
    });
    ElMessage.success(row.accountStatus === 1 ? "启用成功" : "禁用成功");
  } catch (error) {
    // 恢复原状态
    row.accountStatus = row.accountStatus === 1 ? 0 : 1;
    ElMessage.error("操作失败");
  }
}

/** 批量禁用 */
function handleBatchForbid() {
  const _ids = ids.value;
  if (_ids.length === 0) {
    ElMessage.warning("请至少选择一个用户");
    return;
  }

  ElMessageBox.confirm(`是否确认禁用选中的 ${_ids.length} 个用户？`, "警告", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  })
    .then(async () => {
      await forbidUserBackstage(_ids);
      ElMessage.success("批量禁用成功");
      getList(); // 刷新列表
    })
    .catch(() => {});
}

/** 新增 */
function handleAdd() {
  reset();
  open.value = true;
  title.value = "添加用户信息";
}

/** 修改 */
function handleUpdate(row) {
  reset();
  const _id = row.id || ids.value[0];
  getUserBackstage(_id).then((response) => {
    form.value = response.data;
    // 清空密码字段，避免前端显示
    form.value.password = "";
    open.value = true;
    title.value = "修改用户信息";
  });
}

/** 提交 */
function submitForm() {
  userBackstageRef.value?.validate((valid) => {
    if (valid) {
      const api = form.value.id != null ? updateUserBackstage : addUserBackstage;
      api(form.value).then(() => {
        ElMessage.success(form.value.id ? "修改成功" : "新增成功");
        open.value = false;
        getList();
      });
    }
  });
}

/** 删除 */
function handleDelete(row) {
  const _ids = row?.id ? [row.id] : ids.value;
  ElMessageBox.confirm(`是否确认删除用户编号为“${_ids.join("、")}”的数据项？`, "警告", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  })
    .then(() => {
      return delUserBackstage(_ids);
    })
    .then(() => {
      getList();
      ElMessage.success("删除成功");
    })
    .catch(() => {});
}

/*重置密码 */
function handleResetPwd(row) {
  const _ids = row?.id ? [row.id] : ids.value;
  ElMessageBox.confirm(`是否确认重置用户编号为“${_ids.join("、")}”的密码？`, "警告", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  })
    .then(() => {
      return resetPwdUserBackstage(_ids);
    })
    .then(() => {
      getList();
      ElMessage.success("重置密码成功");
    })
    .catch(() => {});
}

getList();
</script>
