# Client

This is the frontend client for the project (Vite + React).

To configure the backend URL used by the client, set the environment variable:

- `VITE_API_URL` — full base URL that points to the backend API (including `/api` if your backend exposes API routes under `/api`).

Example (already provided in this repo):

```
VITE_API_URL="https://qurinom-backend-ke5j.onrender.com/api"
```

After changing the `.env` file, restart the Vite dev server so the new environment variable is picked up.

How to run (from `client/`):

1. Install dependencies:

```
npm install
```

2. Start dev server:

```
npm run dev
```
