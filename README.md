# Resourcify - Crowd-Sourced Resource Allocation Tool

![Resourcify Web App](https://img.shields.io/badge/Status-Fully_Functional-emerald) ![Tech Stack](https://img.shields.io/badge/Stack-Next.js_14_|_React_|_Tailwind_|_TypeScript-indigo) ![Database](https://img.shields.io/badge/Database-Zero--Config_Embedded_JSON/SQLite-purple)

**Resourcify** is a responsive full-stack web application designed to fairly allocate limited resources (such as laptops, emergency food kits, textbooks, and medical aid) when demand exceeds supply. 

The application uses **community upvoting** combined with a **transparent, explainable ranking algorithm** to dynamically order requests based on crowd feedback, urgency level, and submission duration.

---

## 🌟 Key Features

1. **Resource Request Submission**:
   - Requester Name, Category, Quantity, Urgency Level (Critical, High, Medium, Low), and Description.
   - Real-time **Live Score Estimator Calculator** preview before submission.
2. **Community Voting System**:
   - Community upvoting to boost request priority (+5 pts per vote up to 50 pts).
   - Safeguards: **Duplicate Vote Prevention** using client-side voter tokens & server validation.
3. **Explainable Ranking Logic**:
   - 100-point transparent scoring system.
   - Every request features an automated **Audit Trail & Visual Score Breakdown Card**.
4. **Ranked Leaderboard Dashboard**:
   - Real-time priority leaderboard sorted by score.
   - Filter by status (All, Pending, Allocated).
   - Inventory Stock Match Status tool.
5. **Administration Dashboard**:
   - Passcode protection (`admin123`).
   - Add new resource inventory items by category and stock quantity.
   - One-click resource allocation and request deletion.
6. **Zero-Setup Database**:
   - Embedded portable database file stored directly in `./data/allocator-db.json`.
   - **No local MySQL, XAMPP, or WAMP setup required**.

---

## 🧮 Explainable Ranking Algorithm

The transparent ranking score is computed out of **100 points** using three weighted factors:

$$\text{Ranking Score} = (\text{Votes} \times 0.5) + (\text{Urgency} \times 0.3) + (\text{Time Priority} \times 0.2)$$

### Point Breakdown Formula

| Factor | Weight | Max Points | Calculation Logic |
| :--- | :--- | :--- | :--- |
| **Community Votes** | 50% | 50 pts | $5 \text{ pts per vote up to } 50 \text{ max}$ |
| **Urgency Level** | 30% | 30 pts | Critical = 30 pts<br>High = 22.5 pts<br>Medium = 15 pts<br>Low = 7.5 pts |
| **Time Priority** | 20% | 20 pts | Base 4 pts + 4 pts per day pending (up to 20 pts max) |

### Sample Score Explanation Audit

```text
Request: 1x Laptops & Tech
Requester: Elena Rostova

Votes: 28 votes (+50 pts max weight)
Urgency: Critical (+30 pts max weight)
Submission: 2 days ago (+12 pts time priority)

Final Score: 92 / 100
```

---

## 🚀 Quick Start Guide

### Prerequisites
- Node.js version 18.x or 20.x installed on your computer.

### Step 1: Clone or Open Project
```bash
cd C:\Users\Admin\.gemini\antigravity\scratch\crowd-resource-allocator
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Run Development Server
```bash
npm run dev
```

Open your browser and navigate to **[http://localhost:3000](http://localhost:3000)**.

> [!NOTE]
> The database automatically seeds realistic initial demo requests and resource stock on first boot. Zero external database configuration is needed!

---

## 📁 Project Structure

```text
crowd-resource-allocator/
├── data/
│   └── allocator-db.json       # Embedded zero-config portable JSON/SQLite DB
├── src/
│   ├── app/
│   │   ├── api/                # REST API Endpoints
│   │   │   ├── requests/       # GET all & POST new requests
│   │   │   ├── requests/[id]/
│   │   │   │   ├── vote/       # POST upvote with anti-duplicate guard
│   │   │   │   └── allocate/   # PATCH allocation status
│   │   │   ├── resources/      # GET & POST inventory items
│   │   │   └── stats/          # GET overview metrics
│   │   ├── admin/              # Administration Dashboard (/admin)
│   │   ├── ranking/            # Ranking Leaderboard (/ranking)
│   │   ├── submit/             # Request Submission Form (/submit)
│   │   ├── vote/               # Community Voting Hub (/vote)
│   │   ├── layout.tsx          # Root Layout & SEO Meta
│   │   ├── globals.css         # Tailwind & custom styles
│   │   └── page.tsx            # Home Page
│   ├── components/
│   │   ├── Badges.tsx          # Urgency & Status UI badges
│   │   ├── Footer.tsx          # Responsive Footer with formula details
│   │   ├── Navbar.tsx          # Responsive Header & Mobile Drawer Menu
│   │   └── ScoreBreakdownCard.tsx # Transparent ranking audit component
│   ├── lib/
│   │   ├── db.ts               # Data persistence & auto-seeding engine
│   │   └── ranking.ts          # Transparent ranking algorithm math
│   └── types/
│       └── index.ts            # TypeScript interfaces
├── package.json
└── README.md
```

---

## 🔒 Administration Access

- Navigate to `/admin`.
- Default Passcode: **`admin123`**
- Features: Add new inventory stock, allocate resources to requests, or delete spam requests.

---

## 🌐 Deployment Instructions

### Deploy to Vercel (Recommended)
1. Push your repository to GitHub.
2. Go to [Vercel.com](https://vercel.com) and import the repository.
3. Keep default settings (`Framework Preset: Next.js`).
4. Click **Deploy**.

---

## 📄 License
Released under the MIT License. Developed for transparent, community-first resource allocation.
