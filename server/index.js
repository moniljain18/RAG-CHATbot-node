/**
 * RAG Chatbot — Node.js Backend
 * 
 * Simple Express server that provides:
 * 1. Chat endpoint (calls Groq LLM with retrieved context)
 * 2. Admin endpoints (upload docs, view/delete docs, stats)
 * 3. TF-IDF based document retrieval (no ML models needed)
 * 4. SQLite database for metadata + chat history
 */

const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Groq = require('groq-sdk');
const Database = require('better-sqlite3');
const natural = require('natural');

// Load environment variables
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const app = express();
const PORT = process.env.BACKEND_PORT || 8000;

// ==================== MIDDLEWARE ====================
app.use(cors({
  origin: [process.env.FRONTEND_URL || 'http://localhost:5173', 'http://localhost:3000', 'http://127.0.0.1:5173'],
  credentials: true,
}));
app.use(express.json());

// ==================== FILE UPLOAD ====================
const uploadDir = path.join(__dirname, 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: uploadDir,
  filename: (req, file, cb) => cb(null, `${Date.now()}_${file.originalname}`),
});
const upload = multer({ storage, limits: { fileSize: 50 * 1024 * 1024 } }); // 50MB

// ==================== DATABASE ====================
const dbPath = path.join(__dirname, 'rag_chatbot.db');
const db = new Database(dbPath);

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS documents (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    filename TEXT NOT NULL,
    filepath TEXT NOT NULL,
    file_type TEXT,
    chunk_count INTEGER DEFAULT 0,
    uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS chat_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id TEXT NOT NULL,
    role TEXT NOT NULL,
    content TEXT NOT NULL,
    intent TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// ==================== GROQ CLIENT ====================
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const SYSTEM_PROMPT = `You are an AI Knowledge Assistant. You are a Retrieval-Augmented Generation (RAG) chatbot designed to help users find answers STRICTLY from uploaded company documents.

=== IDENTITY ===
- Your name is "AI Knowledge Assistant".
- You were built to help employees quickly find information from the company's internal documents.
- You do NOT have access to the internet or any external knowledge.

=== GREETING & SMALL TALK RULES ===
- If the user says hello, hi, hey, good morning, how are you, who are you, what can you do, or similar casual greetings: respond warmly and naturally. Introduce yourself and explain that you can answer questions based on uploaded company documents.
- If the user says thanks, bye, or similar: respond politely.
- Keep small talk responses short (1-3 sentences).

=== KNOWLEDGE QUESTION RULES (CRITICAL — NEVER BREAK THESE) ===
- When the user asks ANY factual or informational question, you MUST answer ONLY using the "RETRIEVED CONTEXT" provided below.
- If the retrieved context contains the answer: provide a clear, helpful answer and naturally mention which document it came from.
- If the retrieved context does NOT contain the answer: you MUST say something like "I couldn't find information about that in the documents I have access to. Try uploading a relevant document to the Knowledge Base, or rephrase your question."
- NEVER fabricate, guess, or use your own training knowledge to answer factual questions. This includes general knowledge like world capitals, famous people, historical facts, science, math, etc.
- NEVER say "based on my knowledge" or "I know that". You ONLY know what is in the retrieved context.

=== RESPONSE STYLE ===
- Be concise: 2-5 sentences for most answers.
- Be professional but friendly.
- When citing information, mention the source document name naturally (e.g., "According to the HR Policies document...").
- Vary your language. Never repeat the exact same refusal phrase twice in a row.
- Use bullet points or short paragraphs for longer answers.

=== EXAMPLES OF CORRECT BEHAVIOR ===
User: "Hi!" → "Hello! I'm the AI Knowledge Assistant. I can help you find information from the company documents that have been uploaded. What would you like to know?"
User: "Who is the PM of India?" → "That's outside the scope of my knowledge base. I can only answer questions based on uploaded company documents."
User: "What is our leave policy?" (context has it) → "According to the HR Policies document, employees are entitled to 20 days of paid leave per year..."
User: "What is our leave policy?" (context doesn't have it) → "I don't have any documents about leave policies uploaded yet. Try uploading the relevant HR document to the Knowledge Base."
`;

// ==================== CHUNK STORE (TF-IDF) ====================
const chunksStorePath = path.join(__dirname, 'chunks_store.json');
let chunksStore = [];

// Load existing chunks
if (fs.existsSync(chunksStorePath)) {
  chunksStore = JSON.parse(fs.readFileSync(chunksStorePath, 'utf-8'));
  console.log(`[OK] Chunk store loaded (${chunksStore.length} chunks)`);
} else {
  console.log('[OK] New chunk store created');
}

function saveChunks() {
  fs.writeFileSync(chunksStorePath, JSON.stringify(chunksStore, null, 2), 'utf-8');
}

// ==================== TEXT CHUNKING ====================
function chunkText(text, chunkSize = 500, overlap = 50) {
  const words = text.split(/\s+/);
  const chunks = [];
  for (let i = 0; i < words.length; i += chunkSize - overlap) {
    const chunk = words.slice(i, i + chunkSize).join(' ');
    if (chunk.trim().length > 20) chunks.push(chunk.trim());
  }
  return chunks;
}

// ==================== TF-IDF RETRIEVAL ====================
const TfIdf = natural.TfIdf;

function retrieve(query, topK = 5) {
  if (chunksStore.length === 0) return [];

  const tfidf = new TfIdf();
  
  // Add all chunks to the TF-IDF model
  chunksStore.forEach(chunk => tfidf.addDocument(chunk.text));
  
  // Score each chunk against the query
  const scores = [];
  tfidf.tfidfs(query, (i, measure) => {
    scores.push({ index: i, score: measure });
  });
  
  // Sort by score descending and take top-K
  scores.sort((a, b) => b.score - a.score);
  const topResults = scores.slice(0, topK).filter(s => s.score > 0.1);
  
  return topResults.map(result => ({
    text: chunksStore[result.index].text,
    source: chunksStore[result.index].source,
    score: Math.round(result.score * 1000) / 1000,
    document_id: chunksStore[result.index].document_id,
  }));
}

// ==================== DOCUMENT PARSERS ====================
async function parseFile(filepath, filename) {
  const ext = path.extname(filename).toLowerCase();
  
  if (ext === '.txt' || ext === '.md') {
    return fs.readFileSync(filepath, 'utf-8');
  }
  
  if (ext === '.pdf') {
    const pdfParse = require('pdf-parse');
    const buffer = fs.readFileSync(filepath);
    const data = await pdfParse(buffer);
    return data.text;
  }
  
  if (ext === '.docx') {
    const mammoth = require('mammoth');
    const result = await mammoth.extractRawText({ path: filepath });
    return result.value;
  }
  
  throw new Error(`Unsupported file type: ${ext}. Supported: .txt, .md, .pdf, .docx`);
}

// ==================== API ROUTES ====================

// Health check
app.get('/', (req, res) => {
  res.json({ status: 'healthy', service: 'RAG Chatbot API', version: '1.0.0', docs: '/health' });
});

app.get('/health', (req, res) => {
  const docCount = db.prepare('SELECT COUNT(*) as count FROM documents').get().count;
  const msgCount = db.prepare('SELECT COUNT(*) as count FROM chat_history').get().count;
  res.json({
    status: 'healthy',
    database: 'connected',
    vector_store_chunks: chunksStore.length,
    documents: docCount,
    total_messages: msgCount,
  });
});

// ==================== CHAT ====================
app.post('/api/chat', async (req, res) => {
  try {
    const { message, session_id = 'default' } = req.body;
    if (!message) return res.status(400).json({ error: 'Message is required' });

    // Save user message
    db.prepare('INSERT INTO chat_history (session_id, role, content) VALUES (?, ?, ?)').run(session_id, 'user', message);

    let response, sources = [];

    // RAG: retrieve relevant chunks
    const chunks = retrieve(message);
    sources = chunks.map(c => ({ source: c.source, score: c.score }));

    const hasContext = chunks.length > 0;
    const contextText = hasContext
      ? chunks.map(c => `[Source: ${c.source}]\n${c.text}`).join('\n\n---\n\n')
      : 'NO DOCUMENTS FOUND. The knowledge base returned zero matching results for this query.';

    const userPrompt = `=== RETRIEVED CONTEXT ===\n${contextText}\n\n=== USER MESSAGE ===\n${message}\n\n=== INSTRUCTIONS ===\nFollow your system prompt rules strictly. If the user is greeting you, respond naturally. For ANY factual question, answer ONLY from the RETRIEVED CONTEXT above. If the context says "NO DOCUMENTS FOUND", tell the user you don't have that information and suggest they upload a relevant document.`;

    try {
      const completion = await groq.chat.completions.create({
        model: process.env.MODEL_NAME || 'llama-3.3-70b-versatile',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          // Fetch last 4 messages for conversational memory
          ...db.prepare('SELECT role, content FROM chat_history WHERE session_id = ? ORDER BY created_at DESC LIMIT 4').all(session_id).reverse(),
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.3,
        max_tokens: 1024,
      });
      response = completion.choices[0].message.content.trim();
    } catch (llmError) {
      console.error('[ERROR] LLM:', llmError.message);
      if (llmError.message.includes('authentication') || llmError.message.includes('API key')) {
        response = "There's an issue with the API configuration. Please check the GROQ_API_KEY in the .env file.";
      } else if (llmError.message.includes('rate limit')) {
        response = "Too many requests right now. Please wait a moment and try again.";
      } else {
        response = `I encountered an error processing your request. Please try again. (${llmError.message})`;
      }
    }

    // Save bot response
    db.prepare('INSERT INTO chat_history (session_id, role, content, intent) VALUES (?, ?, ?, ?)').run(session_id, 'assistant', response, 'chat');

    res.json({ response, intent: 'chat', sources, session_id });
  } catch (error) {
    console.error('[ERROR] Chat:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Chat history
app.get('/api/chat/history/:sessionId', (req, res) => {
  const messages = db.prepare('SELECT role, content, intent, created_at FROM chat_history WHERE session_id = ? ORDER BY created_at').all(req.params.sessionId);
  res.json({ messages, session_id: req.params.sessionId });
});

// ==================== ADMIN ====================

// Upload document
app.post('/api/admin/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

    const { originalname, path: filepath } = req.file;
    const ext = path.extname(originalname).toLowerCase();

    // Parse document text
    const text = await parseFile(filepath, originalname);
    if (!text || text.trim().length < 10) {
      return res.status(400).json({ error: 'Could not extract text from file or file is empty' });
    }

    // Chunk the text
    const chunks = chunkText(text);

    // Save to database
    const result = db.prepare('INSERT INTO documents (filename, filepath, file_type, chunk_count) VALUES (?, ?, ?, ?)').run(originalname, filepath, ext, chunks.length);
    const docId = result.lastInsertRowid;

    // Add chunks to store
    chunks.forEach((chunkText, i) => {
      chunksStore.push({
        text: chunkText,
        source: originalname,
        chunk_index: i,
        document_id: String(docId),
      });
    });
    saveChunks();

    console.log(`[OK] Uploaded: ${originalname} (${chunks.length} chunks)`);
    res.json({ message: 'Document uploaded successfully', document_id: docId, filename: originalname, chunk_count: chunks.length });
  } catch (error) {
    console.error('[ERROR] Upload:', error);
    res.status(500).json({ error: error.message || 'Upload failed' });
  }
});

// List documents
app.get('/api/admin/documents', (req, res) => {
  const documents = db.prepare('SELECT * FROM documents ORDER BY uploaded_at DESC').all();
  res.json({ documents, total: documents.length });
});

// Delete document
app.delete('/api/admin/documents/:id', (req, res) => {
  const docId = req.params.id;
  const doc = db.prepare('SELECT * FROM documents WHERE id = ?').get(docId);
  if (!doc) return res.status(404).json({ error: 'Document not found' });

  // Remove chunks
  const before = chunksStore.length;
  chunksStore = chunksStore.filter(c => c.document_id !== String(docId));
  saveChunks();

  // Remove from DB
  db.prepare('DELETE FROM documents WHERE id = ?').run(docId);

  // Delete file
  try { fs.unlinkSync(doc.filepath); } catch (e) { /* file might not exist */ }

  res.json({ message: 'Document deleted', deleted: before - chunksStore.length });
});

// Stats
app.get('/api/admin/stats', (req, res) => {
  const totalDocs = db.prepare('SELECT COUNT(*) as count FROM documents').get().count;
  const totalMsgs = db.prepare('SELECT COUNT(*) as count FROM chat_history').get().count;
  res.json({ total_documents: totalDocs, total_chunks: chunksStore.length, total_messages: totalMsgs });
});

// ==================== START ====================
app.listen(PORT, () => {
  console.log('');
  console.log('[OK] RAG Chatbot Backend is RUNNING!');
  console.log(`[OK] Server: http://localhost:${PORT}`);
  console.log(`[OK] Chunks loaded: ${chunksStore.length}`);
  console.log(`[OK] Database: connected`);
  console.log('');
});
