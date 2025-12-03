import React from 'react';
import Editor from '@monaco-editor/react';
import { FaSave, FaTimes } from 'react-icons/fa';
import './FileEditor.css';

const FileEditor = ({ file, content, onSave, onClose, onChange }) => {
  const [editorContent, setEditorContent] = React.useState(content);
  const [hasChanges, setHasChanges] = React.useState(false);

  React.useEffect(() => {
    setEditorContent(content);
    setHasChanges(false);
  }, [content, file]);

  const handleEditorChange = (value) => {
    setEditorContent(value);
    setHasChanges(value !== content);
    if (onChange) {
      onChange(value);
    }
  };

  const handleSave = () => {
    onSave(editorContent);
    setHasChanges(false);
  };

  const handleKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
      e.preventDefault();
      handleSave();
    }
  };

  const getLanguage = (fileName) => {
    const ext = fileName.split('.').pop().toLowerCase();
    const languageMap = {
      js: 'javascript',
      jsx: 'javascript',
      ts: 'typescript',
      tsx: 'typescript',
      py: 'python',
      java: 'java',
      cpp: 'cpp',
      c: 'c',
      cs: 'csharp',
      php: 'php',
      rb: 'ruby',
      go: 'go',
      rs: 'rust',
      swift: 'swift',
      kt: 'kotlin',
      html: 'html',
      css: 'css',
      scss: 'scss',
      json: 'json',
      xml: 'xml',
      yaml: 'yaml',
      yml: 'yaml',
      md: 'markdown',
      sql: 'sql',
      sh: 'shell',
      bat: 'bat',
      ps1: 'powershell'
    };
    return languageMap[ext] || 'plaintext';
  };

  return (
    <div className="file-editor-overlay" onKeyDown={handleKeyDown}>
      <div className="file-editor-container scale-in">
        <div className="file-editor-header">
          <div className="file-editor-title">
            <span className="file-editor-name">{file?.name}</span>
            {hasChanges && <span className="file-editor-modified">●</span>}
          </div>
          <div className="file-editor-actions">
            <button
              onClick={handleSave}
              className="editor-btn editor-btn-primary"
              disabled={!hasChanges}
              title="保存 (Ctrl+S)"
            >
              <FaSave /> 保存
            </button>
            <button
              onClick={onClose}
              className="editor-btn editor-btn-close"
              title="閉じる"
            >
              <FaTimes />
            </button>
          </div>
        </div>
        <div className="file-editor-content">
          <Editor
            height="100%"
            language={getLanguage(file?.name || '')}
            value={editorContent}
            onChange={handleEditorChange}
            theme="vs-dark"
            options={{
              fontSize: 14,
              minimap: { enabled: true },
              scrollBeyondLastLine: false,
              automaticLayout: true,
              tabSize: 2,
              wordWrap: 'on',
              lineNumbers: 'on',
              renderWhitespace: 'selection',
              fontFamily: "'Consolas', 'Monaco', 'Courier New', monospace",
              cursorSmoothCaretAnimation: 'on',
              cursorBlinking: 'smooth'
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default FileEditor;
