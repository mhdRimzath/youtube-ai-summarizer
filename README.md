# ClipBrief – YouTube AI Summarizer

**ClipBrief** is a full-stack web application that extracts transcripts from YouTube videos and generates concise AI-powered summaries using Google's Gemini API.

> **Current Status:** Initial project scaffolding and configuration complete. Core summarization features will be built next.

---

## Tech Stack

- **Frontend:** React, Vite, JavaScript, Tailwind CSS, Axios
- **Backend:** Python, FastAPI, Uvicorn, `youtube-transcript-api`, `google-genai`

---

## Project Structure

```text
youtube-ai-summarizer/
├── backend/
│   ├── app/
│   │   ├── core/          # App settings & environment configuration
│   │   ├── routes/        # FastAPI route handlers (health check, future API routes)
│   │   ├── services/      # Business logic (transcript & Gemini services)
│   │   └── main.py        # FastAPI entry point & CORS setup
│   ├── .env.example       # Backend environment variables template
│   └── requirements.txt   # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── api/           # Pre-configured Axios client
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/         # Page-level React components
│   │   ├── App.jsx        # Root React component
│   │   ├── index.css      # Tailwind CSS entry point
│   │   └── main.jsx       # React DOM entry point
│   ├── .env.example       # Frontend environment variables template
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

---

## Getting Started

### 1. Backend Setup (FastAPI)

Navigate to the `backend` folder, activate the virtual environment, and configure your `.env` file:

```bash
cd backend
```

**Windows (PowerShell):**
```powershell
.\venv\Scripts\Activate.ps1
```

**macOS / Linux:**
```bash
source venv/bin/activate
```

Copy the example environment file and add your Gemini API key:
```bash
cp .env.example .env
```

Start the FastAPI development server:
```bash
uvicorn app.main:app --reload
```

- API base URL: `http://127.0.0.1:8000`
- Interactive Swagger docs: `http://127.0.0.1:8000/docs`
- Health check endpoint: `http://127.0.0.1:8000/api/health`

---

### 2. Frontend Setup (React + Vite)

Open a new terminal, navigate to the `frontend` folder, and copy `.env.example` to `.env`:

```bash
cd frontend
cp .env.example .env
```

Start the Vite development server:
```bash
npm run dev
```

- Frontend URL: `http://localhost:5173`
