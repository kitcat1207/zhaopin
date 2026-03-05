import axios from 'axios';

const API_BASE = 'http://43.128.79.170:5009/api';

export const api = {
  // 获取所有简历
  getResumes: async () => {
    const response = await axios.get(`${API_BASE}/resumes`);
    return response.data;
  },

  // 获取统计信息
  getStats: async () => {
    const response = await axios.get(`${API_BASE}/stats`);
    return response.data;
  },

  // 上传简历
  uploadResume: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await axios.post(`${API_BASE}/upload`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // 删除简历
  deleteResume: async (filename) => {
    const response = await axios.delete(`${API_BASE}/resumes/${encodeURIComponent(filename)}`);
    return response.data;
  },
};
