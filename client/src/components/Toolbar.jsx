import React from 'react';
import {
  FaUpload,
  FaFolderPlus,
  FaCut,
  FaCopy,
  FaPaste,
  FaTrash,
  FaDownload,
  FaEdit,
  FaKey,
  FaHome,
  FaArrowLeft,
  FaArrowRight,
  FaRedo
} from 'react-icons/fa';
import './Toolbar.css';

const Toolbar = ({
  currentPath,
  onNavigate,
  onUpload,
  onNewFolder,
  onCut,
  onCopy,
  onPaste,
  onDelete,
  onDownload,
  onRename,
  onPermissions,
  onRefresh,
  onBack,
  onForward,
  canPaste,
  hasSelection
}) => {
  const [pathInput, setPathInput] = React.useState(currentPath);

  React.useEffect(() => {
    setPathInput(currentPath);
  }, [currentPath]);

  const handlePathSubmit = (e) => {
    e.preventDefault();
    onNavigate(pathInput);
  };

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      onUpload(files);
    }
    e.target.value = '';
  };

  return (
    <div className="toolbar">
      <div className="toolbar-section toolbar-navigation">
        <button onClick={onBack} className="toolbar-btn" title="戻る">
          <FaArrowLeft />
        </button>
        <button onClick={onForward} className="toolbar-btn" title="進む">
          <FaArrowRight />
        </button>
        <button onClick={onRefresh} className="toolbar-btn" title="更新">
          <FaRedo />
        </button>
        <button onClick={() => onNavigate(process.platform === 'win32' ? 'C:\\' : '/')} className="toolbar-btn" title="ホーム">
          <FaHome />
        </button>
      </div>

      <form onSubmit={handlePathSubmit} className="toolbar-section toolbar-path">
        <input
          type="text"
          value={pathInput}
          onChange={(e) => setPathInput(e.target.value)}
          className="path-input"
          placeholder="パスを入力..."
        />
      </form>

      <div className="toolbar-section toolbar-actions">
        <label className="toolbar-btn" title="アップロード">
          <FaUpload />
          <input
            type="file"
            multiple
            onChange={handleFileSelect}
            style={{ display: 'none' }}
          />
        </label>
        <button onClick={onNewFolder} className="toolbar-btn" title="新しいフォルダ">
          <FaFolderPlus />
        </button>
        <div className="toolbar-divider" />
        <button
          onClick={onCut}
          className="toolbar-btn"
          disabled={!hasSelection}
          title="切り取り"
        >
          <FaCut />
        </button>
        <button
          onClick={onCopy}
          className="toolbar-btn"
          disabled={!hasSelection}
          title="コピー"
        >
          <FaCopy />
        </button>
        <button
          onClick={onPaste}
          className="toolbar-btn"
          disabled={!canPaste}
          title="貼り付け"
        >
          <FaPaste />
        </button>
        <div className="toolbar-divider" />
        <button
          onClick={onRename}
          className="toolbar-btn"
          disabled={!hasSelection}
          title="名前変更"
        >
          <FaEdit />
        </button>
        <button
          onClick={onDelete}
          className="toolbar-btn"
          disabled={!hasSelection}
          title="削除"
        >
          <FaTrash />
        </button>
        <button
          onClick={onDownload}
          className="toolbar-btn"
          disabled={!hasSelection}
          title="ダウンロード"
        >
          <FaDownload />
        </button>
        <button
          onClick={onPermissions}
          className="toolbar-btn"
          disabled={!hasSelection}
          title="権限変更"
        >
          <FaKey />
        </button>
      </div>
    </div>
  );
};

export default Toolbar;
