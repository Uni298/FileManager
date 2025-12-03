import {
  FaFolder,
  FaFolderOpen,
  FaFile,
  FaFileCode,
  FaFileImage,
  FaFileVideo,
  FaFileAudio,
  FaFilePdf,
  FaFileArchive,
  FaFileWord,
  FaFileExcel,
  FaFilePowerpoint,
  FaHdd
} from 'react-icons/fa';

export const getFileIcon = (fileName, isDirectory, isOpen = false) => {
  if (isDirectory) {
    return isOpen ? FaFolderOpen : FaFolder;
  }

  const ext = fileName.split('.').pop().toLowerCase();

  // Code files
  if (['js', 'jsx', 'ts', 'tsx', 'py', 'java', 'cpp', 'c', 'h', 'cs', 'php', 'rb', 'go', 'rs', 'swift', 'kt', 'html', 'css', 'scss', 'json', 'xml', 'yaml', 'yml', 'md', 'sql'].includes(ext)) {
    return FaFileCode;
  }

  // Images
  if (['jpg', 'jpeg', 'png', 'gif', 'bmp', 'svg', 'webp', 'ico'].includes(ext)) {
    return FaFileImage;
  }

  // Videos
  if (['mp4', 'avi', 'mkv', 'mov', 'wmv', 'flv', 'webm', 'm4v'].includes(ext)) {
    return FaFileVideo;
  }

  // Audio
  if (['mp3', 'wav', 'flac', 'aac', 'ogg', 'wma', 'm4a'].includes(ext)) {
    return FaFileAudio;
  }

  // PDF
  if (ext === 'pdf') {
    return FaFilePdf;
  }

  // Archives
  if (['zip', 'rar', '7z', 'tar', 'gz', 'bz2', 'xz'].includes(ext)) {
    return FaFileArchive;
  }

  // Office documents
  if (['doc', 'docx'].includes(ext)) {
    return FaFileWord;
  }

  if (['xls', 'xlsx'].includes(ext)) {
    return FaFileExcel;
  }

  if (['ppt', 'pptx'].includes(ext)) {
    return FaFilePowerpoint;
  }

  // Default
  return FaFile;
};

export const getDriveIcon = () => FaHdd;

export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
};

export const formatDate = (date) => {
  return new Date(date).toLocaleString('ja-JP', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
};
