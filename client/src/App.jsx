import React, { useState, useEffect, useCallback } from 'react';
import Toolbar from './components/Toolbar';
import FileExplorer from './components/FileExplorer';
import FileEditor from './components/FileEditor';
import ImageViewer from './components/ImageViewer';
import AudioPlayer from './components/AudioPlayer';
import { api } from './utils/api';
import './App.css';

const App = () => {
  const [currentPath, setCurrentPath] = useState('C:\\');
  const [files, setFiles] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [clipboard, setClipboard] = useState(null);
  const [editorFile, setEditorFile] = useState(null);
  const [editorContent, setEditorContent] = useState('');
  const [mediaFile, setMediaFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  const loadFiles = useCallback(async (path) => {
    try {
      setLoading(true);
      const data = await api.listFiles(path);
      setFiles(data.files);
      setCurrentPath(data.currentPath);
      setSelectedFiles([]);
    } catch (error) {
      console.error('Error loading files:', error);
      alert('ファイルの読み込みに失敗しました: ' + error.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFiles(currentPath);
  }, [currentPath, loadFiles]);

  const navigateTo = (path) => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(path);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
    loadFiles(path);
  };

  const handleBack = () => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      loadFiles(history[newIndex]);
    }
  };

  const handleForward = () => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      loadFiles(history[newIndex]);
    }
  };

  const handleRefresh = () => {
    loadFiles(currentPath);
  };

  const getFileType = (fileName) => {
    const ext = fileName.split('.').pop().toLowerCase();
    if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp', 'ico'].includes(ext)) return 'image';
    if (['mp3', 'wav', 'ogg', 'm4a', 'flac'].includes(ext)) return 'audio';
    return 'text';
  };

  const handleFileDoubleClick = async (file) => {
    if (file.isDirectory) {
      navigateTo(file.path);
    } else {
      const type = getFileType(file.name);
      if (type === 'image' || type === 'audio') {
        setMediaFile({ ...file, type });
      } else {
        // Open in editor
        try {
          const content = await api.getFileContent(file.path);
          setEditorFile(file);
          setEditorContent(content);
        } catch (error) {
          console.error('Error opening file:', error);
          alert('ファイルを開けませんでした: ' + error.message);
        }
      }
    }
  };

  const handleUpload = async (files) => {
    try {
      await api.uploadFiles(files, currentPath);
      alert(`${files.length}個のファイルをアップロードしました`);
      loadFiles(currentPath);
    } catch (error) {
      console.error('Error uploading files:', error);
      alert('アップロードに失敗しました: ' + error.message);
    }
  };

  const handleNewFolder = async () => {
    const name = prompt('新しいフォルダ名を入力してください:');
    if (name) {
      try {
        await api.createFolder(currentPath, name);
        loadFiles(currentPath);
      } catch (error) {
        console.error('Error creating folder:', error);
        alert('フォルダの作成に失敗しました: ' + error.message);
      }
    }
  };

  const handleCut = (files = selectedFiles) => {
    setClipboard({ files, operation: 'cut' });
  };

  const handleCopy = (files = selectedFiles) => {
    setClipboard({ files, operation: 'copy' });
  };

  const handlePaste = async () => {
    if (!clipboard) return;

    try {
      for (const file of clipboard.files) {
        const fileName = file.name;
        // Simple path joining
        const separator = currentPath.includes('\\') ? '\\' : '/';
        const destinationPath = currentPath.endsWith(separator)
          ? currentPath + fileName
          : currentPath + separator + fileName;

        if (clipboard.operation === 'copy') {
          await api.copy(file.path, destinationPath);
        } else {
          await api.move(file.path, destinationPath);
        }
      }

      if (clipboard.operation === 'cut') {
        setClipboard(null);
      }

      loadFiles(currentPath);
    } catch (error) {
      console.error('Error pasting:', error);
      alert('貼り付けに失敗しました: ' + error.message);
    }
  };

  const handleDelete = async (files = selectedFiles) => {
    const confirmMsg = files.length === 1
      ? `"${files[0].name}" を削除しますか?`
      : `${files.length}個のアイテムを削除しますか?`;

    if (confirm(confirmMsg)) {
      try {
        for (const file of files) {
          await api.delete(file.path);
        }
        loadFiles(currentPath);
      } catch (error) {
        console.error('Error deleting:', error);
        alert('削除に失敗しました: ' + error.message);
      }
    }
  };

  const handleDownload = (files = selectedFiles) => {
    files.forEach(file => {
      if (!file.isDirectory) {
        api.downloadFile(file.path);
      }
    });
  };

  const handleRename = async (file) => {
    const newName = prompt('新しい名前を入力してください:', file.name);
    if (newName && newName !== file.name) {
      try {
        await api.rename(file.path, newName);
        loadFiles(currentPath);
      } catch (error) {
        console.error('Error renaming:', error);
        alert('名前変更に失敗しました: ' + error.message);
      }
    }
  };

  const handlePermissions = async (file) => {
    const newPerms = prompt('新しい権限を入力してください (例: 755):', file.permissions);
    if (newPerms) {
      try {
        await api.chmod(file.path, newPerms);
        loadFiles(currentPath);
      } catch (error) {
        console.error('Error changing permissions:', error);
        alert('権限変更に失敗しました: ' + error.message);
      }
    }
  };

  const handleSaveFile = async (content) => {
    try {
      await api.saveFile(editorFile.path, content);
      setEditorContent(content);
      alert('ファイルを保存しました');
    } catch (error) {
      console.error('Error saving file:', error);
      alert('保存に失敗しました: ' + error.message);
    }
  };

  const handleCloseEditor = () => {
    setEditorFile(null);
    setEditorContent('');
  };

  return (
    <div className="app">
      <Toolbar
        currentPath={currentPath}
        onNavigate={navigateTo}
        onUpload={handleUpload}
        onNewFolder={handleNewFolder}
        onCut={() => handleCut()}
        onCopy={() => handleCopy()}
        onPaste={handlePaste}
        onDelete={() => handleDelete()}
        onDownload={() => handleDownload()}
        onRename={() => selectedFiles.length === 1 && handleRename(selectedFiles[0])}
        onPermissions={() => selectedFiles.length === 1 && handlePermissions(selectedFiles[0])}
        onRefresh={handleRefresh}
        onBack={handleBack}
        onForward={handleForward}
        canPaste={clipboard !== null}
        hasSelection={selectedFiles.length > 0}
      />

      <FileExplorer
        files={files}
        currentPath={currentPath}
        selectedFiles={selectedFiles}
        onFileSelect={setSelectedFiles}
        onFileDoubleClick={handleFileDoubleClick}
        onFileDrop={handleUpload}
        onCut={handleCut}
        onCopy={handleCopy}
        onDelete={handleDelete}
        onDownload={handleDownload}
        onRename={handleRename}
        onPermissions={handlePermissions}
      />

      {editorFile && (
        <FileEditor
          file={editorFile}
          content={editorContent}
          onSave={handleSaveFile}
          onClose={handleCloseEditor}
        />
      )}

      {mediaFile && mediaFile.type === 'image' && (
        <ImageViewer
          file={mediaFile}
          onClose={() => setMediaFile(null)}
        />
      )}

      {mediaFile && mediaFile.type === 'audio' && (
        <AudioPlayer
          file={mediaFile}
          onClose={() => setMediaFile(null)}
        />
      )}

      {loading && (
        <div className="loading-overlay">
          <div className="loading-spinner"></div>
        </div>
      )}
    </div>
  );
};

export default App;
