<template>
  <div class="p-6">
    <div class="mb-6 flex items-center justify-between">
      <h2 class="text-2xl font-bold text-gray-800">分类管理</h2>
      <div class="space-x-2">
        <el-button type="primary" @click="openAddDialog(0)">新增分类</el-button>
        <el-button @click="loadCategoryTree">刷新</el-button>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <el-card class="lg:col-span-2" v-loading="loadingTree">
        <template #header>
          <div class="flex items-center justify-between">
            <span class="font-medium text-gray-700">分类树</span>
            <div class="space-x-2">
              <el-button size="small" @click="expandAll">展开全部</el-button>
              <el-button size="small" @click="collapseAll">收起全部</el-button>
            </div>
          </div>
        </template>

        <el-tree
          ref="treeRef"
          :data="categoryTree"
          node-key="id"
          :props="treeProps"
          default-expand-all
          highlight-current
        >
          <template #default="{ data }">
            <div class="flex items-start justify-between w-full pr-2 gap-3">
              <div class="min-w-0 flex-1">
                <div class="truncate leading-5">{{ data.name }}</div>
                <div v-if="data.description" class="text-xs text-gray-500 truncate leading-4 mt-0.5">
                  {{ data.description }}
                </div>
              </div>
              <div class="flex items-center space-x-2 flex-shrink-0 pt-0.5">
                <el-button link type="primary" @click.stop="openAddDialog(data.id)">新增</el-button>
                <el-button link type="warning" @click.stop="openEditDialog(data)">编辑</el-button>
                <el-button link type="danger" @click.stop="handleDelete(data)">删除</el-button>
              </div>
            </div>
          </template>
        </el-tree>
      </el-card>

      <el-card>
        <template #header>
          <span class="font-medium text-gray-700">通过表单添加</span>
        </template>

        <el-form ref="quickFormRef" :model="quickForm" :rules="rules" label-width="90px">
          <el-form-item label="分类名称" prop="name">
            <el-input v-model="quickForm.name" placeholder="请输入分类名称" />
          </el-form-item>
          <el-form-item label="分类描述" prop="description">
            <el-input v-model="quickForm.description" type="textarea" :rows="3" placeholder="可选" />
          </el-form-item>
          <el-form-item label="父级分类" prop="parentId">
            <el-select v-model="quickForm.parentId" filterable class="w-full" placeholder="请选择父级分类">
              <el-option :value="0" label="无父级（根分类）" />
              <el-option
                v-for="option in parentOptions"
                :key="option.value"
                :value="option.value"
                :label="option.label"
              />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="submitQuickForm">提交</el-button>
            <el-button @click="resetQuickForm">重置</el-button>
          </el-form-item>
        </el-form>
      </el-card>
    </div>

    <el-dialog :title="dialogTitle" v-model="dialogOpen" width="520px" append-to-body>
      <el-form ref="dialogFormRef" :model="dialogForm" :rules="rules" label-width="90px">
        <el-form-item label="分类名称" prop="name">
          <el-input v-model="dialogForm.name" placeholder="请输入分类名称" />
        </el-form-item>
        <el-form-item label="分类描述" prop="description">
          <el-input v-model="dialogForm.description" type="textarea" :rows="3" placeholder="可选" />
        </el-form-item>
        <el-form-item label="父级分类" prop="parentId">
          <el-select v-model="dialogForm.parentId" filterable class="w-full" placeholder="请选择父级分类">
            <el-option :value="0" label="无父级（根分类）" />
            <el-option
              v-for="option in parentOptions"
              :key="option.value"
              :value="option.value"
              :label="option.label"
            />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitDialogForm">确 定</el-button>
          <el-button @click="dialogOpen = false">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { createCategory, deleteCategory, getCategoryTree, updateCategory } from "@/api/category";

const loadingTree = ref(false);
const categoryTree = ref([]);
const treeRef = ref(null);

const treeProps = {
  children: "children",
  label: "name",
};

const dialogOpen = ref(false);
const dialogTitle = ref("");
const dialogFormRef = ref(null);
const quickFormRef = ref(null);

const dialogForm = ref({
  id: undefined,
  name: "",
  description: "",
  parentId: 0,
});

const quickForm = ref({
  name: "",
  description: "",
  parentId: 0,
});

const rules = {
  name: [{ required: true, message: "分类名称不能为空", trigger: "blur" }],
  parentId: [{ required: true, message: "父级分类不能为空", trigger: "change" }],
};

const flattenTree = (nodes, level = 0) => {
  const result = [];
  const prefix = "　".repeat(level);
  (nodes || []).forEach((node) => {
    result.push({ value: node.id, label: `${prefix}${node.name}` });
    if (node.children && node.children.length > 0) {
      result.push(...flattenTree(node.children, level + 1));
    }
  });
  return result;
};

const parentOptions = computed(() => flattenTree(categoryTree.value));

const loadCategoryTree = async () => {
  loadingTree.value = true;
  try {
    const res = await getCategoryTree();
    if (res?.code === 200) {
      categoryTree.value = res.data || [];
    } else {
      ElMessage.error(res?.msg || "加载分类树失败");
    }
  } catch (e) {
    ElMessage.error("加载分类树失败");
    console.error(e);
  } finally {
    loadingTree.value = false;
  }
};

const openAddDialog = (parentId) => {
  dialogTitle.value = "新增分类";
  dialogForm.value = {
    id: undefined,
    name: "",
    description: "",
    parentId: parentId ?? 0,
  };
  dialogOpen.value = true;
};

const openEditDialog = (node) => {
  dialogTitle.value = "编辑分类";
  dialogForm.value = {
    id: node.id,
    name: node.name || "",
    description: node.description || "",
    parentId: node.parentId ?? 0,
  };
  dialogOpen.value = true;
};

const submitDialogForm = async () => {
  if (!dialogFormRef.value) return;
  await dialogFormRef.value.validate(async (valid) => {
    if (!valid) return;
    try {
      if (dialogForm.value.id) {
        const res = await updateCategory(dialogForm.value);
        if (res?.code === 200) {
          ElMessage.success("更新成功");
          dialogOpen.value = false;
          loadCategoryTree();
        } else {
          ElMessage.error(res?.msg || "更新失败");
        }
      } else {
        const res = await createCategory(dialogForm.value);
        if (res?.code === 200) {
          ElMessage.success("新增成功");
          dialogOpen.value = false;
          loadCategoryTree();
        } else {
          ElMessage.error(res?.msg || "新增失败");
        }
      }
    } catch (e) {
      ElMessage.error("提交失败");
      console.error(e);
    }
  });
};

const submitQuickForm = async () => {
  if (!quickFormRef.value) return;
  await quickFormRef.value.validate(async (valid) => {
    if (!valid) return;
    try {
      const res = await createCategory(quickForm.value);
      if (res?.code === 200) {
        ElMessage.success("新增成功");
        resetQuickForm();
        loadCategoryTree();
      } else {
        ElMessage.error(res?.msg || "新增失败");
      }
    } catch (e) {
      ElMessage.error("提交失败");
      console.error(e);
    }
  });
};

const resetQuickForm = () => {
  quickForm.value = { name: "", description: "", parentId: 0 };
};

const handleDelete = async (node) => {
  try {
    await ElMessageBox.confirm("确认删除该分类吗？若存在子分类将无法删除。", "提示", {
      type: "warning",
      confirmButtonText: "确认",
      cancelButtonText: "取消",
    });
  } catch {
    return;
  }

  try {
    const res = await deleteCategory(node.id);
    if (res?.code === 200) {
      ElMessage.success("删除成功");
      loadCategoryTree();
    } else {
      ElMessage.error(res?.msg || "删除失败");
    }
  } catch (e) {
    ElMessage.error("删除失败");
    console.error(e);
  }
};

const expandAll = () => {
  if (!treeRef.value) return;
  const nodes = treeRef.value.store?._getAllNodes?.() || [];
  nodes.forEach((n) => {
    n.expanded = true;
  });
};

const collapseAll = () => {
  if (!treeRef.value) return;
  const nodes = treeRef.value.store?._getAllNodes?.() || [];
  nodes.forEach((n) => {
    n.expanded = false;
  });
};

onMounted(() => {
  loadCategoryTree();
});
</script>

<style scoped>
:deep(.el-tree-node__content) {
  height: auto;
  align-items: flex-start;
  padding-top: 6px;
  padding-bottom: 6px;
}

:deep(.el-tree-node__expand-icon) {
  margin-top: 2px;
}
</style>
