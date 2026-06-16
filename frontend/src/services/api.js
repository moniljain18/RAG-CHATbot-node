/**
 * API service — all HTTP calls to the backend.
 *
 * Centralized here so components don't have hardcoded URLs.
 * Uses axios for clean error handling and interceptors.
 */

import axios from 'axios';

// Base URL — in dev, Vite proxies /api to localhost:8000
const API = axios.create({
  baseURL: '/api',
  timeout: 30000, // 30s timeout (LLM can take a few seconds)
  headers: {
    'Content-Type': 'application/json',
  },
});

// ===== Chat Endpoints =====

/**
 * Send a message to the chatbot.
 * @param {string} message - User's message
 * @param {string} sessionId - Session ID for conversation tracking
 * @returns {Promise<{response, intent, sources, session_id}>}
 */
export const sendMessage = async (message, sessionId = 'default') => {
  const res = await API.post('/chat', { message, session_id: sessionId });
  return res.data;
};

/**
 * Get chat history for a session.
 * @param {string} sessionId
 * @returns {Promise<{messages, session_id}>}
 */
export const getChatHistory = async (sessionId = 'default') => {
  const res = await API.get(`/chat/history/${sessionId}`);
  return res.data;
};

// ===== Admin Endpoints =====

/**
 * Upload a file to the knowledge base.
 * @param {File} file - The file to upload
 * @param {function} onProgress - Progress callback (0-100)
 * @returns {Promise<{message, document_id, filename, chunk_count}>}
 */
export const uploadDocument = async (file, onProgress) => {
  const formData = new FormData();
  formData.append('file', file);

  const res = await API.post('/admin/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 120000, // 2 min for large files
    onUploadProgress: (e) => {
      if (onProgress && e.total) {
        onProgress(Math.round((e.loaded * 100) / e.total));
      }
    },
  });

  return res.data;
};

/**
 * Get all uploaded documents.
 * @returns {Promise<{documents, total}>}
 */
export const getDocuments = async () => {
  const res = await API.get('/admin/documents');
  return res.data;
};

/**
 * Delete a document from the knowledge base.
 * @param {number} docId
 * @returns {Promise<{message, deleted}>}
 */
export const deleteDocument = async (docId) => {
  const res = await API.delete(`/admin/documents/${docId}`);
  return res.data;
};

/**
 * Get admin dashboard statistics.
 * @returns {Promise<{total_documents, total_chunks, total_messages}>}
 */
export const getStats = async () => {
  const res = await API.get('/admin/stats');
  return res.data;
};

export default API;
