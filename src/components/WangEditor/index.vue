<!-- src/components/WangEditor/index.vue -->
<template>
  <div>
    <div class="editor-container" :style="containerStyle">
      <Toolbar
        :editor="editorRef"
        :default-config="toolbarConfig"
        style="border: 1px solid #ccc; border-bottom: none"
      />
      <Editor
        :default-config="editorConfig"
        :mode="readOnly ? 'default' : 'default'"
        @on-change="handleChange"
        @on-created="handleCreated"
        @on-fullscreen="handleFullscreen"
        style="height: 100%; border: 1px solid #ccc; border-top: none"
      />
    </div>
  </div>
</template>

<script>
import { ref, onBeforeUnmount, computed, watch, nextTick } from "vue";
import { Editor, Toolbar } from "@wangeditor/editor-for-vue";
import { uploadFile } from "@/api/upload";
import { getToken } from "@/utils/auth";

/**
 * 清洗 HTML 内容，移除危险标签并修复结构
 */
function sanitizeHtml(html) {
  if (!html || typeof html !== "string") return "";

  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");

  const dangerousTags = ["script", "style", "meta", "link", "iframe", "object", "embed"];
  dangerousTags.forEach((tag) => {
    doc.querySelectorAll(tag).forEach((el) => el.remove());
  });

  return doc.body.innerHTML;
}

export default {
  name: "WangEditor",
  components: {
    Editor,
    Toolbar,
  },
  props: {
    modelValue: { type: String, default: "" },
    height: { type: Number, default: null },
    minHeight: { type: Number, default: 192 },
    readOnly: { type: Boolean, default: false },
    fileSize: { type: Number, default: 5 }, // MB
  },
  emits: ["update:modelValue"],
  setup(props, { emit }) {
    const editorRef = ref(null);
    const currentValue = ref(props.modelValue || "");

    const containerStyle = computed(() => {
      const style = {};
      if (props.minHeight) style.minHeight = `${props.minHeight}px`;
      if (props.height) style.height = `${props.height}px`;
      return style;
    });

    const editorConfig = {
      placeholder: "请输入内容",
      readOnly: props.readOnly,
      MENU_CONF: {},
      fullscreen: true, // 启用全屏功能
    };

    editorConfig.MENU_CONF["uploadImage"] = {
      fieldName: "file",
      maxFileSize: props.fileSize * 1024 * 1024,
      allowedFileTypes: ["image/jpeg", "image/jpg", "image/png", "image/gif"],
      customUpload(file, insertFn) {
        const formData = new FormData();
        formData.append("file", file);
        uploadFile(formData, {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: "Bearer " + getToken(),
          },
        })
          .then((res) => {
            if (res.code === 200) {
              const url = import.meta.env.VITE_APP_BASE_API + res.fileName;
              insertFn(url);
            } else {
              throw new Error(res.msg || "上传失败");
            }
          })
          .catch((err) => {
            console.error("图片上传失败:", err);
          });
      },
    };

    const handleCreated = (editor) => {
      editorRef.value = editor;
      if (props.modelValue) {
        const cleanHtml = sanitizeHtml(props.modelValue);
        editor.setHtml(cleanHtml);
        currentValue.value = cleanHtml;
      }
    };

    const handleChange = (editor) => {
      const html = editor.getHtml();
      currentValue.value = html;
      emit("update:modelValue", html);
    };

    const handleFullscreen = (isFullscreen) => {
      // 触发父组件的事件，通知是否进入全屏
      const event = new CustomEvent("fullscreen-change", { detail: isFullscreen });
      window.dispatchEvent(event);
    };

    watch(
      () => props.modelValue,
      async (newVal) => {
        if (newVal === currentValue.value) return;

        if (editorRef.value) {
          const cleanHtml = sanitizeHtml(newVal || "");
          currentValue.value = cleanHtml;

          await nextTick();

          try {
            editorRef.value.setHtml(cleanHtml);
          } catch (error) {
            console.error("设置富文本内容失败:", error);
            editorRef.value.setHtml("");
            currentValue.value = "";
            emit("update:modelValue", "");
          }
        }
      },
      { immediate: true },
    );

    onBeforeUnmount(() => {
      if (editorRef.value) {
        editorRef.value.destroy();
        editorRef.value = null;
      }
    });

    return {
      editorRef,
      editorConfig,
      toolbarConfig: {},
      containerStyle,
      handleCreated,
      handleChange,
      handleFullscreen,
    };
  },
};
</script>

<style src="@wangeditor/editor/dist/css/style.css"></style>

<style scoped>
.editor-container {
  display: flex;
  flex-direction: column;
  height: 100%;
}
</style>
