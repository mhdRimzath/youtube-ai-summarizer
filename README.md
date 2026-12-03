# ClipBrief — YouTube AI Summarizer

ClipBrief extracts timestamped captions from YouTube videos and uses Google Gemini to create English and Tamil summaries, key points, topics, concepts, and a five-question quiz. The React frontend also provides transcript tools and a feedback form.

## Stack

- **Frontend:** React, Vite, Tailwind CSS
- **Backend:** FastAPI, Uvicorn, `youtube-transcript-api`, Google Gemini
- **Feedback:** Web3Forms

## Repository layout

```text
backend/
  app/                 FastAPI application
  tests/               Backend tests
  .env.example         Backend environment template
  requirements.txt
frontend/
  src/                 React application
  .env.example         Frontend environment template
  vercel.json          Vercel deployment configuration
  package.json
render.yaml            Render backend Blueprint
```

## Local installation

You need Python 3.10 or later and Node.js 20.19+ or 22.12+.

### 1. Configure and run the backend

From the repository root, create a virtual environment and install dependencies:

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
Copy-Item .env.example .env
```

On macOS/Linux, create and activate the environment with:

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
pip install -r requirements.txt
cp .env.example .env
```

Set `GEMINI_API_KEY` in `backend/.env`, then start the API:

```bash
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

The backend is available at `http://127.0.0.1:8000`. Health check: `/health`; API docs: `/docs`.

### 2. Configure and run the frontend

In another terminal:

```powershell
cd frontend
npm ci
Copy-Item .env.example .env.local
npm run dev
```

On macOS/Linux, replace the copy command with `cp .env.example .env.local`.

The frontend is available at `http://localhost:5173`. The example environment file points directly to the local backend; if `VITE_API_BASE_URL` is unset, Vite proxies relative `/api` requests to it.

## Environment variables

### Backend (`backend/.env`)

Start with `backend/.env.example`. The Gemini key must remain on the backend; do not add it to frontend variables.

| Variable | Required | Purpose |
| --- | --- | --- |
| `GEMINI_API_KEY` | Yes for AI summaries and quizzes | Google AI Studio API key |
| `ALLOWED_ORIGINS` | For production | Comma-separated frontend origins allowed by CORS |
| `APP_NAME` | No | API display name |
| `APP_VERSION` | No | API version |
| `ENVIRONMENT` | No | Environment label |
| `GEMINI_MODEL` | No | Gemini model; defaults to `gemini-3.5-flash-lite` |
| `GEMINI_FALLBACK_MODELS` | No | Comma-separated fallback model names |
| `GEMINI_MAX_RETRIES` | No | Gemini retry limit |
| `GEMINI_CHUNK_CHARS` | No | Transcript chunk size |
| `GEMINI_CHUNK_OVERLAP_SEGMENTS` | No | Transcript overlap between chunks |

`ALLOWED_ORIGINS` must contain exact origins (scheme and hostname, without a path or trailing slash), for example:

```text
ALLOWED_ORIGINS=https://clipbrief.vercel.app,https://www.example.com
```

### Frontend (`frontend/.env.local`)

Start with `frontend/.env.example`.

| Variable | Required | Purpose |
| --- | --- | --- |
| `VITE_API_BASE_URL` | Yes for a deployed frontend | Backend API base URL, including `/api`, e.g. `https://clipbrief-api.onrender.com/api` |
| `VITE_WEB3FORMS_ACCESS_KEY` | Optional | Web3Forms public access key for the feedback form |

Vite embeds `VITE_*` values into the built client. The Web3Forms access key is intended for browser use; never put the Gemini API key or other backend secrets in a `VITE_*` variable.

## Tests and build

Run backend tests from `backend/` with the virtual environment active:

```bash
python -m unittest discover -s tests
```

Build the frontend from `frontend/`:

```bash
npm ci
npm run build
```

## Deployment

### Backend on Render

1. Push the repository to GitHub and create a Render **Blueprint** for it. The root-level `render.yaml` defines the service and sets its root directory to `backend`.
2. Provide the prompted secrets/settings in Render:
   - `GEMINI_API_KEY`: your Google AI Studio key.
   - `ALLOWED_ORIGINS`: the exact production Vercel origin, such as `https://clipbrief.vercel.app`. Add each additional production/custom origin as a comma-separated value.
3. Deploy and confirm the service health check passes at `/health`. Copy the service URL, for example `https://clipbrief-api.onrender.com`.

The Render service uses `pip install -r requirements.txt` to build and runs Uvicorn on Render's assigned `$PORT`.

### Frontend on Vercel

1. Import the same GitHub repository into Vercel and set **Root Directory** to `frontend`.
2. Add these Project Environment Variables for the Production environment:
   - `VITE_API_BASE_URL=https://<your-render-service>.onrender.com/api`
   - `VITE_WEB3FORMS_ACCESS_KEY=<your-web3forms-public-access-key>` if enabling the feedback form.
3. Deploy or redeploy after setting the variables.

`frontend/vercel.json` configures the Vite build output and SPA fallback. The frontend's API URL is selected at build time, so update the Vercel variable and rebuild whenever the Render URL changes. Do not configure `GEMINI_API_KEY` in Vercel.

For Vercel preview deployments, add each preview origin you intend to use to the Render `ALLOWED_ORIGINS` value. CORS origins are exact; a wildcard `*.vercel.app` is not accepted by this setting.
