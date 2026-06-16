/**
 * Document list component for the admin portal.
 *
 * Shows all uploaded documents with metadata and delete action.
 */

import { IoTrashOutline, IoDocumentTextOutline, IoTimeOutline } from 'react-icons/io5';

export default function DocumentList({ documents, onDelete, isDeleting }) {
  const formatSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (!documents || documents.length === 0) {
    return (
      <div className="doc-list-empty">
        <IoDocumentTextOutline size={48} />
        <h3>No documents yet</h3>
        <p>Upload files above to build your knowledge base</p>

        <style>{`
          .doc-list-empty {
            text-align: center;
            padding: 48px 24px;
            color: var(--text-muted);
          }
          .doc-list-empty h3 {
            font-size: 16px;
            font-weight: 600;
            margin-top: 12px;
            color: var(--text-secondary);
          }
          .doc-list-empty p {
            font-size: 13px;
            margin-top: 4px;
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="doc-list">
      <div className="doc-list-header">
        <h3>Knowledge Base Documents</h3>
        <span className="badge badge-info">{documents.length} document{documents.length !== 1 ? 's' : ''}</span>
      </div>

      <div className="doc-list-grid">
        {documents.map((doc, index) => (
          <div
            key={doc.id}
            className="doc-item glass-card glass-card-hover animate-fade-in-up"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <div className="doc-item-icon">
              <IoDocumentTextOutline size={24} />
            </div>

            <div className="doc-item-info">
              <span className="doc-item-name">{doc.original_name}</span>
              <div className="doc-item-meta">
                <span>{formatSize(doc.file_size)}</span>
                <span>·</span>
                <span>{doc.chunk_count} chunks</span>
                <span>·</span>
                <span className="doc-item-date">
                  <IoTimeOutline size={12} />
                  {formatDate(doc.upload_date)}
                </span>
              </div>
            </div>

            <div className="doc-item-status">
              <span className="badge badge-success">{doc.status}</span>
            </div>

            <button
              className="btn-danger"
              onClick={() => onDelete(doc.id)}
              disabled={isDeleting}
              title="Remove document"
            >
              <IoTrashOutline size={16} />
            </button>
          </div>
        ))}
      </div>

      <style>{`
        .doc-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .doc-list-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .doc-list-header h3 {
          font-size: 16px;
          font-weight: 600;
        }

        .doc-list-grid {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .doc-item {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 14px 18px;
        }

        .doc-item-icon {
          width: 44px;
          height: 44px;
          background: rgba(124, 92, 252, 0.1);
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--primary-400);
          flex-shrink: 0;
        }

        .doc-item-info {
          flex: 1;
          min-width: 0;
        }

        .doc-item-name {
          font-size: 14px;
          font-weight: 500;
          color: var(--text-primary);
          display: block;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .doc-item-meta {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          color: var(--text-muted);
          margin-top: 4px;
        }

        .doc-item-date {
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .doc-item-status {
          flex-shrink: 0;
        }
      `}</style>
    </div>
  );
}
