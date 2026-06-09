# Taskflow — Project Management App

A full-stack collaborative project management tool similar to Trello/Asana, built with React, Node.js/Express, and Supabase.

## Features

- **Auth** — Email/password sign up & sign in (Supabase Auth)
- **Projects** — Create and manage multiple projects
- **Kanban Board** — Drag tasks across To Do / In Progress / Done / Blocked columns
- **Task Cards** — Priority, assignee, due date, description
- **Comments** — Real-time threaded comments per task
- **Members** — Invite team members to projects
- **Real-time updates** — WebSocket-powered live sync via Supabase Realtime
- **RLS Security** — Row-level security so users only see their data

## Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18, React Router, Context API |
| Backend | Node.js, Express |
| Database | Supabase (PostgreSQL) |
| Auth | Supabase Auth |
| Real-time | Supabase Realtime (WebSockets) |
| Styling | CSS Modules + CSS Variables |

## Project Structure

```
taskflow/
├── backend/                  # Express API server
│   ├── src/
│   │   ├── config/           # Supabase client config
│   │   ├── controllers/      # Route handlers
│   │   ├── middleware/        # Auth middleware
│   │   └── routes/           # Express routers
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── frontend/                 # React app
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   │   ├── auth/         # Login / Signup forms
│   │   │   ├── board/        # Kanban board & columns
│   │   │   ├── layout/       # Sidebar, Navbar
│   │   │   ├── modals/       # Task detail, create modals
│   │   │   ├── tasks/        # Task card component
│   │   │   └── ui/           # Buttons, Inputs, Badges, etc.
│   │   ├── contexts/         # Auth & Project context
│   │   ├── hooks/            # Custom React hooks
│   │   ├── lib/              # Supabase client, API helpers
│   │   ├── pages/            # Route-level page components
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
│
├── docs/
│   └── schema.sql            # Full Supabase SQL schema
└── README.md
```

## Quick Start

### 1. Supabase Setup

1. Create a project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run `docs/schema.sql`
3. Go to **Authentication → Settings** → enable Email provider
4. Copy your **Project URL** and **anon key** from **Project Settings → API**

### 2. Backend

```bash
cd backend
cp .env.example .env
# Fill in your Supabase credentials in .env
npm install
npm run dev
```

### 3. Frontend

```bash
cd frontend
cp .env.example .env
# Fill in your Supabase credentials in .env
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`, backend on `http://localhost:4000`.

## Environment Variables

**backend/.env**
```
SUPABASE_URL=https://xxxx.supabase.co
SUPABASE_SERVICE_KEY=your-service-role-key
PORT=4000
```

**frontend/.env**
```
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_API_URL=http://localhost:4000
```
