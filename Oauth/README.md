# OAuth 2.0 Google Login (Node.js + React)

A minimal full-stack OAuth 2.0 demo that uses Google as the provider.

- **Backend**: Node.js, Express, Passport (Google OAuth 2.0), MongoDB (Mongoose), sessions
- **Frontend**: React (Vite) with a proxy to the backend for OAuth routes

## Directory Structure

```
Oauth/
├─ backend/
│  ├─ index.js
│  ├─ config/
│  │  ├─ db.js
│  │  └─ passport.js
│  ├─ routes/
│  │  └─ google-routes.js
│  ├─ model/
│  │  └─ user.js
│  ├─ .env                  # not committed; see Environment Variables
│  ├─ package.json
│  └─ package-lock.json
└─ frontend/
   ├─ src/
   │  ├─ App.jsx
   │  └─ main.jsx
   ├─ vite.config.js        # proxies /api/* to http://localhost:4000
   ├─ package.json
   └─ package-lock.json
```

## How It Works

- The frontend (`frontend/src/App.jsx`) redirects the browser to the backend route `GET /api/auth/google`.
- Passport's GoogleStrategy handles the Google sign-in flow (`backend/config/passport.js`).
- On successful authentication, the callback route `/api/auth/google/callback` stores the session and redirects to `/`.
- Users are persisted in MongoDB with the schema in `backend/model/user.js`.

## Prerequisites

- Node.js 18+
- npm
- MongoDB instance (local or hosted)
- A Google OAuth 2.0 Client (Client ID and Client Secret)

## Environment Variables (backend/.env)

Create `backend/.env` with the following keys:

```
# Server
PORT=4000

# Database
MONGO_URL=mongodb://127.0.0.1:27017/oauthDB

# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# Sessions (recommended: change this in code to use env)
SESSION_SECRET=your_strong_session_secret
```

Note: In `backend/index.js` the session secret is currently hard-coded as `"your_secret_key"`. You should update it to read from `process.env.SESSION_SECRET` for security.

## Setup

1. Install dependencies
   - Backend
     ```bash
     npm install
     ```
     Run from `Oauth/backend` directory.
   - Frontend
     ```bash
     npm install
     ```
     Run from `Oauth/frontend` directory.

2. Configure Google OAuth Client
   - Authorized JavaScript origins: `http://localhost:5173`
   - Authorized redirect URIs: `http://localhost:4000/api/auth/google/callback`

### How to get Google Client ID and Secret

1. Go to Google Cloud Console: https://console.cloud.google.com/
2. Create a new project (or select an existing one).
3. Configure OAuth consent screen:
   - In the left sidebar, go to "APIs & Services" ➜ "OAuth consent screen".
   - Choose User Type (External for testing), fill app info, and save.
4. Create OAuth credentials:
   - Go to "APIs & Services" ➜ "Credentials" ➜ "Create Credentials" ➜ "OAuth client ID".
   - Application type: "Web application".
   - Add Authorized JavaScript origins: `http://localhost:5173`.
   - Add Authorized redirect URIs: `http://localhost:4000/api/auth/google/callback`.
   - Click Create.
5. Copy the generated Client ID and Client Secret into `backend/.env` as `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.
6. If you change ports or domains later, update both the Google Console and your `.env`/code accordingly.

Notes:
- For production, add your real domain(s) to origins and redirect URIs.
- Keep the Client Secret private; never commit `.env` to source control.

3. Configure MongoDB
   - Ensure your `MONGO_URL` points to a reachable MongoDB database.

## Running the App

- Backend (from `Oauth/backend`):
  ```bash
  npm run dev
  ```
  Starts Express on `PORT` (default 4000) and connects to MongoDB.

- Frontend (from `Oauth/frontend`):
  ```bash
  npm run dev
  ```
  Starts Vite dev server on `http://localhost:5173`.

Vite proxy (see `frontend/vite.config.js`) forwards any request starting with `/api` to `http://localhost:4000`.

Open `http://localhost:5173` and click "Login with Google".

## Key Files

- `backend/index.js`: Express app, sessions, Passport init, mounts `/api` routes.
- `backend/config/db.js`: Connects to MongoDB using `MONGO_URL`.
- `backend/config/passport.js`: Configures Passport GoogleStrategy with `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`, callback at `/api/auth/google/callback`.
- `backend/routes/google-routes.js`: Defines `/api/auth/google` and `/api/auth/google/callback` routes.
- `backend/model/user.js`: Mongoose schema for users.
- `frontend/src/App.jsx`: Minimal UI with a button that starts OAuth flow.
- `frontend/vite.config.js`: Dev server proxy from `/api` to backend.

## API Routes (Backend)

- `GET /api/auth/google`
  - Initiates Google OAuth 2.0 with scopes `profile` and `email`.

- `GET /api/auth/google/callback`
  - Handles Google redirect. On success, redirects to `http://localhost:4000/` (consider changing to frontend `http://localhost:5173/`).

- `GET /`
  - Health check route returning a simple message.

## OAuth Flow Diagram

```mermaid
sequenceDiagram
  participant User
  participant Frontend (5173)
  participant Backend (4000)
  participant Google

  User->>Frontend (5173): Click "Login with Google"
  Frontend (5173)->>Backend (4000): GET /api/auth/google
  Backend (4000)->>Google: Redirect to Google OAuth Consent
  Google->>Backend (4000): Redirect to /api/auth/google/callback with code
  Backend (4000)->>Backend (4000): Exchange code, create/find user, start session
  Backend (4000)->>Frontend (5173): Redirect to app (configurable)
```

## Security Notes

- Move session secret to an environment variable and use HTTPS in production.
- Restrict callback URLs in Google Console to known domains.
- Consider storing only the user ID in the session (serialize/deserialize user by ID), not the whole user object.
- Validate and sanitize all user data stored in DB.

## Troubleshooting

- If Google callback fails: verify redirect URI matches exactly `http://localhost:4000/api/auth/google/callback` in Google Console and in `passport.js`.
- If requests from frontend fail: ensure Vite proxy is running and backend is on the configured `PORT` (default 4000).
- If MongoDB connection fails: check `MONGO_URL` and MongoDB service status.

## Next Improvements

- Replace hard-coded redirect in `google-routes.js` with an environment-based frontend URL (e.g., `FRONTEND_URL`).
- Add logout and a route to fetch current authenticated user (`/api/me`).
- Persist sessions with a store (e.g., `connect-mongo`) for production.
- Add CSRF protection for state parameter in OAuth flow.
