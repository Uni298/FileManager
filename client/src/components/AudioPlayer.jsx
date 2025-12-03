import React from 'react';
import { FaTimes } from 'react-icons/fa';
import { api } from '../utils/api';
import './FileEditor.css';

const AudioPlayer = ({ file, onClose }) => {
  const audioUrl = api.getFileUrl(file.path);

  return (
    <div className="file-editor-overlay" onClick={onClose}>
      <div 
        className="file-editor-container scale-in" 
        onClick={e => e.stopPropagation()} 
        style={{ width: '400px', height: 'auto' }}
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
        <div className="file-editor-content" style={{ padding: '40px 20px', display: 'flex', justifyContent: 'center', background: '#1e1e1e' }}>
          <audio controls autoPlay style={{ width: '100%' }}>
            <source src={audioUrl} />
            Your browser does not support the audio element.
          </audio>
        </div>
      </div>
    </div>
  );
};

export default AudioPlayer;
