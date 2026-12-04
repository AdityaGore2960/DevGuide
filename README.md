# DevGuide

An AI-powered coding documentation platform (like a small MDN / W3Schools) built with the MERN stack, LangFlow, and the OpenAI API. Visitors can browse and search coding docs, bookmark topics, and ask an AI tutor questions that automatically know which topic page the user is reading.

---

## Features

- **Browse & Read Docs:** Category sidebar, doc cards, syntax blocks, code examples with Copy button, common mistakes, and related topics.
- **Full-Text Search:** Live debounced search dropdown in the header plus a dedicated `/search?q=...` results page powered by MongoDB text indexes.
- **Authentication:** Register and log in with JWT tokens and `bcryptjs` password hashing.
- **Bookmarks:** Logged-in users can bookmark docs and view them on `/bookmarks`.
- **Admin Dashboard:** Admin users can create, edit, and delete documentation topics at `/admin`.
- **AI Coding Assistant:** Floating `Ask AI` widget that sends the current doc topic to Express, which calls LangFlow + OpenAI, with rate limiting and saved chat history for logged-in users.
- **Dark Mode:** Theme toggle (`🌙` / `☀️`) with CSS variables, system preference fallback, and `localStorage` persistence.
- **Safe Markdown & Syntax Highlighting:** `react-markdown` renders AI replies and doc content without raw HTML (preventing `<script>` injection), while `highlight.js/lib/core` registers only `javascript`, `xml`, `css`, `json`, and `bash` to keep the frontend bundle small.
- **Recently Viewed:** Tracks the latest 5 viewed docs in `localStorage` with a `Clear` button.
- **Doc Feedback:** Logged-in users can vote Yes/No (with optional comment) on any doc without duplicates; guests can view counts.
- **Progress Tracking:** Logged-in users can mark docs as completed and view category + overall progress bars on `/progress`.

---

## Architecture

```text
+-------------------+        HTTP / JSON         +------------------------+
|  React Frontend   |  <---------------------->  |  Express Backend API   |
|  (Vite, :5173)    |     VITE_API_URL           |  (Node.js, :5000)      |
+-------------------+                            +-----------+------------+
                                                             |
                                    +------------------------+------------------------+
                                    |                                                 |
                                    v                                                 v
                         +---------------------+                           +--------------------+
                         |   MongoDB / Atlas   |                           |  LangFlow (:7860)  |
                         |  (Docs, Users,      |                           |  + OpenAI API      |
                         |   Bookmarks, Chats) |                           |                    |
                         +---------------------+                           +--------------------+
```

The browser never calls LangFlow or OpenAI directly; all AI requests go through `POST /api/chat` on the Express backend.

---

## Folder Structure

```text
DevGuide/
├── backend/
│   ├── config/db.js
│   ├── controllers/        # auth, docs, chat, bookmark handlers
│   ├── middleware/         # requireLogin, requireAdmin, optionalLogin
│   ├── models/             # Doc, User, Chat schemas
│   ├── routes/             # authRoutes, docsRoutes, chatRoutes, bookmarkRoutes
│   ├── scripts/            # seed.js, makeAdmin.js
│   ├── services/           # langflowService.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── docs/
│   └── langflow_setup.md
├── frontend/
│   ├── src/
│   │   ├── components/     # Header, Sidebar, SearchBar, CodeBlock, ChatWidget, ChatMessage
│   │   ├── pages/          # Home, Category, Doc, Search, Login, Register, Bookmarks, Admin, DocForm, NotFound
│   │   ├── styles/global.css
│   │   ├── api.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
├── .gitignore
└── README.md
```

---

## Local Setup (All 3 Services)

### 1. Backend (Express + MongoDB)

```powershell
cd backend
cp .env.example .env
npm install
```

Edit `backend/.env` and fill in your values (see [Environment Variables](#environment-variables) below).

Seed the database with 12 sample docs:

```powershell
npm run seed
```

Start the backend in development mode:

```powershell
npm run dev
```

The API will run at `http://localhost:5000`.

### 2. Frontend (React + Vite)

```powershell
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

### 3. LangFlow (AI Service)

Follow [docs/langflow_setup.md](docs/langflow_setup.md) to install LangFlow in a Python virtual environment, create the `Chat Input -> Prompt -> OpenAI -> Chat Output` flow, and start it:

```powershell
langflow run
```

LangFlow runs at `http://127.0.0.1:7860`. Copy your Flow ID (and API key if enabled) into `backend/.env`.

---

## Environment Variables

### `backend/.env`

| Variable | Description | Example |
| --- | --- | --- |
| `PORT` | Port for Express server | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/devguide` |
| `JWT_SECRET` | Secret key for signing JWT tokens | `long_random_secret_string` |
| `LANGFLOW_URL` | Base URL of LangFlow service | `http://127.0.0.1:7860` |
| `LANGFLOW_FLOW_ID` | ID of your DevGuide LangFlow flow | `your_flow_id` |
| `LANGFLOW_API_KEY` | Optional LangFlow API key | `your_langflow_api_key` |
| `CLIENT_URL` | Allowed frontend origin for CORS | `http://localhost:5173` |

### `frontend/.env`

| Variable | Description | Example |
| --- | --- | --- |
| `VITE_API_URL` | Base URL of the Express backend | `http://localhost:5000` |

---

## Admin Setup

1. Register a normal user account in the app (`/register`).
2. Promote that user to admin from the `backend/` folder:
   ```powershell
   node scripts/makeAdmin.js user@example.com
   ```
3. Log out and log back in so the frontend receives `role: "admin"`. You will see an **Admin** link in the header.

---

## Deployment Guide

### 1. MongoDB Atlas (Database)
1. Create a free **M0** cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas).
2. Under **Database Access**, create a database user with a username and password.
3. Under **Network Access**, add `0.0.0.0/0` (Allow Access from Anywhere) so your hosted backend can connect.
4. Click **Connect -> Drivers**, copy the connection string, replace `<password>`, and save it as `MONGO_URI`.
5. Run `npm run seed` once locally with `MONGO_URI` pointing to Atlas to populate the initial 12 docs.

### 2. Render (Backend)
1. Create a new **Web Service** on Render connected to your repo.
2. Set **Root Directory** to `backend`.
3. Set **Build Command** to `npm install`.
4. Set **Start Command** to `node server.js`.
5. Add all backend environment variables (`MONGO_URI`, `JWT_SECRET`, `LANGFLOW_URL`, `LANGFLOW_FLOW_ID`, `LANGFLOW_API_KEY`, `CLIENT_URL`). Set `CLIENT_URL` to your deployed frontend URL (e.g., `https://devguide.vercel.app`).

### 3. Vercel or Netlify (Frontend)
1. Import the repo and set **Root Directory** to `frontend`.
2. **Build Command:** `npm run build`
3. **Output Directory:** `dist`
4. Add environment variable `VITE_API_URL` pointing to your Render backend URL (e.g., `https://devguide-api.onrender.com`).

### 4. LangFlow Hosting Options
- **Option A (Cloud / Docker):** Run LangFlow on a small cloud VM or Docker container (for example, Render Docker service, Railway, or Fly.io) and set `LANGFLOW_URL` in Render to that service's public URL.
- **Option B (Local for Demos):** Keep LangFlow running locally on `http://127.0.0.1:7860` when demonstrating the app locally.
- **Note on Free Tiers:** Free cloud hosts sleep after inactivity, so the first backend or LangFlow request after idle time may take 30–60 seconds to wake up.

---

## New API Endpoints

- `GET /api/feedback/:docId` *(optional login)* — Returns `{ helpfulCount, notHelpfulCount, myVote }`.
- `POST /api/feedback/:docId` *(login required)* — Submit or update `{ helpful, comment }` vote.
- `GET /api/progress` *(login required)* — Returns `{ completedSlugs, perCategory }`.
- `POST /api/progress/:docId` *(login required)* — Toggles doc completion (`{ completed }`).

---

## Documentation Library

- **Content Structure (`backend/data/docs/*.json`):** 48 topics (8 per category: `html`, `css`, `javascript`, `react`, `nodejs`, `mongodb`) with `difficulty`, `group`, `order`, `readTimeMinutes`, `status`, `keyPoints`, `content` (Markdown), `syntax`, 2 `examples`, 3 `commonMistakes`, `relatedTopics`, and 3 `quiz` questions.
- **Navigation:** Collapsible `category -> group -> topics` tree sidebar (`GET /api/docs/tree`), breadcrumb trail (`Home > Category > Group > Title`), and **Previous / Next** buttons within each category.
- **Search:** MongoDB `$text` search with a partial-word regex fallback (`GET /api/docs/search`), category/difficulty filters, pagination, `<mark>` highlighting, and `/` keyboard shortcut.
- **Table of Contents & Layout:** Sticky `"On this page"` panel with scroll spy, `#` section copy links, thin top reading-progress bar, collapsible examples, **Print / Save as PDF** stylesheet, and a sandboxed **Try it** runner for HTML, CSS, and JavaScript.
- **"Ask AI" Integration:** Shortcut buttons on `h2` sections, code examples, and **Quiz me** dispatch a `"devguide-ask"` custom event that opens `ChatWidget` with the current topic.
- **Adding New Docs:**
  - *Via JSON:* Add an entry to the category file in `backend/data/docs/`, run `npm run checkDocs` to validate, then `npm run seed`.
  - *Via Admin UI:* Log in as an admin, open `/admin`, and use **Add New Doc** (supports `draft` and `published` statuses).
- **Content Validation:** Run `npm run checkDocs` inside `backend/` to check for duplicate slugs, broken `relatedTopics`, missing summaries/examples, or invalid quiz `correctIndex` values.

---

## Testing

Run backend Jest + Supertest tests (requires a running MongoDB instance; uses `MONGO_URI_TEST` or `mongodb://127.0.0.1:27017/devguide_test`):

```powershell
cd backend
npm test
```

---

## Screenshots

- *Light Mode — Home & Category View* (add screenshot here)
- *Dark Mode — Doc Page with Syntax Highlighting & Feedback* (add screenshot here)
- *Mobile (375px) — Responsive Layout & AI Chat* (add screenshot here)

---

## Known Limitations

- **Single-turn AI context:** Each `POST /api/chat` request sends the current topic and latest question rather than full multi-turn conversation history to LangFlow.
- **No rich markdown parser:** Chat replies only split fenced ```` ``` ```` code blocks; inline markdown formatting (like bold or bullet lists) is rendered as plain text.
- **Free-tier cold starts:** Hosted Render/LangFlow free instances may time out on the very first request if sleeping.
