# TaskFlow — Modern Todo List Web Application

TaskFlow is a modern, responsive, production-ready productivity and task management web application built with **React**, **Vite**, **Tailwind CSS**, and **Supabase**, designed in a clean **Navy + Green** SaaS dashboard theme and ready for one-click deployment on **Vercel**.

---

## Features

- **Dashboard Overview**
  - Personalized welcome banner with daily summary.
  - Real-time metric cards: **Total Tasks**, **Completed**, **Pending**, **Overdue**, **Today's Tasks**, and **Upcoming Tasks**.
  - Live **Task Completion Progress Bar** with percentage indicator.
  - Interactive sidebar navigation: **Dashboard**, **All Tasks**, **Today**, **Upcoming**, **Completed**, **Categories**, and **Settings**.

- **Full Task Management**
  - Create, edit, complete/reopen, and delete tasks with detailed descriptions and automatic creation timestamps.
  - Real-time search across task titles and descriptions.
  - Confirmation dialog before deleting tasks or clearing completed tasks.
  - **Undo Delete** toast notification that restores the deleted task directly in Supabase.

- **Priority Levels**
  - **High** (Red), **Medium** (Orange), and **Low** (Green) priority badges.
  - Filter and sort tasks by priority (`High → Low`).

- **Due Dates & Smart Reminders**
  - Assign due dates and optional times (with quick *Today* / *Tomorrow* presets).
  - Automatic detection and red highlighting for **Overdue** tasks.
  - Browser `Notification` API alerts (when permission is granted) plus an always-available **in-app Notification Bell & Reminder Banner** fallback.
  - Configurable reminder lead time (`1h`, `6h`, `12h`, `24h`, `48h`) in Settings.

- **Categories**
  - Auto-seeded default categories for every user: **Work**, **Personal**, **Study**, and **Shopping**.
  - Create, edit, and delete custom categories with custom color badges.
  - Category-specific task counts (`Total`, `Pending`, `Done`) and one-click filtering.

- **Filtering & Sorting**
  - Filter by status/timeframe (`All`, `Pending`, `Completed`, `Today`, `Upcoming`, `Overdue`), priority, and category.
  - Sort by **Recently Created**, **Priority (High to Low)**, **Due Date (Earliest First)**, or **Alphabetical (A–Z)**.

- **Security & Persistence (Supabase)**
  - Email/password authentication with Login and Signup pages and persistent sessions.
  - PostgreSQL database with strict **Row Level Security (RLS)** so users only access their own profiles, categories, and tasks.

---

## Technologies Used

- **Frontend:** React 19, Vite, React Router
- **Styling:** Tailwind CSS v4
- **Icons:** Lucide React
- **Backend & Auth:** Supabase (`@supabase/supabase-js`, PostgreSQL, Row Level Security)
- **Testing:** Vitest, React Testing Library, JSDOM
- **Deployment:** Vercel

---

## Project Structure

```text
todolist/
├── public/
│   └── favicon.svg
├── supabase/
│   └── schema.sql                  # Tables, triggers, default category seeding, and RLS policies
├── src/
│   ├── components/
│   │   ├── auth/                   # ProtectedRoute & setup guidance
│   │   ├── categories/             # CategoryBadge, CategoryFormModal, CategoryManager
│   │   ├── common/                 # ConfirmDialog, EmptyState, LoadingSpinner, ToastContainer
│   │   ├── dashboard/              # DashboardOverview, StatCard, CompletionProgress
│   │   ├── layout/                 # Sidebar, Header
│   │   ├── notifications/          # ReminderBanner
│   │   ├── settings/               # SettingsView
│   │   └── tasks/                  # PriorityBadge, TaskCard, TaskFilters, TaskFormModal, TaskList
│   ├── context/                    # AuthContext, TaskContext, ToastContext
│   ├── hooks/                      # useReminders, useTaskFilters
│   ├── lib/                        # supabaseClient.js
│   ├── pages/                      # LoginPage, SignupPage, WorkspacePage
│   ├── utils/                      # dateUtils.js, taskUtils.js + unit tests
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env.example
├── package.json
├── vercel.json                     # SPA routing rewrites for Vercel
└── vite.config.js
```

---

## Installation & Local Development

### 1. Clone and Install Dependencies

```bash
git clone https://github.com/your-username/taskflow.git
cd taskflow
npm install
```

### 2. Supabase Setup

1. Create a free project at [supabase.com](https://supabase.com).
2. In your Supabase Dashboard, open **SQL Editor** → **New query**.
3. Paste the entire contents of [`supabase/schema.sql`](./supabase/schema.sql) and click **Run**.
   - This creates the `profiles`, `categories`, and `tasks` tables.
   - Enables Row Level Security (RLS) policies on all tables.
   - Adds a database trigger (`on_auth_user_created`) that creates a user profile and seeds the four default categories (`Work`, `Personal`, `Study`, `Shopping`) whenever a new user signs up.
4. Go to **Authentication** → **Providers** → **Email** and confirm Email authentication is enabled.
   - *(Optional)* During local testing, if you want immediate login without email confirmation, disable **Confirm email** under Authentication → Providers → Email.

### 3. Environment Variable Setup

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Fill in your Supabase Project URL and Anon (public) key from **Supabase Dashboard → Project Settings → API**:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

> **Security Note:** Never place your Supabase `service_role` secret key in `.env` or any frontend code. Only `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` should be exposed to the browser.

### 4. Start Local Development Server

```bash
npm run dev
```

Visit the local URL printed by Vite (typically `http://localhost:5173`).

---

## Running Tests & Production Build

```bash
# Run unit & component tests
npm run test

# Create optimized production bundle
npm run build

# Preview production bundle locally
npm run preview
```

---

## Deploying to Vercel

1. Push your repository to GitHub.
2. Import the repository in [vercel.com/new](https://vercel.com/new).
3. Vercel automatically detects Vite:
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Add your environment variables in **Project Settings → Environment Variables**:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Click **Deploy**. The included [`vercel.json`](./vercel.json) handles SPA client-side routing rewrites automatically.
6. In **Supabase Dashboard → Authentication → URL Configuration**, add your deployed Vercel URL (e.g., `https://your-app.vercel.app`) to **Site URL** and **Redirect URLs**.
