# 🪐 ARIA 3.0 — The AI Calendar That Actually Understands You

> Not a calendar. An **intelligent life companion** — powered by n8n automation, voice AI, and cultural intelligence.

![Status](https://img.shields.io/badge/status-active--development-orange)
![Backend](https://img.shields.io/badge/backend-n8n-EA4B71)
![Frontend](https://img.shields.io/badge/frontend-Next.js-black)
![DB](https://img.shields.io/badge/database-Supabase-3ECF8E)

---

## ✨ What is ARIA?

ARIA (Artificial Responsive Intelligence Assistant) is a **voice-driven, emotionally-aware, culturally-intelligent calendar system** — built to solve a problem every other calendar app ignores:

> Calendars store events. **ARIA understands your life.**

Say *"Kal 5 baje meeting hai"* — ARIA doesn't just add an event. It checks for conflicts, estimates travel time, confirms out loud, tracks your mood, celebrates your wins, reminds your family, and tells you what festival is happening today — complete with a story and a recipe.

---

## 🧠 Core Intelligence — 8 n8n Workflows

| # | Workflow | What it does |
|---|----------|---------------|
| 1 | **Voice Event Add** | Natural language / voice → structured calendar event |
| 2 | **Morning Intelligence** | Daily Panchang + festival alerts + exam countdowns, delivered every morning |
| 3 | **Calendar Intelligence** | Conflict detection + smart reminders across all events |
| 4 | **Smart Event Handler** | Central event router — validates, enriches, and dispatches events |
| 5 | **Emotion Aware Scheduler** | Detects stress/mood signals and suggests reschedules |
| 6 | **Master Cultural Engine** | Festival detection, cultural context, regional calendar logic |
| 7 | **Voice Command Handler** | Real-time voice command parsing and routing |
| 8 | **Recipe & Story Engine** | Auto-generates festival stories + recipes for the day |

Plus supporting flows: **Family Notifier**, **Achievement Celebrator**, **Exam Motivator**, **Weekly Intelligence Report**, **Daily Panchang Generator**, **Festival & Special Day Detector**.

---

## 🎨 Frontend Experience

Built to feel alive — not static, not another boring grid.

- 🌌 **Cosmic animated background** (Three.js particle system)
- 📅 **Kalnirnay + Google Calendar hybrid view** — full day-by-day data, 2 years back to 2 years forward
- 🎙️ **Voice mic button** — talk directly to ARIA
- 🎭 **Day-click modal** with 4 tabs: Panchang · Story · Recipe · Mood
- 🎬 **Animated StoryPlayer** — CSS cartoon + Lottie animations for festival stories
- 🌐 **7-language switcher**
- ⏱️ **Live clock**, dynamic 3D multi-color visuals — nothing static, everything wired to real n8n workflows

---

## 🏗️ Architecture

```
┌─────────────────────┐         ┌──────────────────────┐
│   ARIA Frontend      │  HTTP   │   n8n Workflows       │
│   (Next.js + Three)  │ ──────► │   (8 core automations) │
│                      │ ◄────── │                        │
└─────────────────────┘         └───────────┬──────────┘
                                             │
                                  ┌──────────▼──────────┐
                                  │   Supabase (DB)      │
                                  │   Google Calendar API │
                                  │   Groq (LLM)          │
                                  └──────────────────────┘
```

---

## 🛠️ Tech Stack

**Frontend:** Next.js · TypeScript · Tailwind CSS · Three.js (`@react-three/fiber`, `@react-three/drei`) · Framer Motion · Lucide Icons

**Backend:** n8n (workflow automation) · Groq (LLM inference) · Google Calendar API · STT/Voice APIs

**Database:** Supabase

---

## 📂 Project Structure

```
ARIA_CALANDER_CHINMAYEE/
└── VS_ARIA/
    ├── aria-frontend/          # Next.js app
    │   ├── app/                # Routes + API proxy to n8n
    │   ├── src/
    │   │   ├── components/     # Calendar, voice, three.js UI
    │   │   ├── hooks/
    │   │   ├── services/       # n8n + Supabase clients
    │   │   └── store/
    │   └── ...
    └── aria-backend/
        └── workflows/          # 8+ exported n8n workflow JSONs
```

---

## 🚀 Getting Started

```bash
# 1. Clone
git clone https://github.com/chinmayee105/ARIA.git
cd ARIA/VS_ARIA/aria-frontend

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env.local
# Add your Google Calendar, Supabase, and n8n webhook URLs

# 4. Run frontend
npm run dev
```

```bash
# 5. Run backend (n8n)
n8n start
# Import workflows from aria-backend/workflows/ into n8n UI
# Reconnect Google Calendar + Supabase credentials
```

Frontend → `http://localhost:3000`
n8n → `http://localhost:5678`

---

## 🗺️ Roadmap

- [x] Core n8n workflow suite (8 workflows)
- [x] Google Calendar + Supabase integration
- [x] Voice command handling
- [x] Cultural/festival engine
- [ ] SVG cartoon story characters (animated)
- [ ] Production deployment (Vercel + Railway)
- [ ] Demo video + portfolio polish

---

## 🎯 Why This Project Matters

Most calendar clones stop at CRUD. ARIA is built to demonstrate real **automation engineering**: multi-workflow orchestration, LLM-based validation, conflict resolution logic, and voice-first UX — the kind of system design that actual production automation platforms use.

---

## 👤 Author

**Chinmayee Yawalkar** — AI/ML Developer, building AI-automation-first products.

---

<p align="center"><i>ARIA doesn't remind you. She understands you.</i></p>
