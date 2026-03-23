<template>
  <div class="p-6">
    <div class="mb-6 flex justify-between items-center">
      <h2 class="text-2xl font-bold text-gray-800">系统配置管理</h2>
      <div class="space-x-2">
        <el-button type="primary" @click="handleAdd">新增配置</el-button>
        <el-button type="warning" @click="handleRefreshCache">刷新缓存</el-button>
      </div>
    </div>

    <!-- 搜索栏 -->
    <el-card class="mb-6">
      <el-form :inline="true" :model="queryParams" class="demo-form-inline">
        <el-form-item label="配置名称">
          <el-input v-model="queryParams.configName" placeholder="请输入配置名称" clearable @keyup.enter="handleQuery" />
        </el-form-item>
        <el-form-item label="配置键名">
          <el-input v-model="queryParams.configKey" placeholder="请输入配置键名" clearable @keyup.enter="handleQuery" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleQuery">查询</el-button>
          <el-button @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 表格 -->
    <el-table :data="configList" v-loading="loading" border style="width: 100%">
      <el-table-column prop="id" label="ID" width="80" align="center" />
      <el-table-column prop="configName" label="配置名称" min-width="150" show-overflow-tooltip />
      <el-table-column prop="configKey" label="配置键名" min-width="180" show-overflow-tooltip />
      <el-table-column prop="configValue" label="配置值" min-width="200" show-overflow-tooltip />
      <el-table-column prop="configType" label="内置" width="100" align="center">
        <template #default="scope">
          <el-tag :type="scope.row.configType === 1 ? 'danger' : 'info'">
            {{ scope.row.configType === 1 ? '是' : '否' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="remark" label="备注" min-width="150" show-overflow-tooltip />
      <el-table-column prop="updatedAt" label="更新时间" width="180" align="center">
        <template #default="scope">
          {{ formatDate(scope.row.updatedAt) }}
        </template>
      </el-table-column>
      <el-table-column label="操作" width="150" align="center" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="handleUpdate(scope.row)">修改</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row)" v-if="scope.row.configType !== 1">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 弹窗 -->
    <el-dialog :title="title" v-model="open" width="500px" append-to-body>
      <el-form ref="configRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="配置名称" prop="configName">
          <el-input v-model="form.configName" placeholder="请输入配置名称" />
        </el-form-item>
        <el-form-item label="配置键名" prop="configKey">
          <el-input v-model="form.configKey" placeholder="请输入配置键名" :disabled="form.id !== undefined" />
        </el-form-item>
        <el-form-item label="配置值" prop="configValue">
          <el-input v-model="form.configValue" type="textarea" placeholder="请输入配置值" />
        </el-form-item>
        <el-form-item label="系统内置" prop="configType">
          <el-radio-group v-model="form.configType">
            <el-radio :label="1">是</el-radio>
            <el-radio :label="0">否</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" placeholder="请输入内容" />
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

<script setup>
import { ref, onMounted, reactive } from 'vue'
import { listConfig, getConfig, delConfig, saveConfig, refreshCache } from '@/api/sysConfig'
import { ElMessage, ElMessageBox } from 'element-plus'

const loading = ref(false)
const open = ref(false)
const title = ref("")
const configList = ref([])
const configRef = ref(null)

const queryParams = reactive({
  configName: undefined,
  configKey: undefined
})

const form = ref({
  id: undefined,
  configName: undefined,
  configKey: undefined,
  configValue: undefined,
  configType: 0,
  remark: undefined
})

const rules = {
  configName: [{ required: true, message: "配置名称不能为空", trigger: "blur" }],
  configKey: [{ required: true, message: "配置键名不能为空", trigger: "blur" }],
  configValue: [{ required: true, message: "配置值不能为空", trigger: "blur" }]
}

const handleQuery = async () => {
  loading.value = true
  try {
    const res = await listConfig(queryParams)
    if (res.code === 200) {
      configList.value = res.data
    }
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

const resetQuery = () => {
  queryParams.configName = undefined
  queryParams.configKey = undefined
  handleQuery()
}

const handleAdd = () => {
  reset()
  open.value = true
  title.value = "添加配置"
}

const handleUpdate = async (row) => {
  reset()
  const res = await getConfig(row.id)
  if (res.code === 200) {
    form.value = res.data
    open.value = true
    title.value = "修改配置"
  }
}

const handleDelete = (row) => {
  ElMessageBox.confirm(`是否确认删除配置名称为"${row.configName}"的数据项？`, "提示", {
    type: "warning"
  }).then(async () => {
    const res = await delConfig(row.id)
    if (res.code === 200) {
      ElMessage.success("删除成功")
      handleQuery()
    }
  })
}

const handleRefreshCache = async () => {
  const res = await refreshCache()
  if (res.code === 200) {
    ElMessage.success("刷新成功")
  }
}

const submitForm = () => {
  configRef.value.validate(async (valid) => {
    if (valid) {
      const res = await saveConfig(form.value)
      if (res.code === 200) {
        ElMessage.success("保存成功")
        open.value = false
        handleQuery()
      }
    }
  })
}

const cancel = () => {
  open.value = false
  reset()
}

const reset = () => {
  form.value = {
    id: undefined,
    configName: undefined,
    configKey: undefined,
    configValue: undefined,
    configType: 0,
    remark: undefined
  }
}

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleString()
}

onMounted(() => {
  handleQuery()
})
</script>