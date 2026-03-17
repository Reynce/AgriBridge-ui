<template>
  <div class="create-purchase">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">发布求购请求</div>
      </template>

      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="120px"
        @submit.prevent="handleSubmit"
      >
        <el-form-item label="商品名称" prop="title">
          <el-input v-model="formData.title" placeholder="请输入商品名称" />
        </el-form-item>

        <el-form-item label="需求数量(斤)" prop="quantity">
          <el-input-number
            v-model="formData.quantity"
            :min="1"
            :step="1"
            controls-position="right"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="总价预算(元)" prop="maxTotalPrice">
          <el-input-number
            v-model="formData.maxTotalPrice"
            :min="0.01"
            :step="0.01"
            :precision="2"
            controls-position="right"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="收货地区" prop="region">
          <el-input v-model="formData.region" placeholder="例如：浙江省杭州市" />
        </el-form-item>

        <el-form-item label="报价截止时间" prop="expireTime">
          <el-date-picker
            v-model="formData.expireTime"
            type="datetime"
            placeholder="选择截止时间"
            format="YYYY-MM-DD HH:mm:ss"
            value-format="YYYY-MM-DD HH:mm:ss"
            :picker-options="{ disabledDate }"
            @change="handleExpireTimeChange"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" native-type="submit" :loading="loading">提交求购</el-button>
          <el-button @click="$router.back()">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive } from "vue";
import { useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import dayjs from "dayjs";
import { createRequest } from "@/api/groupPurchaseRequest";

const router = useRouter();
const formRef = ref();
const loading = ref(false);

const formData = reactive({
  title: "",
  quantity: null,
  maxTotalPrice: null,
  region: "",
  expireTime: null,
});

const rules = {
  title: [{ required: true, message: "请输入商品名称", trigger: "blur" }],
  quantity: [{ required: true, message: "请输入需求数量", trigger: "blur" }],
  maxTotalPrice: [{ required: true, message: "请输入最高预算", trigger: "blur" }],
  expireTime: [{ required: true, message: "请选择截止时间", trigger: "change" }],
};

// 禁止选择过去时间
const disabledDate = (time) => {
  return dayjs(time).isBefore(dayjs());
};
const handleExpireTimeChange = (val) => {
  if (val && dayjs(val).isBefore(dayjs())) {
    ElMessage.warning("截止时间不能早于当前时间");
    formData.expireTime = null; // 或者设置为当前时间之后，如 dayjs().add(1, 'hour').format('YYYY-MM-DD HH:mm:ss')
  }
};

const handleSubmit = async () => {
  if (!formRef.value) return;

  try {
    // 表单验证
    await formRef.value.validate();

    loading.value = true;
    await createRequest(formData);
    ElMessage.success("求购发布成功！");
    router.push("/request/center/my"); // 发布成功后跳转到我的求购列表
  } catch (error) {
    // 处理两种错误：
    // 1. 表单验证错误（error 是验证错误对象）
    // 2. API 请求错误（error 是网络错误）
    if (error && typeof error === "object" && !error.response) {
      // 表单验证错误
      console.log("表单验证失败:", error);
      ElMessage.warning("请检查表单填写是否正确");
    } else {
      // API 请求错误
      ElMessage.error("发布失败，请重试");
    }
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.card-header {
  font-size: 18px;
  font-weight: bold;
}
</style>
