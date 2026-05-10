<template>
  <div class="app-container">
    <el-form
      :model="queryParams"
      ref="queryRef"
      :inline="true"
      v-show="showSearch"
      label-width="68px"
    >
      <el-form-item label="订单号" prop="orderNo">
        <el-input
          v-model="queryParams.orderNo"
          placeholder="请输入订单号"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="买家id" prop="buyerId">
        <el-input
          v-model="queryParams.buyerId"
          placeholder="请输入买家id"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <!-- <el-form-item label="总价" prop="totalPrice">
        <el-input
          v-model="queryParams.totalPrice"
          placeholder="请输入总价"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item> -->
      <!-- <el-form-item label="订单超时时间" prop="timeoutAt">
        <el-date-picker
          clearable
          v-model="queryParams.timeoutAt"
          type="date"
          value-format="YYYY-MM-DD"
          placeholder="请选择订单超时时间"
        >
        </el-date-picker>
      </el-form-item> -->
      <!-- <el-form-item label="创建时间" prop="createdAt">
        <el-date-picker
          clearable
          v-model="queryParams.createdAt"
          type="date"
          value-format="YYYY-MM-DD"
          placeholder="请选择创建时间"
        >
        </el-date-picker>
      </el-form-item> -->
      <!-- <el-form-item label="更新时间" prop="updatedAt">
        <el-date-picker
          clearable
          v-model="queryParams.updatedAt"
          type="date"
          value-format="YYYY-MM-DD"
          placeholder="请选择更新时间"
        >
        </el-date-picker>
      </el-form-item> -->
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
          v-hasPermi="['order:order:add']"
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
          v-hasPermi="['order:order:edit']"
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
          v-hasPermi="['order:order:remove']"
          >删除</el-button
        >
      </el-col>
      <!-- <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="Download"
          @click="handleExport"
          v-hasPermi="['order:order:export']"
          >导出</el-button
        >
      </el-col> -->
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="orderList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <!-- <el-table-column label="主键" align="center" prop="id" /> -->
      <el-table-column label="订单号" align="center" prop="orderNo" />
      <el-table-column label="买家id" align="center" prop="buyerId" />
      <el-table-column label="总价" align="center" prop="totalPrice" />
      <!-- 订单状态：使用作用域插槽 -->
      <el-table-column label="订单状态" align="center" prop="orderStatus">
        <template #default="scope">
          {{ orderStatusMap[scope.row.orderStatus] || "未知" }}
        </template>
      </el-table-column>
      <el-table-column label="订单超时时间" align="center" prop="timeoutAt" width="180">
        <template #default="scope">
          <span>{{ parseTime(scope.row.timeoutAt, "{y}-{m}-{d} {h}:{i}:{s}") }}</span>
        </template>
      </el-table-column>
      <!-- 支付状态：使用作用域插槽 -->
      <el-table-column label="支付状态" align="center" prop="paymentStatus">
        <template #default="scope">
          {{ paymentStatusMap[scope.row.paymentStatus] || "未知" }}
        </template>
      </el-table-column>
      <el-table-column label="收货信息" align="center" prop="shippingAddress" />
      <!-- <el-table-column label="创建时间" align="center" prop="createdAt" width="180">
        <template #default="scope">
          <span>{{ parseTime(scope.row.createdAt, "{y}-{m}-{d}") }}</span>
        </template>
      </el-table-column>
      <el-table-column label="更新时间" align="center" prop="updatedAt" width="180">
        <template #default="scope">
          <span>{{ parseTime(scope.row.updatedAt, "{y}-{m}-{d}") }}</span>
        </template>
      </el-table-column> -->
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button
            link
            type="primary"
            icon="Edit"
            @click="handleUpdate(scope.row)"
            v-hasPermi="['order:order:edit']"
            >修改</el-button
          >
          <el-button
            link
            type="primary"
            icon="Delete"
            @click="handleDelete(scope.row)"
            v-hasPermi="['order:order:remove']"
            >删除</el-button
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

    <!-- 添加或修改订单对话框 -->
    <el-dialog :title="title" v-model="open" width="500px" append-to-body>
      <el-form ref="orderRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="订单号" prop="orderNo">
          <el-input v-model="form.orderNo" placeholder="请输入订单号" />
        </el-form-item>
        <el-form-item label="买家id" prop="buyerId">
          <el-input v-model="form.buyerId" placeholder="请输入买家id" />
        </el-form-item>
        <el-form-item label="总价" prop="totalPrice">
          <el-input v-model="form.totalPrice" placeholder="请输入总价" />
        </el-form-item>
        <!-- <el-form-item label="订单超时时间" prop="timeoutAt">
          <el-date-picker
            clearable
            v-model="form.timeoutAt"
            type="date"
            value-format="YYYY-MM-DD"
            placeholder="请选择订单超时时间"
          >
          </el-date-picker>
        </el-form-item> -->
        <el-form-item label="收货信息" prop="shippingAddress">
          <el-input v-model="form.shippingAddress" type="textarea" placeholder="请输入内容" />
        </el-form-item>
        <el-divider content-position="center">订单详情信息</el-divider>
        <el-row :gutter="10" class="mb8">
          <el-col :span="1.5">
            <el-button type="primary" icon="Plus" @click="handleAddOrderDetail">添加</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" icon="Delete" @click="handleDeleteOrderDetail">删除</el-button>
          </el-col>
        </el-row>
        <el-table
          :data="orderDetailList"
          :row-class-name="rowOrderDetailIndex"
          @selection-change="handleOrderDetailSelectionChange"
          ref="orderDetail"
        >
          <el-table-column type="selection" width="50" align="center" />
          <el-table-column label="序号" align="center" prop="index" width="50" />
          <el-table-column label="规格id,用于释放库存" prop="skuId" width="150">
            <template #default="scope">
              <el-input v-model="scope.row.skuId" placeholder="请输入规格id,用于释放库存" />
            </template>
          </el-table-column>
          <el-table-column label="卖家ID" prop="sallerId" width="150">
            <template #default="scope">
              <el-input v-model="scope.row.sallerId" placeholder="请输入卖家ID" />
            </template>
          </el-table-column>
          <el-table-column label="商品标题快照" prop="productTitle" width="150">
            <template #default="scope">
              <el-input v-model="scope.row.productTitle" placeholder="请输入商品标题快照" />
            </template>
          </el-table-column>
          <el-table-column label="规格描述快照" prop="skuSpecification" width="150">
            <template #default="scope">
              <el-input v-model="scope.row.skuSpecification" placeholder="请输入规格描述快照" />
            </template>
          </el-table-column>
          <el-table-column label="单价" prop="price" width="150">
            <template #default="scope">
              <el-input v-model="scope.row.price" placeholder="请输入单价" />
            </template>
          </el-table-column>
          <el-table-column label="购买数量" prop="quantity" width="150">
            <template #default="scope">
              <el-input v-model="scope.row.quantity" placeholder="请输入购买数量" />
            </template>
          </el-table-column>
          <el-table-column
            label="物流状态：0未发货，1已发货，2已签收"
            prop="shippedStatus"
            width="150"
          >
            <template #default="scope">
              <el-select
                v-model="scope.row.shippedStatus"
                placeholder="请选择物流状态：0未发货，1已发货，2已签收"
              >
                <el-option label="未发货" :value="0" />
                <el-option label="已发货" :value="1" />
                <el-option label="已签收" :value="2" />
              </el-select>
            </template>
          </el-table-column>
          <el-table-column label="创建时间" prop="createdAt" width="240">
            <template #default="scope">
              <el-date-picker
                clearable
                v-model="scope.row.createdAt"
                type="date"
                value-format="YYYY-MM-DD"
                placeholder="请选择创建时间"
              >
              </el-date-picker>
            </template>
          </el-table-column>
          <el-table-column label="更新时间" prop="updatedAt" width="240">
            <template #default="scope">
              <el-date-picker
                clearable
                v-model="scope.row.updatedAt"
                type="date"
                value-format="YYYY-MM-DD"
                placeholder="请选择更新时间"
              >
              </el-date-picker>
            </template>
          </el-table-column>
        </el-table>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="refresh" @click="cancel">取 消</el-button>
          <el-button type="primary" @click="submitForm">确 定</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Order">
import { ref, reactive, toRefs } from "vue";
import { listOrder, getOrder, delOrder, addOrder, updateOrder } from "@/api/order/order";
import { parseTime } from "@/utils/ruoyi";
import { ElMessageBox, ElMessage } from "element-plus";

// 状态映射
const orderStatusMap = {
  1: "待发货",
  2: "已发货",
  3: "已完成",
  4: "已取消",
};

const paymentStatusMap = {
  0: "未支付",
  1: "已支付",
};

// refs
const orderList = ref([]);
const orderDetailList = ref([]);
const open = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref([]);
const checkedOrderDetail = ref([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);
const title = ref("");

// 表单 refs
const queryRef = ref();
const orderRef = ref();

const data = reactive({
  form: {},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    orderNo: null,
    buyerId: null,
    totalPrice: null,
    orderStatus: null,
    timeoutAt: null,
    paymentStatus: null,
    shippingAddress: null,
    createdAt: null,
    updatedAt: null,
  },
  rules: {
    buyerId: [{ required: true, message: "买家id不能为空", trigger: "blur" }],
    totalPrice: [{ required: true, message: "总价不能为空", trigger: "blur" }],
    shippingAddress: [{ required: true, message: "收货地址不能为空", trigger: "blur" }],
  },
});

const { queryParams, form, rules } = toRefs(data);

/** 查询订单列表 */
function getList() {
  loading.value = true;
  listOrder(queryParams.value).then((response) => {
    orderList.value = response.rows;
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
    orderNo: null,
    buyerId: null,
    totalPrice: null,
    orderStatus: null,
    timeoutAt: null,
    paymentStatus: null,
    shippingAddress: null,
    createdAt: null,
    updatedAt: null,
  };
  orderDetailList.value = [];
  orderRef.value?.resetFields();
}

/** 搜索按钮操作 */
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

/** 重置按钮操作 */
function resetQuery() {
  queryRef.value?.resetFields();
  handleQuery();
}

// 多选框选中数据
function handleSelectionChange(selection) {
  ids.value = selection.map((item) => item.id);
  single.value = selection.length !== 1;
  multiple.value = !selection.length;
}

/** 新增按钮操作 */
function handleAdd() {
  reset();
  open.value = true;
  title.value = "添加订单";
}

/** 修改按钮操作 */
function handleUpdate(row) {
  reset();
  const _id = row?.id || ids.value[0];
  if (!_id) {
    ElMessage.warning("请先选择一条记录");
    return;
  }
  getOrder(_id).then((response) => {
    form.value = response.data;
    orderDetailList.value = response.data.orderDetailList || [];
    open.value = true;
    title.value = "修改订单";
  });
}

/** 提交按钮 */
function submitForm() {
  orderRef.value?.validate((valid) => {
    if (valid) {
      form.value.orderDetailList = orderDetailList.value;
      if (form.value.id != null) {
        updateOrder(form.value).then(() => {
          ElMessage.success("修改成功");
          open.value = false;
          getList();
        });
      } else {
        addOrder(form.value).then(() => {
          ElMessage.success("新增成功");
          open.value = false;
          getList();
        });
      }
    }
  });
}

/** 删除按钮操作 */
function handleDelete(row) {
  const _ids = row?.id ? row.id : ids.value;
  if (!_ids || (_ids.length === 0 && !row)) {
    ElMessage.warning("请先选择要删除的数据");
    return;
  }
  ElMessageBox.confirm(`是否确认删除订单编号为"${_ids}"的数据项？`, "警告", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  })
    .then(() => delOrder(_ids))
    .then(() => {
      getList();
      ElMessage.success("删除成功");
    })
    .catch(() => {});
}

/** 订单详情序号 */
function rowOrderDetailIndex({ row, rowIndex }) {
  row.index = rowIndex + 1;
}

/** 订单详情添加按钮操作 */
function handleAddOrderDetail() {
  orderDetailList.value.push({
    skuId: "",
    sallerId: "",
    productTitle: "",
    skuSpecification: "",
    price: "",
    quantity: "",
    shippedStatus: "",
    createdAt: "",
    updatedAt: "",
  });
}

/** 订单详情删除按钮操作 */
function handleDeleteOrderDetail() {
  if (checkedOrderDetail.value.length === 0) {
    ElMessage.error("请先选择要删除的订单详情数据");
    return;
  }
  orderDetailList.value = orderDetailList.value.filter(
    (item) => !checkedOrderDetail.value.includes(item.index),
  );
}

/** 复选框选中数据 */
function handleOrderDetailSelectionChange(selection) {
  checkedOrderDetail.value = selection.map((item) => item.index);
}

/** 导出按钮操作 */
function handleExport() {
  // 若需保留导出，建议封装 download 方法；此处暂按原逻辑保留 proxy 调用
  // 但为保持风格一致，可后续统一 utils/download.js
  import("@/utils/ruoyi").then(({ download }) => {
    download("order/order/export", { ...queryParams.value }, `order_${new Date().getTime()}.xlsx`);
  });
}

getList();
</script>
