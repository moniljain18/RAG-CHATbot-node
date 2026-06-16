/**
 * Chat message bubble component.
 *
 * Renders user and bot messages with different styles,
 * source references, and timestamps.
 */

import { IoPersonOutline, IoSparkles } from 'react-icons/io5';
import { HiOutlineDocumentText } from 'react-icons/hi';
import { useState } from 'react';

export default function ChatMessage({ message }) {
  const isUser = message.role === 'user';
  const [showSources, setShowSources] = useState(false);

  return (
    <div className={`chat-message ${isUser ? 'chat-message--user' : 'chat-message--bot'}`}>
      {/* Avatar */}
      <div className={`chat-avatar ${isUser ? 'chat-avatar--user' : 'chat-avatar--bot'}`}>
        {isUser ? <IoPersonOutline size={18} /> : <IoSparkles size={18} />}
      </div>

      {/* Message content */}
      <div className="chat-content">
        <div className={`chat-bubble ${isUser ? 'chat-bubble--user' : 'chat-bubble--bot'}`}>
          <p className="chat-text">{message.content}</p>
        </div>

        {/* Source references (bot messages only) */}
        {!isUser && message.sources && message.sources.length > 0 && (
          <div className="chat-sources">
            <button
              className="chat-sources-toggle"
              onClick={() => setShowSources(!showSources)}
            >
              <HiOutlineDocumentText size={14} />
              {message.sources.length} source{message.sources.length > 1 ? 's' : ''} referenced
            </button>

            {showSources && (
              <div className="chat-sources-list animate-fade-in">
                {message.sources.map((source, i) => (
                  <div key={i} className="chat-source-item">
                    <div className="chat-source-header">
                      <span className="chat-source-name">{source.document}</span>
                      <span className="chat-source-score">
                        {Math.round(source.relevance_score * 100)}% match
                      </span>
                    </div>
                    <p className="chat-source-preview">{source.chunk_preview}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Timestamp */}
        <span className="chat-time">
          {message.timestamp || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>

      <style>{`
        .chat-message {
          display: flex;
          gap: 12px;
          max-width: 80%;
          animation: fadeInUp 0.3s ease-out;
        }

        .chat-message--user {
          margin-left: auto;
          flex-direction: row-reverse;
        }

        .chat-message--bot {
          margin-right: auto;
        }

        .chat-avatar {
          width: 36px;
          height: 36px;
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          margin-top: 2px;
        }

        .chat-avatar--user {
          background: linear-gradient(135deg, var(--primary-600), var(--primary-500));
          color: white;
        }

        .chat-avatar--bot {
          background: linear-gradient(135deg, var(--accent-600), var(--accent-500));
          color: white;
        }

        .chat-content {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .chat-bubble {
          padding: 12px 16px;
          border-radius: var(--radius-lg);
          line-height: 1.5;
        }

        .chat-bubble--user {
          background: linear-gradient(135deg, var(--primary-600), var(--primary-700));
          border-bottom-right-radius: 4px;
          color: white;
        }

        .chat-bubble--bot {
          background: var(--bg-tertiary);
          border: 1px solid var(--glass-border);
          border-bottom-left-radius: 4px;
          color: var(--text-primary);
        }

        .chat-text {
          font-size: 14px;
          white-space: pre-wrap;
          word-break: break-word;
        }

        .chat-sources {
          margin-top: 4px;
        }

        .chat-sources-toggle {
          display: flex;
          align-items: center;
          gap: 6px;
          background: none;
          border: none;
          color: var(--primary-400);
          font-size: 12px;
          cursor: pointer;
          padding: 4px 0;
          font-weight: 500;
          transition: color 0.2s ease;
        }

        .chat-sources-toggle:hover {
          color: var(--primary-300);
        }

        .chat-sources-list {
          margin-top: 8px;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .chat-source-item {
          background: rgba(124, 92, 252, 0.06);
          border: 1px solid rgba(124, 92, 252, 0.15);
          border-radius: var(--radius-sm);
          padding: 8px 12px;
        }

        .chat-source-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 4px;
        }

        .chat-source-name {
          font-size: 11px;
          font-weight: 600;
          color: var(--primary-300);
        }

        .chat-source-score {
          font-size: 10px;
          color: var(--accent-400);
          font-weight: 600;
        }

        .chat-source-preview {
          font-size: 11px;
          color: var(--text-muted);
          line-height: 1.4;
        }

        .chat-time {
          font-size: 11px;
          color: var(--text-muted);
          padding: 0 4px;
        }

        .chat-message--user .chat-time {
          text-align: right;
        }
      `}</style>
    </div>
  );
}
