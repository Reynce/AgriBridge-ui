<template>
  <Header />
  <div class="bg-white rounded-lg p-6 shadow min-h-screen" style="padding-top: 80px">
    <div class="flex justify-between items-center mb-4">
      <div class="flex items-center">
        <i class="fas fa-arrow-left text-green-600 mr-4 cursor-pointer" @click="goBack"></i>
        <h1 class="text-xl font-bold text-green-600">我的收货地址</h1>
      </div>
      <el-button type="primary" @click="handleAddAddress">新增地址</el-button>
    </div>
    <el-table :data="addressList" border style="width: 100%">
      <el-table-column prop="recipientName" label="收件人" width="100" />
      <el-table-column prop="phone" label="联系电话" width="130" />
      <el-table-column label="地区" width="220">
        <template #default="scope">
          {{ scope.row.province }} {{ scope.row.city }} {{ scope.row.district }}
        </template>
      </el-table-column>
      <el-table-column prop="address" label="详细地址" />
      <el-table-column label="默认" width="80">
        <template #default="scope">
          <el-tag v-if="scope.row.isDefault === 1" type="success">默认</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="220">
        <template #default="scope">
          <el-button
            size="small"
            @click="setDefault(scope.row)"
            :disabled="scope.row.isDefault === 1"
            >设为默认</el-button
          >
          <el-button size="small" @click="editAddress(scope.row)">编辑</el-button>
          <el-button size="small" type="danger" @click="handleDeleteAddress(scope.row.id)"
            >删除</el-button
          >
        </template>
      </el-table-column>
    </el-table>

    <!-- 新增/编辑地址弹窗 -->
    <el-dialog
      v-model="showAddDialog"
      :title="editId ? '编辑地址' : '新增地址'"
      width="500px"
      @close="resetForm"
    >
      <el-form :model="form" label-width="80px">
        <el-form-item label="收件人">
          <el-input v-model="form.recipientName" />
        </el-form-item>
        <el-form-item label="联系电话">
          <el-input v-model="form.phone" maxlength="11" @input="handlePhoneInput" show-word-limit />
        </el-form-item>
        <el-form-item label="地区">
          <el-cascader
            v-model="selectedDistricts"
            :options="regionData"
            placeholder="请选择省/市/区"
            style="width: 100%"
            filterable
            clearable
            @change="handleDistrictChange"
          ></el-cascader>
        </el-form-item>
        <el-form-item label="详细地址">
          <el-input v-model="form.address" />
        </el-form-item>
        <el-form-item label="设为默认">
          <el-switch v-model="form.isDefault" :active-value="1" :inactive-value="0" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="handleCancel">取消</el-button>
        <el-button type="primary" @click="saveAddress">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import Header from "@/components/Common/Header.vue";
import BottomSideBar from "@/components/Common/BottomSideBar.vue";
import { ref, reactive, onMounted } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { regionData, codeToText } from "element-china-area-data";
import {
  getAddressList,
  addAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
} from "@/api/address";

const addressList = ref([]);
const showAddDialog = ref(false);
const editId = ref(null);

// 表单初始值
const initialForm = {
  recipientName: "",
  phone: "",
  province: "",
  city: "",
  district: "",
  address: "",
  isDefault: 0,
};

const form = reactive({ ...initialForm });

// 级联选择器数据
const selectedDistricts = ref([]); // 绑定级联选择器的值

// 处理地区选择变化
const handleDistrictChange = (value) => {
  if (value && value.length >= 1) {
    form.province = codeToText[value[0]];
  }
  if (value && value.length >= 2) {
    form.city = codeToText[value[1]];
  }
  if (value && value.length >= 3) {
    form.district = codeToText[value[2]];
  }
};

const fetchList = async () => {
  try {
    const result = await getAddressList();
    if (result.code === 200) {
      addressList.value = result.data || [];
    } else {
      ElMessage.error(result.msg || "获取地址列表失败");
      addressList.value = [];
    }
  } catch (error) {
    console.error("获取地址列表失败:", error);
    ElMessage.error("获取地址列表失败，请稍后重试");
    addressList.value = [];
  }
};

// 清空表单
const resetForm = () => {
  Object.assign(form, initialForm);
  selectedDistricts.value = [];
  editId.value = null;
};

// 处理新增地址
const handleAddAddress = () => {
  resetForm();
  // 确保新增地址时不会传递ID字段
  delete form.id;
  showAddDialog.value = true;
};

// 处理取消
const handleCancel = () => {
  showAddDialog.value = false;
  resetForm();
};

const setDefault = async (row) => {
  try {
    const result = await setDefaultAddress(row.id);

    if (result.code === 200) {
      // 更新本地数据
      addressList.value.forEach((addr) => (addr.isDefault = 0));
      row.isDefault = 1;
      ElMessage.success(result.msg || "设置默认地址成功");
      fetchList();
    } else {
      ElMessage.error(result.msg || "设置失败");
    }
  } catch (error) {
    console.error("设置默认地址失败:", error);
    ElMessage.error("设置失败，请稍后重试");
  }
};

const editAddress = (row) => {
  resetForm(); // 先清空表单
  Object.assign(form, row); // 再设置编辑数据
  editId.value = row.id;

  // 回显地址数据到级联选择器
  if (row.province || row.city || row.district) {
    // 查找对应的code值
    const provinceCode = Object.keys(codeToText).find((key) => codeToText[key] === row.province);
    const cityCode = Object.keys(codeToText).find((key) => codeToText[key] === row.city);
    const districtCode = Object.keys(codeToText).find((key) => codeToText[key] === row.district);

    if (provinceCode) {
      selectedDistricts.value = [provinceCode];
      if (cityCode) {
        selectedDistricts.value = [provinceCode, cityCode];
        if (districtCode) {
          selectedDistricts.value = [provinceCode, cityCode, districtCode];
        }
      }
    }
  }

  showAddDialog.value = true;
};

const saveAddress = async () => {
  try {
    // 检查必填字段
    if (!form.recipientName || !form.phone || !form.province || !form.district || !form.address) {
      ElMessage.warning("请填写完整的地址信息");
      return;
    }

    if (editId.value) {
      const result = await updateAddress(form);
      if (result.code === 200) {
        ElMessage.success(result.msg || "修改成功");
      } else {
        ElMessage.error(result.msg || "修改失败");
      }
    } else {
      const result = await addAddress(form);
      if (result.code === 200) {
        ElMessage.success(result.msg || "添加成功");
      } else {
        ElMessage.error(result.msg || "添加失败");
      }
    }

    showAddDialog.value = false;
    resetForm(); // 清空表单
    await fetchList();
  } catch (error) {
    console.error("保存地址失败:", error);
    ElMessage.error("操作失败，请稍后重试");
  }
};

const handleDeleteAddress = async (id) => {
  try {
    await ElMessageBox.confirm("确定要删除该地址吗？", "提示", {
      type: "warning",
      confirmButtonText: "确定",
      cancelButtonText: "取消",
    });

    // 调用删除接口
    const result = await deleteAddress(id);

    if (result.code === 200) {
      ElMessage.success(result.msg || "删除成功");
      // 重新获取地址列表
      await fetchList();
    } else {
      ElMessage.error(result.msg || "删除失败");
    }
  } catch (error) {
    if (error === "cancel") {
      // 用户取消删除，不做任何操作
      return;
    }
    console.error("删除地址失败:", error);
    ElMessage.error("删除失败，请稍后重试");
  }
};

// 返回上一页
const goBack = () => {
  window.history.back();
};

// 在onMounted中获取地址列表
onMounted(() => {
  fetchList();
});
</script>
