import axios from 'axios';

const API_BASE_URL = 'http://localhost:3001/api';

export const api = {
  // List files in directory
  listFiles: async (path) => {
    const response = await axios.get(`${API_BASE_URL}/files`, {
      params: { path }
    });
    return response.data;
  },

  // Download file
  downloadFile: (path) => {
    window.open(`${API_BASE_URL}/download?path=${encodeURIComponent(path)}`, '_blank');
  },

  // Get file URL
  getFileUrl: (path) => {
    return `${API_BASE_URL}/download?path=${encodeURIComponent(path)}`;
  },

  // Get file content for editor
  getFileContent: async (path) => {
    const response = await axios.get(`${API_BASE_URL}/file-content`, {
      params: { path }
    });
    return response.data.content;
  },

  // Upload files
  uploadFiles: async (files, uploadPath) => {
    const formData = new FormData();
    files.forEach(file => {
      formData.append('files', file);
    });
    formData.append('uploadPath', uploadPath);

    const response = await axios.post(`${API_BASE_URL}/upload`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  },

  // Create folder
  createFolder: async (path, name) => {
    const response = await axios.post(`${API_BASE_URL}/create-folder`, {
      path,
      name
    });
    return response.data;
  },

  // Rename file or folder
  rename: async (oldPath, newName) => {
    const response = await axios.post(`${API_BASE_URL}/rename`, {
      oldPath,
      newName
    });
    return response.data;
  },

  // Copy file or folder
  copy: async (sourcePath, destinationPath) => {
    const response = await axios.post(`${API_BASE_URL}/copy`, {
      sourcePath,
      destinationPath
    });
    return response.data;
  },

  // Move file or folder
  move: async (sourcePath, destinationPath) => {
    const response = await axios.post(`${API_BASE_URL}/move`, {
      sourcePath,
      destinationPath
    });
    return response.data;
  },

  // Delete file or folder
  delete: async (path) => {
    const response = await axios.post(`${API_BASE_URL}/delete`, {
      path
    });
    return response.data;
  },

  // Save file content
  saveFile: async (path, content) => {
    const response = await axios.post(`${API_BASE_URL}/save-file`, {
      path,
      content
    });
    return response.data;
  },

  // Change permissions
  chmod: async (path, permissions) => {
    const response = await axios.post(`${API_BASE_URL}/chmod`, {
      path,
      permissions
    });
    return response.data;
  },

  // Get drives
  getDrives: async () => {
    const response = await axios.get(`${API_BASE_URL}/drives`);
    return response.data.drives;
  }
};
