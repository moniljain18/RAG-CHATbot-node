/**
 * Admin Page — Knowledge base management portal.
 *
 * Features:
 * - Dashboard stats (total docs, chunks, messages)
 * - File upload with drag-and-drop
 * - Document list with delete capability
 */

import { useState, useEffect, useCallback } from 'react';
import FileUpload from '../components/FileUpload';
import DocumentList from '../components/DocumentList';
import { getDocuments, deleteDocument, getStats } from '../services/api';
import { IoDocumentTextOutline, IoCubeOutline, IoChatbubblesOutline, IoRefreshOutline } from 'react-icons/io5';

export default function AdminPage() {
  const [documents, setDocuments] = useState([]);
  const [stats, setStats] = useState({ total_documents: 0, total_chunks: 0, total_messages: 0 });
  const [isDeleting, setIsDeleting] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [docsRes, statsRes] = await Promise.all([getDocuments(), getStats()]);
      setDocuments(docsRes.documents || []);
      setStats(statsRes);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleDelete = async (docId) => {
    if (!window.confirm('Are you sure you want to delete this document? This will remove all its chunks from the knowledge base.')) {
      return;
    }

    setIsDeleting(true);
    try {
      await deleteDocument(docId);
      await fetchData();
    } catch (error) {
      console.error('Delete failed:', error);
      alert('Failed to delete document. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  const statCards = [
    {
      label: 'Documents',
      value: stats.total_documents,
      icon: <IoDocumentTextOutline size={24} />,
      color: 'var(--primary-400)',
      bg: 'rgba(124, 92, 252, 0.1)',
    },
    {
      label: 'Indexed Chunks',
      value: stats.total_chunks,
      icon: <IoCubeOutline size={24} />,
      color: 'var(--accent-400)',
      bg: 'rgba(45, 212, 191, 0.1)',
    },
    {
      label: 'Chat Messages',
      value: stats.total_messages,
      icon: <IoChatbubblesOutline size={24} />,
      color: 'var(--info)',
      bg: 'rgba(59, 130, 246, 0.1)',
    },
  ];

  return (
    <div className="admin-page">
      {/* Header */}
      <div className="admin-header">
        <div>
          <h1 className="admin-title">Knowledge Base</h1>
          <p className="admin-subtitle">Upload and manage documents for your AI assistant</p>
        </div>
        <button className="btn-secondary" onClick={fetchData}>
          <IoRefreshOutline size={16} />
          Refresh
        </button>
      </div>

      {/* Stats */}
      <div className="admin-stats">
        {statCards.map((stat, i) => (
          <div
            key={i}
            className="admin-stat-card glass-card animate-fade-in-up"
            style={{ animationDelay: `${i * 100}ms` }}
          >
            <div className="admin-stat-icon" style={{ background: stat.bg, color: stat.color }}>
              {stat.icon}
            </div>
            <div className="admin-stat-info">
              <span className="admin-stat-value">{loading ? '—' : stat.value.toLocaleString()}</span>
              <span className="admin-stat-label">{stat.label}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Upload + Documents */}
      <div className="admin-content">
        <div className="admin-section">
          <FileUpload onUploadComplete={fetchData} />
        </div>

        <div className="admin-section">
          <DocumentList
            documents={documents}
            onDelete={handleDelete}
            isDeleting={isDeleting}
          />
        </div>
      </div>

      <style>{`
        .admin-page {
          flex: 1;
          height: 100vh;
          overflow-y: auto;
          padding: 24px 32px;
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .admin-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
        }

        .admin-title {
          font-size: 24px;
          font-weight: 800;
          background: linear-gradient(135deg, var(--text-primary), var(--primary-300));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .admin-subtitle {
          font-size: 14px;
          color: var(--text-muted);
          margin-top: 4px;
        }

        .admin-stats {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
        }

        .admin-stat-card {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 20px;
        }

        .admin-stat-icon {
          width: 52px;
          height: 52px;
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .admin-stat-info {
          display: flex;
          flex-direction: column;
        }

        .admin-stat-value {
          font-size: 28px;
          font-weight: 800;
          color: var(--text-primary);
          line-height: 1;
        }

        .admin-stat-label {
          font-size: 13px;
          color: var(--text-muted);
          margin-top: 4px;
        }

        .admin-content {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .admin-section {
          /* No additional styling needed */
        }

        @media (max-width: 900px) {
          .admin-stats {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
