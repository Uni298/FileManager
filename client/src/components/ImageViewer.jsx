import React from 'react';
import { FaTimes } from 'react-icons/fa';
import { api } from '../utils/api';
import './FileEditor.css';

const ImageViewer = ({ file, onClose }) => {
  const imageUrl = api.getFileUrl(file.path);

  return (
    <div className="file-editor-overlay" onClick={onClose}>
      <div 
        className="file-editor-container scale-in" 
        onClick={e => e.stopPropagation()} 
        style={{ maxWidth: '90vw', maxHeight: '90vh', width: 'auto', height: 'auto' }}
      >
        <div className="file-editor-header">
          <div className="file-editor-title">
            <span className="file-editor-name">{file.name}</span>
          </div>
          <div className="file-editor-actions">
            <button
              onClick={onClose}
              className="editor-btn editor-btn-close"
              title="閉じる"
            >
              <FaTimes />
            </button>
          </div>
        </div>
        <div className="file-editor-content" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', background: '#1e1e1e', padding: '20px', overflow: 'auto' }}>
          <img 
            src={imageUrl} 
            alt={file.name} 
            style={{ maxWidth: '100%', maxHeight: '80vh', objectFit: 'contain' }} 
          />
        </div>
      </div>
    </div>
  );
};

export default ImageViewer;
