<template>
  <div class="app-container">
    <el-form
      :model="queryParams"
      ref="queryRef"
      :inline="true"
      v-show="showSearch"
      label-width="68px"
    >
      <el-form-item label="文章标题" prop="title">
        <el-input
          v-model="queryParams.title"
          placeholder="请输入文章标题"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="作者姓名" prop="authorName">
        <el-input
          v-model="queryParams.authorName"
          placeholder="请输入作者姓名"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="分类" prop="category">
        <el-input
          v-model="queryParams.category"
          placeholder="请输入分类"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <!-- <el-form-item label="发布时间" style="width: 308px">
        <el-date-picker
          v-model="daterangePublishedAt"
          value-format="YYYY-MM-DD"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
        ></el-date-picker>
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
          v-hasPermi="['article:article:add']"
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
          v-hasPermi="['article:article:edit']"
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
          v-hasPermi="['article:article:remove']"
          >删除</el-button
        >
      </el-col>
      <!-- <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="Download"
          @click="handleExport"
          v-hasPermi="['article:article:export']"
          >导出</el-button
        >
      </el-col> -->
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="articleList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <!-- <el-table-column label="文章ID，主键" align="center" prop="id" /> -->
      <el-table-column label="文章标题" align="center" prop="title" />
      <el-table-column label="摘要/简介" align="center" width="200">
        <template #default="scope">
          <el-tooltip
            v-if="scope.row.summary && scope.row.summary.length > 30"
            :content="scope.row.summary"
            placement="top"
            effect="light"
            :show-after="500"
          >
            <span class="text-ellipsis">{{ scope.row.summary }}</span>
          </el-tooltip>
          <span v-else>{{ scope.row.summary || "—" }}</span>
        </template>
      </el-table-column>
      <!-- <el-table-column label="文章内容" align="center" prop="content" /> -->
      <el-table-column label="作者姓名" align="center" prop="authorName" />
      <el-table-column label="分类" align="center" prop="category" />
      <!-- <el-table-column label="状态" align="center" prop="articleStatus" /> -->
      <!-- <el-table-column label="发布时间" align="center" prop="publishedAt" width="180">
        <template #default="scope">
          <span>{{ parseTime(scope.row.publishedAt, "{y}-{m}-{d}") }}</span>
        </template>
      </el-table-column> -->
      <el-table-column label="创建时间" align="center" prop="createdAt" width="180">
        <template #default="scope">
          <span>{{ parseTime(scope.row.createdAt, "{y}-{m}-{d}") }}</span>
        </template>
      </el-table-column>
      <el-table-column label="更新时间" align="center" prop="updatedAt" width="180">
        <template #default="scope">
          <span>{{ parseTime(scope.row.updatedAt, "{y}-{m}-{d}") }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button link type="primary" icon="View" @click="handleView(scope.row)">查看</el-button>

          <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)"
            >修改</el-button
          >
          <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)"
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

    <!-- 添加或修改知识库文章对话框 -->
    <el-dialog :title="title" v-model="open" width="500px" append-to-body>
      <el-form ref="articleRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="文章标题" prop="title">
          <el-input v-model="form.title" placeholder="请输入文章标题" />
        </el-form-item>
        <el-form-item label="摘要/简介" prop="summary">
          <el-input v-model="form.summary" placeholder="请输入摘要/简介" />
        </el-form-item>

        <el-form-item label="作者姓名" prop="authorName">
          <el-input v-model="form.authorName" placeholder="请输入作者姓名" />
        </el-form-item>
        <el-form-item label="分类" prop="category">
          <el-input v-model="form.category" placeholder="请输入分类" />
        </el-form-item>
      </el-form>
      <el-form-item label="文章内容">
        <WangEditor v-model="form.content" :min-height="192" />
      </el-form-item>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>

    <el-dialog :title="viewTitle" v-model="viewOpen" width="600px" append-to-body>
      <div class="view-content">
        <h3>{{ viewData.title }}</h3>
        <p><strong>作者：</strong>{{ viewData.authorName }}</p>
        <p><strong>分类：</strong>{{ viewData.category }}</p>
        <p><strong>摘要：</strong>{{ viewData.summary }}</p>
        <div class="content-divider"></div>
        <WangEditor v-model="viewData.content" :read-only="true" :min-height="300" />
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="viewOpen = false">关 闭</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Article">
import { ref, reactive, toRefs, onBeforeUnmount } from "vue";
import {
  listArticle,
  getArticle,
  delArticle,
  addArticle,
  updateArticle,
} from "@/api/article/article";
import { parseTime } from "@/utils/ruoyi";
import WangEditor from "@/components/WangEditor/index.vue";
import { ElMessageBox, ElMessage } from "element-plus";

// refs
const articleList = ref([]);
const open = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);
const title = ref("");
const daterangePublishedAt = ref([]);

// 查看相关 refs
const viewOpen = ref(false);
const viewTitle = ref("查看文章");
const viewData = ref({
  title: "",
  authorName: "",
  category: "",
  summary: "",
  content: "",
});

// 表单 refs
const queryRef = ref();
const articleRef = ref();

const data = reactive({
  form: {},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    title: null,
    authorName: null,
    category: null,
    articleStatus: null,
    publishedAt: null,
  },
  rules: {
    title: [{ required: true, message: "文章标题不能为空", trigger: "blur" }],
    content: [{ required: true, message: "文章内容不能为空", trigger: "blur" }],
    authorName: [{ required: true, message: "作者姓名不能为空", trigger: "blur" }],
    category: [{ required: true, message: "分类不能为空", trigger: "blur" }],
  },
});

const { queryParams, form, rules } = toRefs(data);

/** 查看按钮操作 */
function handleView(row) {
  // 获取完整文章数据（确保 content 存在）
  getArticle(row.id).then((response) => {
    viewData.value = response.data;
    viewOpen.value = true;
  });
}

// 监听全屏状态变化
const isFullscreen = ref(false);

// 监听全局 fullscreen-change 事件
window.addEventListener("fullscreen-change", (e) => {
  isFullscreen.value = e.detail;
});

// 清理事件监听
onBeforeUnmount(() => {
  window.removeEventListener("fullscreen-change", () => {});
});

/** 查询知识库文章列表 */
function getList() {
  loading.value = true;
  queryParams.value.params = {};
  if (daterangePublishedAt.value && daterangePublishedAt.value.length === 2) {
    queryParams.value.params["beginPublishedAt"] = daterangePublishedAt.value[0];
    queryParams.value.params["endPublishedAt"] = daterangePublishedAt.value[1];
  }
  listArticle(queryParams.value).then((response) => {
    articleList.value = response.rows;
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
    title: null,
    summary: null,
    content: "",
    authorName: null,
    category: null,
    articleStatus: null,
    publishedAt: null,
    createdAt: null,
    updatedAt: null,
  };
  articleRef.value?.resetFields();
}

/** 搜索按钮操作 */
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

/** 重置按钮操作 */
function resetQuery() {
  daterangePublishedAt.value = [];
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
  title.value = "添加知识库文章";
}

/** 修改按钮操作 */
function handleUpdate(row) {
  reset();
  const _id = row.id || ids.value[0];
  getArticle(_id).then((response) => {
    form.value = response.data;
    open.value = true;
    title.value = "修改知识库文章";
  });
}

/** 提交按钮 */
function submitForm() {
  articleRef.value?.validate((valid) => {
    if (valid) {
      if (form.value.id != null) {
        updateArticle(form.value).then(() => {
          ElMessage.success("修改成功");
          open.value = false;
          getList();
        });
      } else {
        addArticle(form.value).then(() => {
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
  ElMessageBox.confirm(`是否确认删除知识库文章编号为"${_ids}"的数据项？`, "警告", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  })
    .then(() => {
      return delArticle(_ids);
    })
    .then(() => {
      getList();
      ElMessage.success("删除成功");
    })
    .catch(() => {
      // 取消时不提示
    });
}

getList();
</script>

<style scoped>
.view-content {
  padding: 16px;
  line-height: 1.6;
}

.view-content h3 {
  margin-bottom: 12px;
  color: #303133;
}

.view-content p {
  margin: 8px 0;
  color: #606266;
}

.content-divider {
  height: 1px;
  background-color: #ebeef5;
  margin: 16px 0;
}

.text-ellipsis {
  display: inline-block;
  max-width: 180px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  vertical-align: middle;
}
</style>
