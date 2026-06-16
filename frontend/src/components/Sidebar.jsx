/**
 * Sidebar navigation component.
 * Switches between Chat and Admin views.
 */

import { NavLink } from 'react-router-dom';
import { IoChatbubblesOutline, IoSettingsOutline, IoSparkles } from 'react-icons/io5';
import { HiOutlineDocumentText } from 'react-icons/hi';

export default function Sidebar() {
  const navItems = [
    { to: '/', icon: <IoChatbubblesOutline size={22} />, label: 'Chat' },
    { to: '/admin', icon: <HiOutlineDocumentText size={22} />, label: 'Knowledge Base' },
  ];

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">
          <IoSparkles size={24} />
        </div>
        <div className="sidebar-logo-text">
          <span className="sidebar-title">RAG Bot</span>
          <span className="sidebar-subtitle">AI Knowledge Assistant</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `sidebar-nav-item ${isActive ? 'sidebar-nav-item--active' : ''}`
            }
          >
            <span className="sidebar-nav-icon">{item.icon}</span>
            <span className="sidebar-nav-label">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="sidebar-footer">
        <div className="sidebar-status">
          <span className="sidebar-status-dot"></span>
          <span className="sidebar-status-text">System Online</span>
        </div>
      </div>

      <style>{`
        .sidebar {
          width: 260px;
          min-width: 260px;
          height: 100vh;
          background: var(--bg-secondary);
          border-right: 1px solid var(--glass-border);
          display: flex;
          flex-direction: column;
          padding: 20px 12px;
        }

        .sidebar-logo {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 8px 12px 24px;
          border-bottom: 1px solid rgba(124, 92, 252, 0.1);
          margin-bottom: 20px;
        }

        .sidebar-logo-icon {
          width: 44px;
          height: 44px;
          background: linear-gradient(135deg, var(--primary-600), var(--accent-500));
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          flex-shrink: 0;
        }

        .sidebar-logo-text {
          display: flex;
          flex-direction: column;
        }

        .sidebar-title {
          font-size: 18px;
          font-weight: 700;
          background: linear-gradient(135deg, var(--primary-300), var(--accent-400));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .sidebar-subtitle {
          font-size: 11px;
          color: var(--text-muted);
          font-weight: 400;
          letter-spacing: 0.02em;
        }

        .sidebar-nav {
          display: flex;
          flex-direction: column;
          gap: 4px;
          flex: 1;
        }

        .sidebar-nav-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
          border-radius: var(--radius-md);
          color: var(--text-secondary);
          text-decoration: none;
          font-weight: 500;
          font-size: 14px;
          transition: all 0.2s ease;
        }

        .sidebar-nav-item:hover {
          background: rgba(124, 92, 252, 0.08);
          color: var(--text-primary);
        }

        .sidebar-nav-item--active {
          background: rgba(124, 92, 252, 0.15);
          color: var(--primary-300);
          border: 1px solid rgba(124, 92, 252, 0.2);
        }

        .sidebar-nav-item--active .sidebar-nav-icon {
          color: var(--primary-400);
        }

        .sidebar-footer {
          padding-top: 16px;
          border-top: 1px solid rgba(124, 92, 252, 0.1);
        }

        .sidebar-status {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 12px;
        }

        .sidebar-status-dot {
          width: 8px;
          height: 8px;
          background: var(--success);
          border-radius: 50%;
          animation: pulse-glow 2s ease-in-out infinite;
          box-shadow: 0 0 8px rgba(16, 185, 129, 0.4);
        }

        .sidebar-status-text {
          font-size: 12px;
          color: var(--text-muted);
        }
      `}</style>
    </aside>
  );
}
