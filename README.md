# 🤖 RAG Chatbot — AI Knowledge Assistant

A lightweight, robust **Retrieval-Augmented Generation (RAG)** chatbot with an admin portal for knowledge base management. Built entirely in JavaScript with **Node.js, Express, React, Vite, and Groq's Llama 3.3 70B**.

## 🏗 Architecture

```
User Question → TF-IDF Vector Search (Natural.js) → LLM (Groq) → Answer
```

**Key Concept**: Instead of the LLM making up answers, it first retrieves relevant document chunks from the uploaded documents using TF-IDF text matching. It then generates answers ONLY from that context. This prevents hallucination and ensures accuracy.

## 🛠 Tech Stack

| Layer | Technology | Why |
|-------|-----------|-----|
| LLM | Groq API (Llama 3.3 70B) | Free tier, blazing fast, OpenAI-compatible |
| Retrieval | TF-IDF (`natural` package) | Runs locally, zero ML model downloads, fast & lightweight |
| Backend | Node.js + Express | Fast, easy to install via npm, no complex python venvs |
| Frontend | React + Vite + Tailwind CSS | Fast dev, modern UI |
| Database | SQLite (`better-sqlite3`) | Zero setup, stores chat history & metadata |

## 📁 Project Structure

```
RAG_CHATBOT/
├── server/                   # Node.js Backend
│   ├── index.js              # Express app, TF-IDF logic, API routes
│   ├── package.json          # Node dependencies
│   ├── rag_chatbot.db        # SQLite database (auto-generated)
│   ├── chunks_store.json     # TF-IDF chunk storage (auto-generated)
│   └── uploads/              # Uploaded document files
├── frontend/                 # React Frontend
│   ├── src/
│   │   ├── pages/ChatPage.jsx    # Chat interface
│   │   ├── pages/AdminPage.jsx   # Admin dashboard
│   │   ├── components/           # Reusable UI components
│   │   └── services/api.js       # Backend API calls
│   ├── vite.config.js        # Vite config with API proxy
│   └── package.json          # Frontend dependencies
├── sample_docs/              # Demo documents for testing
├── .env                      # API keys (Groq, Ports, etc)
└── README.md
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Free Groq API key ([console.groq.com](https://console.groq.com))

### 1. Configure
Ensure your `.env` file in the root folder contains your Groq API key:
```env
GROQ_API_KEY=gsk_your_api_key_here
MODEL_NAME=llama-3.3-70b-versatile
BACKEND_PORT=8000
FRONTEND_URL=http://localhost:5173
```

### 2. Start the Backend (Server)
Open a terminal and run:
```bash
cd server
npm install
node index.js
```
The backend will run on `http://localhost:8000`

### 3. Start the Frontend (UI)
Open a **second** terminal and run:
```bash
cd frontend
npm install
npm run dev
```
The frontend will run on `http://localhost:5173`

### 4. How to Test for HR Demo
1. Open `http://localhost:5173` in your browser.
2. Click the **Knowledge Base** icon in the sidebar.
3. Upload a sample document from the `sample_docs/` folder.
4. Go back to the **Chat** tab.
5. Ask a question about the document! The AI will search the document and answer conversationally.

## 🔄 How RAG Works Here (For HR/Presentation)

1. **Upload**: You upload a PDF/Markdown file. The Node server extracts the text and splits it into small paragraphs (chunks).
2. **Index**: The paragraphs are stored in a TF-IDF search index. This is a fast, mathematical way to map text without needing heavy AI models locally.
3. **Query**: A user asks a question. The system searches the TF-IDF index for paragraphs that match the keywords of the question.
4. **Answer Generation**: The top matching paragraphs are sent to the Groq LLM along with the user's question and strict instructions: "Answer the user using only this context. If the answer isn't here, say you don't know."
5. **Result**: The AI returns a perfectly accurate, human-like answer based solely on company documents!

## 📝 License

MIT
