# RadioGuide — Local Development & Deployment Guide

RadioGuide is a full-stack React + Express + Vite application. All Gemini AI calls (`/api/analyze` and `/api/chat`) run on the Node.js/Express server (`server.ts`) so `GEMINI_API_KEY` stays strictly on the server.

## Why `localhost:63342` Returns 404

Port `63342` is Android Studio / JetBrains' built-in **static file preview server**. It only serves static files and does not run `server.ts`, so requests to `/api/analyze` fail with `404 Not Found` unless the Node.js/Express server is running on port `3000`.

## Run Locally

### Prerequisites
- **Node.js 20+** (Node 22+ supported natively for `npm start`)
- **npm**
- A server-side **Gemini API key**

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment variables
Copy `.env.example` to `.env` (or `.env.local`) in the project root and set your server-side Gemini API key:
```env
GEMINI_API_KEY="your-gemini-api-key-here"
PORT=3000
```
> Keep `GEMINI_API_KEY` only in `.env` / `.env.local` on the server. Never prefix it with `VITE_`.

### 3. Start the full-stack development server (Frontend + Backend API)
In Android Studio's **Terminal** (or any terminal in the project root), run:
```bash
npm run dev
```
Then open:
```text
http://localhost:3000
```
Wait for `RadioGuide server listening on http://localhost:3000` before analyzing images or using AI Learning Chat.

> Note: If you also open a local preview on another localhost port (such as `localhost:63342` or Vite `localhost:5173`) while `npm run dev` is running, the app automatically connects to the local Express backend on `http://localhost:3000`.

### 4. Production build & run
```bash
npm run build
NODE_ENV=production npm start
```
(On Windows PowerShell: `$env:NODE_ENV="production"; npm start`)
