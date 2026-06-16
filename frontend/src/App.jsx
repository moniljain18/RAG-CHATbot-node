/**
 * App.jsx — Root application component with routing.
 *
 * Layout: Sidebar (fixed left) + Content (right, fills remaining space)
 * Routes:
 *   / → ChatPage (user-facing chat)
 *   /admin → AdminPage (knowledge base management)
 */

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import ChatPage from './pages/ChatPage';
import AdminPage from './pages/AdminPage';

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-layout bg-gradient-mesh">
        <Sidebar />
        <main className="app-content">
          <Routes>
            <Route path="/" element={<ChatPage />} />
            <Route path="/admin" element={<AdminPage />} />
          </Routes>
        </main>
      </div>

      <style>{`
        .app-layout {
          display: flex;
          min-height: 100vh;
          width: 100%;
        }

        .app-content {
          flex: 1;
          display: flex;
          overflow: hidden;
        }
      `}</style>
    </BrowserRouter>
  );
}
