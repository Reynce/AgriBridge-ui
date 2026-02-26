<template>
  <div class="component-upload-image">
    <!-- 注意：移除了 action、headers -->
    <el-upload
      multiple
      :disabled="disabled"
      list-type="picture-card"
      :on-change="handleChange"
      :data="data"
      :limit="limit"
      :on-exceed="handleExceed"
      ref="imageUploadRef"
      :on-remove="handleDelete"
      :show-file-list="true"
      :file-list="fileList"
      :on-preview="handlePictureCardPreview"
      :class="{ hide: fileList.length >= limit }"
      :auto-upload="false"
    >
      <i class="el-icon-plus"></i>
    </el-upload>

    <!-- 上传提示 -->
    <div class="el-upload__tip" v-if="showTip && !disabled">
      请上传
      <template v-if="fileSize">
        大小不超过 <b style="color: #f56c6c">{{ fileSize }}MB</b>
      </template>
      <template v-if="fileType">
        格式为 <b style="color: #f56c6c">{{ fileType.join("/") }}</b>
      </template>
      的文件
    </div>

    <el-dialog v-model="dialogVisible" title="预览" width="800" append-to-body>
      <img :src="dialogImageUrl" style="display: block; max-width: 100%; margin: 0 auto" />
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, watch, computed } from "vue";
import { uploadFile } from "@/api/upload"; // ✅ 引入你的上传 API
import { ElMessage } from "element-plus";
import { ElLoading } from "element-plus";

// Props
const props = defineProps({
  modelValue: {
    type: [String, Object, Array],
    default: "",
  },
  limit: {
    type: Number,
    default: 5,
  },
  fileSize: {
    type: Number,
    default: 5, // MB
  },
  fileType: {
    type: Array,
    default: () => ["png", "jpg", "jpeg"],
  },
  isShowTip: {
    type: Boolean,
    default: true,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
});

// Emit
const emit = defineEmits(["update:modelValue"]);

// Refs
const imageUploadRef = ref(null);
const dialogImageUrl = ref("");
const dialogVisible = ref(false);
const fileList = ref([]);

// Constants
const baseUrl = import.meta.env.VITE_APP_BASE_API || ""; // ✅ 建议改用 VITE_ 前缀

// Computed
const showTip = computed(() => {
  return props.isShowTip && (props.fileType.length > 0 || props.fileSize > 0);
});

// Watch modelValue
watch(
  () => props.modelValue,
  (val) => {
    if (val) {
      const list = Array.isArray(val) ? val : typeof val === "string" ? val.split(",") : [];
      fileList.value = list.map((item) => {
        if (typeof item === "string") {
          let url = item;
          if (url.indexOf(baseUrl) === -1 && !isExternal(url)) {
            url = baseUrl + url;
          }
          return { name: url, url };
        }
        return item;
      });
    } else {
      fileList.value = [];
    }
  },
  { immediate: true, deep: true },
);

// Sync to parent
watch(
  fileList,
  (newList) => {
    const str = listToString(newList);
    emit("update:modelValue", str);
  },
  { deep: true },
);

// ✅ 手动上传逻辑
async function handleChange(file, fileListRaw) {
  // 只处理新增的文件（避免重复上传）
  const newFiles = fileListRaw.filter((f) => f.status === "ready");
  if (newFiles.length === 0) return;

  for (const f of newFiles) {
    // 验证文件
    if (!validateFile(f.raw)) {
      // 移除无效文件
      const index = fileListRaw.findIndex((item) => item.uid === f.uid);
      fileListRaw.splice(index, 1);
      continue;
    }

    // 显示 loading
    const loading = ElLoading.service({ text: "正在上传...", background: "rgba(0,0,0,0.7)" });

    try {
      // 调用你的 API
      const response = await uploadFile(f.raw);
      // 假设 response.data 是返回的文件路径字符串，如 "/upload/xxx.jpg"
      const filePath = response.data; // ✅ 根据你的实际 API 调整

      if (!filePath) throw new Error("上传返回路径为空");

      const fullUrl = baseUrl + filePath;
      // 更新文件状态和 URL
      f.status = "success";
      f.url = fullUrl;
      f.name = fullUrl;

      // 触发 fileList 更新（watch 会同步到 v-model）
    } catch (error) {
      ElMessage.error("上传失败：" + (error.msg || error.message || "未知错误"));
      // 移除失败文件
      const index = fileListRaw.findIndex((item) => item.uid === f.uid);
      if (index > -1) fileListRaw.splice(index, 1);
    } finally {
      loading.close();
    }
  }

  // 同步到组件内部 fileList（用于显示）
  fileList.value = [...fileListRaw];
}

// 文件验证（复用原逻辑）
function validateFile(file) {
  let isImg = false;
  const ext =
    file.name.lastIndexOf(".") > -1
      ? file.name.slice(file.name.lastIndexOf(".") + 1).toLowerCase()
      : "";

  if (props.fileType.length > 0) {
    isImg = props.fileType.some((type) => {
      return file.type.includes(type) || ext === type.toLowerCase();
    });
  } else {
    isImg = file.type.startsWith("image/");
  }

  if (!isImg) {
    ElMessage.error(`文件格式不正确，请上传 ${props.fileType.join("/")} 图片格式文件！`);
    return false;
  }

  if (file.name.includes(",")) {
    ElMessage.error("文件名不能包含英文逗号！");
    return false;
  }

  if (props.fileSize && file.size / 1024 / 1024 >= props.fileSize) {
    ElMessage.error(`图片大小不能超过 ${props.fileSize} MB！`);
    return false;
  }

  return true;
}

function handleExceed() {
  ElMessage.error(`最多只能上传 ${props.limit} 张图片！`);
}

function handleDelete(file) {
  const index = fileList.value.findIndex((f) => f.uid === file.uid);
  if (index > -1) {
    fileList.value.splice(index, 1);
  }
}

function handlePictureCardPreview(file) {
  dialogImageUrl.value = file.url;
  dialogVisible.value = true;
}

function listToString(list) {
  return list
    .map((item) => {
      if (item.url) {
        // 去掉 baseUrl，只存相对路径
        return item.url.replace(baseUrl, "");
      }
      return "";
    })
    .filter(Boolean)
    .join(",");
}

// ✅ 内联 isExternal（避免依赖）
function isExternal(path) {
  return /^(https?:|mailto:|tel:)/.test(path);
}
</script>

<style scoped lang="scss">
::v-deep(.hide) .el-upload--picture-card {
  display: none;
}

::v-deep(.el-upload-list--picture-card.is-disabled) + .el-upload--picture-card {
  display: none !important;
}

// Remove transition for smoother UX
::v-deep(.el-list-enter-active),
::v-deep(.el-list-leave-active) {
  transition: all 0s;
}

::v-deep(.el-list-enter),
::v-deep(.el-list-leave-active) {
  opacity: 0;
  transform: translateY(0);
}
</style>
