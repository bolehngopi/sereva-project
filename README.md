# Sereva — Energy-Aligned Focus & Digital Wellbeing Workspace

> **"Work at the pace of your human energy."**

Built for **Web Application Competition — Techcomfest 2027 (Politeknik Negeri Semarang)** under **Sub-Theme 3: Smart Lifestyle & Digital Wellbeing (UN SDG 3 — Good Health and Well-being)**.

Sereva is an active, zero-installation browser workspace that pairs cognitive-load-aware task planning with distraction-free deep focus, procedural Web Audio API soundscapes, animated somatic breathing/eye resets, structured CBT cognitive reframing, and early-warning burnout analytics.

---

## Core Features

1. **Energy-Based Task & Break Planner (`/workspace` · `SER-1`)**
   - Daily mental energy check-in (`1–5`) that dynamically reorders open tasks by cognitive load (`Low`, `Medium`, `High`).
   - Automatic **Burnout Shield** shelters high-load tasks when energy is depleted (`1–2/5`) and inserts mandatory restorative breaks every 25–45 minutes.
2. **Guided Deep-Work & Somatic Timer (`/workspace/focus` · `SER-6`)**
   - Distraction-free fullscreen forest sanctuary with countdown timer and task linkage.
   - Pure browser-native **Web Audio API** ambient synthesizer (*Soft Rain*, *Warm Brown Noise*, *Forest Breeze*).
   - Animated CSS/SVG **4-4-4-4 Box Breathing** and **20-20-20 Eye Relaxation** guides triggered on break completion or via the **"Feeling Overwhelmed"** emergency rescue.
3. **Smart Cognitive Reframing — AI Micro-Check-in (`/workspace/reframe` · `SER-5`)**
   - Structured CBT reflection form returning validated JSON (`thoughtPattern`, `reframing`, `microActionTitle`) via server-side OpenAI-compatible LLM integration (with a built-in evidence-based CBT fallback so the workspace never crashes).
   - **1-Click "Add to Task Planner"** inserts the generated micro-action directly as a `Low Load` priority task.
4. **Burnout Risk & Focus Analytics Dashboard (`/workspace/analytics` · `SER-4`)**
   - 7-day Focus vs. Recovery ratio chart, daily mental energy trajectory, stress trigger frequency breakdown, and an explainable `0–100` early-warning Burnout Risk Score.
5. **Authentication & 1-Click Demo Mode (`/login`, `/register` · `SER-3`)**
   - Email/password auth powered by **Better Auth** + **Prisma v7 (PostgreSQL)**.
   - **Try Demo Workspace (1-Click)** automatically provisions a preloaded 7-day sample workspace for immediate evaluation.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack, React Compiler) & React 19
- **Styling:** Tailwind CSS v4 (bespoke *Calm Botanical* design system, zero templates)
- **Database & ORM:** PostgreSQL with Prisma v7 (`@prisma/adapter-pg`)
- **Authentication:** Better Auth (`@better-auth/prisma-adapter`)
- **Charts & Icons:** Recharts, Lucide React
- **Validation & AI:** Zod v4 + Server-side OpenAI-compatible JSON endpoint (with deterministic CBT fallback)

---

## Local Development Setup

```bash
# 1. Install dependencies
pnpm install

# 2. Copy environment template and fill in your local credentials
cp .env.example .env.local

# 3. Generate Prisma Client & sync schema to PostgreSQL
pnpm db:push

# 4. Run development server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) and click **Launch Demo Workspace (1-Click)** to explore with preloaded 7-day data, or create a fresh account at `/register`.

> **Security Note:** Never commit `.env` or `.env.local`. All AI API calls run strictly server-side through Next.js Route Handlers.

account demo -> name = admin123 ; email = tester1@gmail.com ; password = admin123#
