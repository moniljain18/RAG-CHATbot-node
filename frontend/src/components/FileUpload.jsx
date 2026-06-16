/**
 * File upload component with drag-and-drop.
 *
 * Uses react-dropzone for a premium drag-and-drop experience.
 * Shows upload progress and status for each file.
 */

import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { IoCloudUploadOutline, IoCheckmarkCircle, IoCloseCircle, IoDocumentTextOutline } from 'react-icons/io5';
import { uploadDocument } from '../services/api';

export default function FileUpload({ onUploadComplete }) {
  const [uploads, setUploads] = useState([]);

  const onDrop = useCallback(async (acceptedFiles) => {
    for (const file of acceptedFiles) {
      const uploadEntry = {
        id: Date.now() + Math.random(),
        name: file.name,
        size: file.size,
        progress: 0,
        status: 'uploading', // uploading | success | error
        message: '',
        chunks: 0,
      };

      setUploads((prev) => [...prev, uploadEntry]);

      try {
        const result = await uploadDocument(file, (progress) => {
          setUploads((prev) =>
            prev.map((u) =>
              u.id === uploadEntry.id ? { ...u, progress } : u
            )
          );
        });

        setUploads((prev) =>
          prev.map((u) =>
            u.id === uploadEntry.id
              ? {
                  ...u,
                  status: 'success',
                  progress: 100,
                  message: result.message,
                  chunks: result.chunk_count,
                }
              : u
          )
        );

        if (onUploadComplete) onUploadComplete();
      } catch (error) {
        const errMsg =
          error.response?.data?.detail || error.message || 'Upload failed';
        setUploads((prev) =>
          prev.map((u) =>
            u.id === uploadEntry.id
              ? { ...u, status: 'error', message: errMsg }
              : u
          )
        );
      }
    }
  }, [onUploadComplete]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/markdown': ['.md'],
      'text/plain': ['.txt'],
    },
    maxSize: 50 * 1024 * 1024, // 50MB
  });

  const formatSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
  };

  const clearCompleted = () => {
    setUploads((prev) => prev.filter((u) => u.status === 'uploading'));
  };

  return (
    <div className="file-upload">
      {/* Drop zone */}
      <div
        {...getRootProps()}
        className={`dropzone glass-card ${isDragActive ? 'dropzone--active' : ''}`}
        id="file-dropzone"
      >
        <input {...getInputProps()} />
        <div className="dropzone-content">
          <div className="dropzone-icon">
            <IoCloudUploadOutline size={40} />
          </div>
          <h3 className="dropzone-title">
            {isDragActive ? 'Drop files here!' : 'Upload Documents'}
          </h3>
          <p className="dropzone-desc">
            Drag & drop files here, or click to browse
          </p>
          <p className="dropzone-formats">
            Supported: PDF, DOCX, MD, TXT (max 50MB)
          </p>
        </div>
      </div>

      {/* Upload list */}
      {uploads.length > 0 && (
        <div className="upload-list">
          <div className="upload-list-header">
            <h4>Uploads</h4>
            <button className="btn-secondary" onClick={clearCompleted} style={{ padding: '6px 12px', fontSize: '12px' }}>
              Clear completed
            </button>
          </div>
          {uploads.map((upload) => (
            <div key={upload.id} className={`upload-item glass-card animate-fade-in-up`}>
              <div className="upload-item-icon">
                <IoDocumentTextOutline size={20} />
              </div>
              <div className="upload-item-info">
                <span className="upload-item-name">{upload.name}</span>
                <span className="upload-item-meta">
                  {formatSize(upload.size)}
                  {upload.chunks > 0 && ` · ${upload.chunks} chunks`}
                </span>
                {upload.status === 'uploading' && (
                  <div className="upload-progress-bar">
                    <div
                      className="upload-progress-fill"
                      style={{ width: `${upload.progress}%` }}
                    ></div>
                  </div>
                )}
                {upload.message && (
                  <span className={`upload-item-message upload-item-message--${upload.status}`}>
                    {upload.message}
                  </span>
                )}
              </div>
              <div className="upload-item-status">
                {upload.status === 'uploading' && (
                  <span className="upload-spinner"></span>
                )}
                {upload.status === 'success' && (
                  <IoCheckmarkCircle size={22} color="var(--success)" />
                )}
                {upload.status === 'error' && (
                  <IoCloseCircle size={22} color="var(--error)" />
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <style>{`
        .file-upload {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .dropzone {
          padding: 40px;
          text-align: center;
          cursor: pointer;
          border: 2px dashed rgba(124, 92, 252, 0.3);
          transition: all 0.3s ease;
        }

        .dropzone:hover,
        .dropzone--active {
          border-color: var(--primary-400);
          background: rgba(124, 92, 252, 0.08);
        }

        .dropzone--active {
          animation: pulse-glow 1s ease-in-out infinite;
        }

        .dropzone-content {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
        }

        .dropzone-icon {
          width: 72px;
          height: 72px;
          background: rgba(124, 92, 252, 0.1);
          border-radius: var(--radius-xl);
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--primary-400);
          margin-bottom: 8px;
        }

        .dropzone-title {
          font-size: 18px;
          font-weight: 600;
          color: var(--text-primary);
        }

        .dropzone-desc {
          font-size: 14px;
          color: var(--text-secondary);
        }

        .dropzone-formats {
          font-size: 12px;
          color: var(--text-muted);
          margin-top: 4px;
        }

        .upload-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .upload-list-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .upload-list-header h4 {
          font-size: 14px;
          font-weight: 600;
          color: var(--text-secondary);
        }

        .upload-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
        }

        .upload-item-icon {
          color: var(--primary-400);
          flex-shrink: 0;
        }

        .upload-item-info {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 2px;
          min-width: 0;
        }

        .upload-item-name {
          font-size: 13px;
          font-weight: 500;
          color: var(--text-primary);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .upload-item-meta {
          font-size: 11px;
          color: var(--text-muted);
        }

        .upload-item-message {
          font-size: 11px;
          margin-top: 2px;
        }

        .upload-item-message--success {
          color: var(--success);
        }

        .upload-item-message--error {
          color: var(--error);
        }

        .upload-progress-bar {
          width: 100%;
          height: 3px;
          background: var(--bg-tertiary);
          border-radius: 2px;
          margin-top: 4px;
          overflow: hidden;
        }

        .upload-progress-fill {
          height: 100%;
          background: linear-gradient(90deg, var(--primary-600), var(--primary-400));
          border-radius: 2px;
          transition: width 0.3s ease;
        }

        .upload-item-status {
          flex-shrink: 0;
        }

        .upload-spinner {
          width: 20px;
          height: 20px;
          border: 2px solid var(--glass-border);
          border-top-color: var(--primary-400);
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
