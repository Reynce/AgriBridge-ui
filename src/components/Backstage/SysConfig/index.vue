<template>
  <div class="p-6">
    <div class="mb-6 flex justify-between items-center">
      <h2 class="text-2xl font-bold text-gray-800">系统配置管理</h2>
      <div class="space-x-2">
        <el-radio-group v-model="displayMode" size="small">
          <el-radio-button label="friendly">友好显示</el-radio-button>
          <el-radio-button label="developer">开发者显示</el-radio-button>
        </el-radio-group>
        <el-button v-if="displayMode === 'developer'" type="primary" @click="handleAdd">
          新增配置
        </el-button>
        <el-button type="warning" @click="handleRefreshCache">刷新缓存</el-button>
      </div>
    </div>

    <div v-if="displayMode === 'friendly'">
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <el-card v-for="group in friendlyGroups" :key="group.key" v-loading="loading" class="h-fit">
          <template #header>
            <div class="flex items-center justify-between">
              <div class="font-medium text-gray-700">{{ group.title }}</div>
              <el-button size="small" type="primary" @click="saveGroup(group)">保存</el-button>
            </div>
          </template>

          <el-form label-width="180px">
            <el-form-item v-for="item in group.items" :key="item.key" :label="item.label">
              <div class="w-full">
                <el-switch
                  v-if="item.type === 'boolean'"
                  v-model="friendlyValues[item.key]"
                  active-text="开启"
                  inactive-text="关闭"
                />

                <el-input-number
                  v-else-if="item.type === 'number'"
                  v-model="friendlyValues[item.key]"
                  class="w-full"
                  :min="item.min ?? 0"
                  :max="item.max ?? 999999"
                  :step="item.step ?? 1"
                  controls-position="right"
                />

                <el-input
                  v-else-if="item.type === 'textarea'"
                  v-model="friendlyValues[item.key]"
                  type="textarea"
                  :rows="3"
                  :placeholder="item.placeholder"
                />

                <el-input v-else v-model="friendlyValues[item.key]" :placeholder="item.placeholder" />

                <div v-if="item.help" class="mt-2 text-xs text-gray-500">{{ item.help }}</div>
                <div v-if="configByKey[item.key]?.remark && !item.help" class="mt-2 text-xs text-gray-500">
                  {{ configByKey[item.key].remark }}
                </div>
              </div>
            </el-form-item>
          </el-form>
        </el-card>

        <el-card class="h-fit">
          <template #header>
            <div class="flex items-center justify-between">
              <div class="font-medium text-gray-700">未收录配置</div>
              <el-button size="small" @click="displayMode = 'developer'">去开发者视图</el-button>
            </div>
          </template>
          <div class="text-sm text-gray-600">
            <div class="mb-2">以下键名未在友好视图中配置展示规则：</div>
            <el-tag v-for="key in unknownKeys" :key="key" class="mr-2 mb-2" type="info">
              {{ key }}
            </el-tag>
            <div v-if="unknownKeys.length === 0" class="text-gray-400">暂无</div>
          </div>
        </el-card>
      </div>
    </div>

    <div v-else>
      <el-card class="mb-6">
        <el-form :inline="true" :model="queryParams" class="demo-form-inline">
          <el-form-item label="配置名称">
            <el-input
              v-model="queryParams.configName"
              placeholder="请输入配置名称"
              clearable
              @keyup.enter="handleQuery"
            />
          </el-form-item>
          <el-form-item label="配置键名">
            <el-input
              v-model="queryParams.configKey"
              placeholder="请输入配置键名"
              clearable
              @keyup.enter="handleQuery"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleQuery">查询</el-button>
            <el-button @click="resetQuery">重置</el-button>
          </el-form-item>
        </el-form>
      </el-card>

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
            <el-button
              link
              type="danger"
              @click="handleDelete(scope.row)"
              v-if="scope.row.configType !== 1"
              >删除</el-button
            >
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
    </div>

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
import { ref, onMounted, reactive, computed } from 'vue'
import { listConfig, getConfig, delConfig, saveConfig, refreshCache } from '@/api/sysConfig'
import { ElMessage, ElMessageBox } from 'element-plus'

const loading = ref(false)
const open = ref(false)
const title = ref("")
const configList = ref([])
const configRef = ref(null)
const displayMode = ref("friendly")
const total = ref(0) // 新增 total

const queryParams = reactive({
  configName: undefined,
  configKey: undefined,
  pageNum: 1, // 新增 pageNum
  pageSize: 10 // 新增 pageSize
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

const friendlyGroups = [
  {
    key: "mail",
    title: "邮件发送限制",
    items: [
      {
        key: "mail.limit.ip.max",
        label: "单IP 10分钟限制次数",
        type: "number",
        min: 1,
        step: 1,
        help: "单个IP在10分钟内最多发送邮件次数"
      },
      {
        key: "mail.limit.email.max",
        label: "单邮箱 10分钟限制次数",
        type: "number",
        min: 1,
        step: 1,
        help: "单个邮箱在10分钟内最多发送邮件次数"
      },
      {
        key: "mail.limit.interval",
        label: "两次发送最小间隔（秒）",
        type: "number",
        min: 1,
        step: 1,
        help: "两次发送邮件的最小时间间隔（秒）"
      }
    ]
  },
  {
    key: "security",
    title: "登录安全",
    items: [
      {
        key: "sys.user.captchaEnabled",
        label: "登录图形验证码",
        type: "boolean",
        help: "开启后，账号密码登录将要求输入图片验证码"
      }
    ]
  },
  {
    key: "site",
    title: "平台展示",
    items: [
      {
        key: "site.contact",
        label: "平台联系方式",
        type: "textarea",
        placeholder: "例如：邮箱：xxx@qq.com；电话：400-xxx-xxxx",
        help: "在登录页底部展示"
      }
    ]
  }
]

const schemaKeys = computed(() => {
  const keys = []
  friendlyGroups.forEach((g) => g.items.forEach((i) => keys.push(i.key)))
  return keys
})

const configByKey = computed(() => {
  const map = {}
  ;(configList.value || []).forEach((c) => {
    if (c && c.configKey) map[c.configKey] = c
  })
  return map
})

const friendlyValues = reactive({})

const unknownKeys = computed(() => {
  const known = new Set(schemaKeys.value)
  return (configList.value || [])
    .map((c) => c?.configKey)
    .filter((k) => k && !known.has(k))
    .sort()
})

const parseBoolean = (v) => {
  if (v === true || v === "true" || v === 1 || v === "1") return true
  return false
}

const syncFriendlyValues = () => {
  friendlyGroups.forEach((g) => {
    g.items.forEach((item) => {
      const existing = configByKey.value[item.key]
      const raw = existing?.configValue
      if (item.type === "boolean") {
        friendlyValues[item.key] = parseBoolean(raw)
      } else if (item.type === "number") {
        const n = Number(raw)
        friendlyValues[item.key] = Number.isFinite(n) ? n : (item.min ?? 0)
      } else {
        friendlyValues[item.key] = raw ?? ""
      }
    })
  })
}

const handleQuery = async () => {
  loading.value = true
  try {
    const res = await listConfig(queryParams)
    if (res.code === 200) {
      configList.value = res.rows || res.data || []
      total.value = res.total || (Array.isArray(res.data) ? res.data.length : 0)
      syncFriendlyValues()
    }
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

const handleSizeChange = (val) => {
  queryParams.pageSize = val
  handleQuery()
}

const handleCurrentChange = (val) => {
  queryParams.pageNum = val
  handleQuery()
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
    handleQuery()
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

const serializeValue = (type, value) => {
  if (type === "boolean") return value ? "true" : "false"
  if (type === "number") return String(value ?? 0)
  return String(value ?? "")
}

const saveOne = async (item) => {
  const existing = configByKey.value[item.key]
  const payload = {
    id: existing?.id,
    configName: existing?.configName ?? item.label,
    configKey: item.key,
    configValue: serializeValue(item.type, friendlyValues[item.key]),
    configType: existing?.configType ?? 0,
    remark: existing?.remark ?? item.help
  }
  const res = await saveConfig(payload)
  if (res?.code !== 200) {
    throw new Error(res?.msg || "保存失败")
  }
}

const saveGroup = async (group) => {
  loading.value = true
  try {
    for (const item of group.items) {
      await saveOne(item)
    }
    ElMessage.success("保存成功")
    handleQuery()
  } catch (e) {
    ElMessage.error(e?.message || "保存失败")
  } finally {
    loading.value = false
  }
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

<style scoped>
:deep(.el-form-item__label) {
  white-space: nowrap;
  word-break: keep-all;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
