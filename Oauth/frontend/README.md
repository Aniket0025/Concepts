# Frontend (React + Vite)

This is the React frontend for the OAuth demo. It uses Vite and proxies API requests to the backend server.

## Prerequisites

- Node.js 18+ installed
- Backend running at `http://localhost:4000` (see `../backend`)

## Install & Run

```bash
npm install
npm run dev
```

The app will start at `http://localhost:5173`.

## API Proxy

Dev server proxies requests starting with `/api` to the backend:

- Config: `vite.config.js`
- Target: `http://localhost:4000`

So navigating to `/api/auth/google` from the browser will call the backend route at `http://localhost:4000/api/auth/google` without CORS issues.

## Google Login

The home page has a "Login with Google" button that redirects to `/api/auth/google` and completes the OAuth flow via the backend.

