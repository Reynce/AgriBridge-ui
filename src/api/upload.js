import request from "@/utils/request";

/**
 * 上传文件
 * @param {File} file - 要上传的文件对象
 * @returns {Promise} 上传结果
 */
export function uploadFile(file) {
  const formData = new FormData();
  formData.append("file", file);

  return request({
    url: "/upload",
    method: "post",
    data: formData,
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
}
