/**
 * Chat input bar component.
 *
 * Features:
 * - Auto-expanding textarea
 * - Send on Enter (Shift+Enter for newline)
 * - Disabled state while loading
 */

import { useState, useRef, useEffect } from 'react';
import { IoSend } from 'react-icons/io5';

export default function ChatInput({ onSend, isLoading }) {
  const [message, setMessage] = useState('');
  const textareaRef = useRef(null);

  // Auto-resize textarea
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
    }
  }, [message]);

  const handleSend = () => {
    const trimmed = message.trim();
    if (!trimmed || isLoading) return;
    onSend(trimmed);
    setMessage('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="chat-input-container">
      <div className="chat-input-wrapper glass-card">
        <textarea
          ref={textareaRef}
          className="chat-input-field"
          placeholder="Ask anything about your knowledge base..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isLoading}
          rows={1}
          id="chat-input"
        />
        <button
          className="chat-send-btn"
          onClick={handleSend}
          disabled={!message.trim() || isLoading}
          id="send-button"
        >
          <IoSend size={18} />
        </button>
      </div>
      <p className="chat-input-hint">
        Press <kbd>Enter</kbd> to send, <kbd>Shift + Enter</kbd> for new line
      </p>

      <style>{`
        .chat-input-container {
          padding: 16px 24px 20px;
          border-top: 1px solid var(--glass-border);
          background: linear-gradient(to top, var(--bg-secondary), transparent);
        }

        .chat-input-wrapper {
          display: flex;
          align-items: flex-end;
          gap: 8px;
          padding: 8px 8px 8px 16px;
          border-radius: var(--radius-xl);
          animation: pulse-glow 3s ease-in-out infinite;
        }

        .chat-input-field {
          flex: 1;
          background: none;
          border: none;
          outline: none;
          color: var(--text-primary);
          font-family: 'Inter', sans-serif;
          font-size: 14px;
          line-height: 1.5;
          resize: none;
          padding: 8px 0;
          max-height: 120px;
        }

        .chat-input-field::placeholder {
          color: var(--text-muted);
        }

        .chat-input-field:disabled {
          opacity: 0.5;
        }

        .chat-send-btn {
          width: 40px;
          height: 40px;
          border-radius: var(--radius-md);
          background: linear-gradient(135deg, var(--primary-600), var(--primary-500));
          color: white;
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          transition: all 0.2s ease;
        }

        .chat-send-btn:hover:not(:disabled) {
          background: linear-gradient(135deg, var(--primary-500), var(--primary-400));
          box-shadow: 0 4px 16px rgba(124, 92, 252, 0.4);
          transform: scale(1.05);
        }

        .chat-send-btn:disabled {
          opacity: 0.3;
          cursor: not-allowed;
        }

        .chat-input-hint {
          text-align: center;
          font-size: 11px;
          color: var(--text-muted);
          margin-top: 8px;
        }

        .chat-input-hint kbd {
          background: var(--bg-tertiary);
          padding: 1px 6px;
          border-radius: 4px;
          font-size: 10px;
          font-family: inherit;
          border: 1px solid var(--glass-border);
        }
      `}</style>
    </div>
  );
}
