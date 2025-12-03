import React from 'react';
import { getFileIcon, formatFileSize, formatDate } from '../utils/fileIcons';
import {
  FaFolderOpen,
  FaFileAlt,
  FaCut,
  FaCopy,
  FaTrash,
  FaDownload,
  FaEdit,
  FaKey
} from 'react-icons/fa';
import ContextMenu from './ContextMenu';
import './FileExplorer.css';

const FileExplorer = ({
  files,
  selectedFiles,
  onFileSelect,
  onFileDoubleClick,
  onFileDrop,
  onCut,
  onCopy,
  onDelete,
  onDownload,
  onRename,
  onPermissions
}) => {
  const [contextMenu, setContextMenu] = React.useState(null);
  const [dragOver, setDragOver] = React.useState(false);

  const handleContextMenu = (e, file) => {
    e.preventDefault();
    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      file
    });
  };

  const handleFileClick = (e, file) => {
    if (e.ctrlKey || e.metaKey) {
      // Multi-select
      const isSelected = selectedFiles.some(f => f.path === file.path);
      if (isSelected) {
        onFileSelect(selectedFiles.filter(f => f.path !== file.path));
      } else {
        onFileSelect([...selectedFiles, file]);
      }
    } else if (e.shiftKey && selectedFiles.length > 0) {
      // Range select
      const lastSelected = selectedFiles[selectedFiles.length - 1];
      const lastIndex = files.findIndex(f => f.path === lastSelected.path);
      const currentIndex = files.findIndex(f => f.path === file.path);
      const start = Math.min(lastIndex, currentIndex);
      const end = Math.max(lastIndex, currentIndex);
      onFileSelect(files.slice(start, end + 1));
    } else {
      // Single select
      onFileSelect([file]);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      onFileDrop(files);
    }
  };

  const getContextMenuItems = (file) => {
    const isSelected = selectedFiles.some(f => f.path === file.path);
    const targetFiles = isSelected ? selectedFiles : [file];

    return [
      {
        label: file.isDirectory ? 'フォルダを開く' : 'ファイルを開く',
        icon: file.isDirectory ? <FaFolderOpen /> : <FaFileAlt />,
        action: () => onFileDoubleClick(file)
      },
      { divider: true },
      {
        label: '切り取り',
        icon: <FaCut />,
        action: () => onCut(targetFiles),
        shortcut: 'Ctrl+X'
      },
      {
        label: 'コピー',
        icon: <FaCopy />,
        action: () => onCopy(targetFiles),
        shortcut: 'Ctrl+C'
      },
      { divider: true },
      {
        label: '名前変更',
        icon: <FaEdit />,
        action: () => onRename(file),
        disabled: targetFiles.length > 1
      },
      {
        label: '削除',
        icon: <FaTrash />,
        action: () => onDelete(targetFiles)
      },
      {
        label: 'ダウンロード',
        icon: <FaDownload />,
        action: () => onDownload(targetFiles),
        disabled: file.isDirectory
      },
      { divider: true },
      {
        label: '権限変更',
        icon: <FaKey />,
        action: () => onPermissions(file),
        disabled: targetFiles.length > 1
      }
    ];
  };

  return (
    <div
      className={`file-explorer ${dragOver ? 'drag-over' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={(e) => {
        if (e.target.className === 'file-explorer' || e.target.className === 'file-list') {
          onFileSelect([]);
        }
      }}
    >
      {dragOver && (
        <div className="drop-overlay">
          <div className="drop-message">
            ファイルをドロップしてアップロード
          </div>
        </div>
      )}

      <div className="file-list-header">
        <div className="file-list-column file-name-column">名前</div>
        <div className="file-list-column file-size-column">サイズ</div>
        <div className="file-list-column file-date-column">更新日時</div>
        <div className="file-list-column file-permissions-column">権限</div>
      </div>

      <div className="file-list">
        {files.length === 0 ? (
          <div className="empty-folder">
            <p>このフォルダは空です</p>
          </div>
        ) : (
          files.map((file) => {
            const Icon = getFileIcon(file.name, file.isDirectory);
            const isSelected = selectedFiles.some(f => f.path === file.path);

            return (
              <div
                key={file.path}
                className={`file-item ${isSelected ? 'selected' : ''} slide-in`}
                onClick={(e) => handleFileClick(e, file)}
                onDoubleClick={() => onFileDoubleClick(file)}
                onContextMenu={(e) => handleContextMenu(e, file)}
              >
                <div className="file-list-column file-name-column">
                  <Icon className="file-icon" />
                  <span className="file-name">{file.name}</span>
                </div>
                <div className="file-list-column file-size-column">
                  {file.isDirectory ? '-' : formatFileSize(file.size)}
                </div>
                <div className="file-list-column file-date-column">
                  {formatDate(file.modified)}
                </div>
                <div className="file-list-column file-permissions-column">
                  {file.permissions}
                </div>
              </div>
            );
          })
        )}
      </div>

      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          items={getContextMenuItems(contextMenu.file)}
          selectedFile={contextMenu.file}
          onClose={() => setContextMenu(null)}
        />
      )}
    </div>
  );
};

export default FileExplorer;
