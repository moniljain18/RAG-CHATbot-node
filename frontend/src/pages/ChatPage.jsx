/**
 * Chat Page — main user-facing chat interface.
 *
 * Features:
 * - Real-time chat with the RAG bot
 * - Typing indicator while waiting for response
 * - Auto-scroll to latest message
 * - Source references expandable on each answer
 * - Welcome message on first load
 */

import { useState, useRef, useEffect } from 'react';
import ChatMessage from '../components/ChatMessage';
import ChatInput from '../components/ChatInput';
import { sendMessage, getChatHistory } from '../services/api';
import { IoSparkles, IoDocumentTextOutline, IoChatbubblesOutline, IoShieldCheckmarkOutline } from 'react-icons/io5';

export default function ChatPage() {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  
  // Persist session ID across refreshes
  const sessionId = useRef(
    localStorage.getItem('rag_session_id') || `session_${Date.now()}`
  );
  useEffect(() => {
    localStorage.setItem('rag_session_id', sessionId.current);
  }, []);

  // Load chat history from backend on mount
  useEffect(() => {
    async function loadHistory() {
      try {
        const data = await getChatHistory(sessionId.current);
        if (data.messages && data.messages.length > 0) {
          const restored = data.messages.map((msg) => ({
            role: msg.role,
            content: msg.content,
            sources: [],
            intent: msg.intent || 'chat',
            timestamp: new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          }));
          setMessages(restored);
        }
      } catch (e) {
        // Backend not available yet, no problem
      }
    }
    loadHistory();
  }, []);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSend = async (text) => {
    // Add user message
    const userMsg = {
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const response = await sendMessage(text, sessionId.current);

      const botMsg = {
        role: 'assistant',
        content: response.response,
        sources: response.sources || [],
        intent: response.intent,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch (error) {
      const errMsg = {
        role: 'assistant',
        content: '⚠️ Sorry, I encountered an error. Please make sure the backend server is running and try again.',
        sources: [],
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const showWelcome = messages.length === 0;

  return (
    <div className="chat-page">
      {/* Header */}
      <div className="chat-header glass-card">
        <div className="chat-header-info">
          <h1 className="chat-header-title">AI Knowledge Assistant</h1>
          <p className="chat-header-subtitle">
            Ask me anything about your uploaded documents
          </p>
        </div>
        <div className="chat-header-status">
          <span className="badge badge-success">Online</span>
        </div>
      </div>

      {/* Messages area */}
      <div className="chat-messages">
        {showWelcome && (
          <div className="chat-welcome animate-fade-in-up">
            <div className="chat-welcome-icon">
              <IoSparkles size={40} />
            </div>
            <h2>Welcome to RAG Bot</h2>
            <p>I'm your AI-powered knowledge assistant. Ask me questions about your uploaded documents and I'll find the answers for you.</p>

            <div className="chat-welcome-cards">
              <div className="chat-welcome-card glass-card glass-card-hover">
                <IoDocumentTextOutline size={24} />
                <span>Upload PDFs, Word docs, or Markdown files</span>
              </div>
              <div className="chat-welcome-card glass-card glass-card-hover">
                <IoChatbubblesOutline size={24} />
                <span>Ask natural language questions</span>
              </div>
              <div className="chat-welcome-card glass-card glass-card-hover">
                <IoShieldCheckmarkOutline size={24} />
                <span>Get answers backed by source references</span>
              </div>
            </div>

            <div className="chat-welcome-suggestions">
              <p className="chat-welcome-try">Try asking:</p>
              <div className="chat-welcome-chips">
                {[
                  "What is this company about?",
                  "Who is the CEO?",
                  "What were Q3 sales figures?",
                ].map((suggestion, i) => (
                  <button
                    key={i}
                    className="chat-suggestion-chip"
                    onClick={() => handleSend(suggestion)}
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <ChatMessage key={i} message={msg} />
        ))}

        {isLoading && (
          <div className="chat-message chat-message--bot animate-fade-in-up">
            <div className="chat-avatar chat-avatar--bot">
              <IoSparkles size={18} />
            </div>
            <div className="chat-bubble chat-bubble--bot">
              <div className="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <ChatInput onSend={handleSend} isLoading={isLoading} />

      <style>{`
        .chat-page {
          flex: 1;
          display: flex;
          flex-direction: column;
          height: 100vh;
          overflow: hidden;
        }

        .chat-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px 24px;
          border-radius: 0;
          border-bottom: 1px solid var(--glass-border);
          border-top: none;
          border-left: none;
          border-right: none;
          flex-shrink: 0;
        }

        .chat-header-title {
          font-size: 18px;
          font-weight: 700;
          background: linear-gradient(135deg, var(--text-primary), var(--primary-300));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .chat-header-subtitle {
          font-size: 12px;
          color: var(--text-muted);
          margin-top: 2px;
        }

        .chat-messages {
          flex: 1;
          overflow-y: auto;
          padding: 24px;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        /* Welcome screen */
        .chat-welcome {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          padding: 48px 24px;
          margin: auto 0;
        }

        .chat-welcome-icon {
          width: 80px;
          height: 80px;
          background: linear-gradient(135deg, var(--primary-600), var(--accent-500));
          border-radius: var(--radius-xl);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          margin-bottom: 20px;
          box-shadow: 0 8px 32px rgba(124, 92, 252, 0.3);
        }

        .chat-welcome h2 {
          font-size: 28px;
          font-weight: 800;
          background: linear-gradient(135deg, var(--text-primary), var(--primary-300));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          margin-bottom: 8px;
        }

        .chat-welcome > p {
          font-size: 14px;
          color: var(--text-secondary);
          max-width: 480px;
          line-height: 1.6;
        }

        .chat-welcome-cards {
          display: flex;
          gap: 12px;
          margin-top: 32px;
          flex-wrap: wrap;
          justify-content: center;
        }

        .chat-welcome-card {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 14px 20px;
          font-size: 13px;
          color: var(--text-secondary);
          max-width: 280px;
        }

        .chat-welcome-card svg {
          color: var(--primary-400);
          flex-shrink: 0;
        }

        .chat-welcome-suggestions {
          margin-top: 32px;
        }

        .chat-welcome-try {
          font-size: 12px;
          color: var(--text-muted);
          margin-bottom: 10px;
        }

        .chat-welcome-chips {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
          justify-content: center;
        }

        .chat-suggestion-chip {
          background: rgba(124, 92, 252, 0.1);
          border: 1px solid rgba(124, 92, 252, 0.25);
          color: var(--primary-300);
          padding: 8px 16px;
          border-radius: var(--radius-full);
          font-size: 13px;
          cursor: pointer;
          transition: all 0.2s ease;
          font-family: 'Inter', sans-serif;
        }

        .chat-suggestion-chip:hover {
          background: rgba(124, 92, 252, 0.2);
          border-color: var(--primary-400);
          transform: translateY(-1px);
        }

        /* Typing indicator inline styles */
        .chat-page .chat-avatar {
          width: 36px;
          height: 36px;
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .chat-page .chat-avatar--bot {
          background: linear-gradient(135deg, var(--accent-600), var(--accent-500));
          color: white;
        }
        .chat-page .chat-bubble--bot {
          background: var(--bg-tertiary);
          border: 1px solid var(--glass-border);
          border-radius: var(--radius-lg);
          border-bottom-left-radius: 4px;
          padding: 4px 8px;
        }
        .chat-page .chat-message--bot {
          display: flex;
          gap: 12px;
          margin-right: auto;
        }
      `}</style>
    </div>
  );
}
