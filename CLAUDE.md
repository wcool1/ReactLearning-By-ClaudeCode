# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Frontend (project root)
npm run dev      # Dev server (Vite) at http://localhost:5173
npm run build    # tsc -b && vite build
npm run lint     # ESLint
npm run preview  # Preview production build

# Backend (server/)
cd server && node index.js        # Start backend at http://localhost:3001
cd server && node --watch index.js  # Start with auto-reload
```

No test framework is configured.

## How to Run

Two separate processes must be started:

1. **Backend** — from `server/`: `node index.js` → listens on `http://localhost:3001`
2. **Frontend** — from project root: `npm run dev` → Vite at `http://localhost:5173`, proxies `/api/*` to `http://localhost:3001`

## Architecture

**Stack:** React 18 + TypeScript + Vite (frontend) + Node.js + Express + SQLite (backend).
No routing library, no state management library.

The entire frontend lives in `src/App.tsx` — a single-page text-highlighting tool (划词高亮) with user authentication and a REST backend.

---

## Frontend (`src/App.tsx`)

### Components

- **`App`** (root) — reads `token`/`username` from `localStorage`; renders `AuthForm` if unauthenticated, otherwise `HighlightApp`.
- **`AuthForm`** — login / register form. Toggles between modes. On success calls `onAuth(token, username)`.
- **`HighlightApp`** — main UI. Loads highlights on mount, handles selection and deletion.

### Key logic

- `buildSegments(text, highlights)` — converts `Highlight[]` (each with `start`/`end` char offsets) into renderable segments. Uses two parallel arrays (`marks[]`, `highlightIds[]`) for O(n) segment building, merging adjacent characters with the same highlight ID.
- `handleMouseUp` — uses `window.getSelection()` and a scratch `Range` to compute character offsets relative to the container `div`, then POSTs to the API.
- `apiFetch(path, options)` — fetch wrapper that always sends `Content-Type: application/json` and conditionally adds `Authorization: Bearer <token>` from `localStorage`.
- Highlighted spans render as `<mark>` elements; clicking one calls `removeHighlight(id)`.

### API (via `apiFetch` helper)

All requests attach `Authorization: Bearer <token>` from `localStorage`.

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/login` | Login, returns `{ token, username }` |
| POST | `/api/register` | Register, returns `{ token, username }` |
| GET | `/api/highlights` | Fetch all highlights for current user |
| POST | `/api/highlights` | Create highlight `{ start, end }`, returns saved object |
| DELETE | `/api/highlights/:id` | Delete a single highlight |
| DELETE | `/api/highlights` | Clear all highlights for current user |

Highlight state is persisted server-side; `localStorage` stores only the JWT token and username.

---

## Backend (`server/index.js`)

**Stack:** Node.js + Express + `better-sqlite3` (SQLite). CommonJS (`"type": "commonjs"`).

**Dependencies:** `express`, `cors`, `bcryptjs`, `jsonwebtoken`, `better-sqlite3`

**Port:** `3001`

**CORS:** only allows `http://localhost:5173`

**JWT secret:** `process.env.JWT_SECRET` (fallback: `'change-me-in-production'`). Tokens expire in 7 days.

### Database

SQLite file auto-created at `server/highlights.db` on first run.

```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL          -- bcrypt hash
);

CREATE TABLE highlights (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  start INTEGER NOT NULL,
  end INTEGER NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

### Auth middleware

`auth(req, res, next)` — extracts and verifies the JWT from `Authorization: Bearer <token>`. Attaches decoded payload as `req.user` (`{ id, username }`). Returns 401 if missing or invalid.

### Routes

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/register` | No | Creates user (bcrypt password), returns JWT |
| POST | `/api/login` | No | Validates credentials, returns JWT |
| GET | `/api/highlights` | Yes | Fetch user's highlights (`id`, `start`, `end`) |
| POST | `/api/highlights` | Yes | Insert highlight `{ start, end }`, returns saved row |
| DELETE | `/api/highlights/:id` | Yes | Delete one highlight (scoped to user) |
| DELETE | `/api/highlights` | Yes | Clear all highlights for user |
