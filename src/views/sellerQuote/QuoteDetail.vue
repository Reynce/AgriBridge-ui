<template>
  <div class="quote-detail">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span>求购详情</span>
          <el-button @click="$router.back()" style="float: right">返回</el-button>
        </div>
      </template>

      <!-- 求购信息 -->
      <el-descriptions :column="1" border>
        <el-descriptions-item label="商品名称">{{ request.title }}</el-descriptions-item>
        <el-descriptions-item label="需求数量">{{ request.quantity }} 斤</el-descriptions-item>
        <el-descriptions-item label="最高总价预算"
          >¥{{ request.maxTotalPrice }}</el-descriptions-item
        >
        <el-descriptions-item label="收货地区">{{
          request.region || "未填写"
        }}</el-descriptions-item>
        <el-descriptions-item label="求购状态">
          <el-tag :type="getStatusType(request.status)">
            {{ getStatusText(request.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="报价截止时间">{{
          formatDate(request.expireTime)
        }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{
          formatDate(request.createdAt)
        }}</el-descriptions-item>
      </el-descriptions>

      <!-- 最低报价 -->
      <div v-if="lowestQuote" class="quote-section" style="margin-top: 20px">
        <h4>当前最低报价：¥{{ lowestQuote.quotedPrice }}/斤</h4>
        <p>发货说明：{{ lowestQuote.deliveryDesc || "无" }}</p>
      </div>

      <!-- 我的报价 -->
      <div
        v-if="myQuote"
        class="my-quote-section"
        style="margin-top: 20px; padding: 12px; background: #f0f9eb; border-radius: 4px"
      >
        <h4>我的报价</h4>
        <p>单价：¥{{ myQuote.quotedPrice }}/斤</p>
        <p>发货说明：{{ myQuote.deliveryDesc || "无" }}</p>
        <p>报价时间：{{ formatDate(myQuote.createdAt) }}</p>
        <!-- 仅进行中允许修改/删除 -->
        <div v-if="request.status === 1" style="margin-top: 10px">
          <el-button size="small" type="primary" @click="showEdit = true">修改报价</el-button>
          <el-button size="small" type="danger" @click="handleDeleteMyQuote">删除报价</el-button>
        </div>
        <div v-else style="margin-top: 10px; color: #999; font-size: 13px">
          ⚠️ 当前求购状态为 {{ getStatusText(request.status) }}，无法修改或删除报价
        </div>
      </div>

      <!-- 状态提示与提交报价表单 -->
      <div v-else style="margin-top: 20px">
        <!-- 已成交提示 -->
        <div v-if="request.status === 2" style="color: #67c23a; font-weight: bold">
          🎉 该求购已成交，不再接受新报价。
        </div>
        <!-- 已过期提示 -->
        <div v-else-if="request.status === 3 || isExpired" style="color: #e6a23c">
          ⏰ 报价已截止，无法提交新报价。
        </div>

        <!-- 提交报价表单（若未报价且进行中） -->
        <el-form
          v-else-if="request.status === 1"
          ref="quoteFormRef"
          :model="quoteForm"
          :rules="quoteRules"
          label-width="100px"
        >
          <el-form-item label="报价单价" prop="quotedPrice">
            <el-input-number
              v-model="quoteForm.quotedPrice"
              :min="0.01"
              :step="0.01"
              :precision="2"
              controls-position="right"
              style="width: 100%"
            />
            <span style="margin-left: 10px; color: #999">元/斤</span>
          </el-form-item>

          <el-form-item label="发货说明" prop="deliveryDesc">
            <el-input
              v-model="quoteForm.deliveryDesc"
              type="textarea"
              :rows="2"
              placeholder="例如：48小时内发货，支持冷链"
            />
          </el-form-item>

          <el-form-item label="产品图片" prop="productImage">
            <ImageUpload
              v-model="quoteForm.productImage"
              :limit="1"
              :fileSize="5"
              :fileType="['png', 'jpg', 'jpeg']"
              :isShowTip="true"
            />
          </el-form-item>

          <el-form-item>
            <el-button type="primary" @click="submitQuote" :loading="submitting"
              >提交报价</el-button
            >
          </el-form-item>
        </el-form>
      </div>
    </el-card>

    <!-- 修改报价对话框 -->
    <el-dialog v-model="showEdit" title="修改报价" width="500px" @close="resetEditForm">
      <el-form :model="editForm" :rules="quoteRules" ref="editFormRef" label-width="100px">
        <el-form-item label="报价单价" prop="quotedPrice">
          <el-input-number
            v-model="editForm.quotedPrice"
            :min="0.01"
            :step="0.01"
            :precision="2"
            controls-position="right"
            style="width: 100%"
          />
          <span style="margin-left: 10px; color: #999">元/斤</span>
        </el-form-item>
        <el-form-item label="发货说明" prop="deliveryDesc">
          <el-input v-model="editForm.deliveryDesc" type="textarea" :rows="2" />
        </el-form-item>
        <el-form-item label="产品图片" prop="productImage">
          <ImageUpload
            v-model="editForm.productImage"
            :limit="1"
            :fileSize="5"
            :fileType="['png', 'jpg', 'jpeg']"
            :isShowTip="true"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showEdit = false">取消</el-button>
        <el-button type="primary" @click="updateMyQuote" :loading="updating">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import ImageUpload from "@/components/ImageUpload/index.vue";
import { ref, reactive, onMounted, computed } from "vue";
import { useRoute } from "vue-router";
import { ElMessage, ElMessageBox } from "element-plus";
import dayjs from "dayjs";
import { getLowestQuote, createQuote, updateQuote, deleteQuote, getMyQuotes } from "@/api/groupPurchaseQuote";
import { getRequestDetail } from "@/api/groupPurchaseRequest";

const route = useRoute();
const requestId = Number(route.params.id);

const request = ref({});
const lowestQuote = ref(null);
const myQuote = ref(null);
const submitting = ref(false);
const updating = ref(false);
const showEdit = ref(false);

const quoteFormRef = ref(null);
const editFormRef = ref(null);

const quoteForm = reactive({
  quotedPrice: null,
  deliveryDesc: "",
  productImage: "",
});

const editForm = reactive({
  id: null,
  quotedPrice: null,
  deliveryDesc: "",
  productImage: "",
});

const quoteRules = {
  quotedPrice: [{ required: true, message: "请输入报价单价", trigger: "blur" }],
  productImage: [
    {
      required: true,
      message: "请上传产品图片",
      trigger: "change",
    },
  ],
};

const isExpired = computed(() => {
  if (request.value.status === 3) return true;
  if (!request.value.expireTime) return false;
  return dayjs().isAfter(dayjs(request.value.expireTime));
});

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

// 获取求购详情
const fetchRequest = async () => {
  const res = await getRequestDetail(requestId);
  request.value = res.data;
};

// 获取最低报价
const fetchLowestQuote = async () => {
  try {
    const res = await getLowestQuote(requestId);
    lowestQuote.value = res.data;
  } catch (error) {
    lowestQuote.value = null;
  }
};

// 获取我的报价
const fetchMyQuote = async () => {
  try {
    const res = await getMyQuotes();
    const quotes = res.data || [];
    const my = quotes.find((q) => q.requestId === requestId);
    myQuote.value = my || null;
    if (my) {
      Object.assign(editForm, {
        id: my.id,
        quotedPrice: my.quotedPrice,
        deliveryDesc: my.deliveryDesc,
        productImage: my.productImage || "",
      });
    }
  } catch (error) {
    myQuote.value = null;
  }
};

// 提交报价
const submitQuote = async () => {
  const valid = await quoteFormRef.value.validate().catch(() => false);
  if (!valid) return;

  submitting.value = true;
  try {
    await createQuote({
      requestId,
      quotedPrice: quoteForm.quotedPrice,
      deliveryDesc: quoteForm.deliveryDesc,
      productImage: quoteForm.productImage,
    });
    ElMessage.success("报价成功！");
    // 重置表单
    Object.assign(quoteForm, {
      quotedPrice: null,
      deliveryDesc: "",
      productImage: "",
    });
    // 刷新数据
    fetchMyQuote();
    fetchLowestQuote();
  } catch (error) {
    console.error("报价失败:", error);
    ElMessage.error("报价失败");
  } finally {
    submitting.value = false;
  }
};

// 更新报价
const updateMyQuote = async () => {
  const valid = await editFormRef.value.validate().catch(() => false);
  if (!valid) return;

  updating.value = true;
  try {
    await updateQuote({
      id: editForm.id,
      quotedPrice: editForm.quotedPrice,
      deliveryDesc: editForm.deliveryDesc,
      productImage: editForm.productImage,
    });
    ElMessage.success("更新成功！");
    showEdit.value = false;
    // 刷新数据
    fetchMyQuote();
    fetchLowestQuote();
  } catch (error) {
    console.error("更新失败:", error);
    ElMessage.error("更新失败");
  } finally {
    updating.value = false;
  }
};

// 删除报价
const handleDeleteMyQuote = () => {
  ElMessageBox.confirm("确定删除您的报价？", "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  }).then(async () => {
    try {
      await deleteQuote(myQuote.value.id);
      ElMessage.success("删除成功");
      myQuote.value = null;
      fetchLowestQuote(); // 刷新最低报价
    } catch (error) {
      ElMessage.error("删除失败");
    }
  });
};

const resetEditForm = () => {
  if (myQuote.value) {
    Object.assign(editForm, {
      id: myQuote.value.id,
      quotedPrice: myQuote.value.quotedPrice,
      deliveryDesc: myQuote.value.deliveryDesc,
      productImage: myQuote.value.productImage || "",
    });
  }
};

onMounted(() => {
  fetchRequest();
  fetchLowestQuote();
  fetchMyQuote();
});
</script>

<style scoped>
.card-header {
  font-size: 18px;
  font-weight: bold;
}
.quote-section,
.my-quote-section {
  padding: 12px;
  border-radius: 4px;
}
</style>
