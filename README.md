# 💰 FinAI — AI-Powered Personal Finance Dashboard

Full-stack internship project with ML transaction categorization, spending forecasting, and AI tips via Groq (free).

---

## 🚀 Quick Start (5 minutes)

### Step 1 — Setup .env
```bash
cd backend
copy .env.example .env        # Windows
# cp .env.example .env        # Mac/Linux
```
Edit `.env` — add your free Groq key from console.groq.com

### Step 2 — Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate     # Mac/Linux
pip install -r requirements.txt
python start.py
```

### Step 3 — Frontend
```bash
cd frontend
npm install
npm run dev
```

### Step 4 — Open Browser
- App:      http://localhost:5173
- API Docs: http://localhost:8000/docs

---

## 📦 Tech Stack
| Layer      | Tech                          |
|------------|-------------------------------|
| Frontend   | React 18, Vite, Tailwind CSS  |
| Backend    | FastAPI (Python)               |
| ML         | scikit-learn, weighted average |
| AI Tips    | Groq API — FREE (gsk_...)     |
| Database   | SQLite (default) / PostgreSQL |
| Auth       | JWT                           |

---

## 🗄️ Database
- **Default**: SQLite — works out of the box, no install needed (`finance.db` created automatically)
- **Production**: Set `DATABASE_URL=postgresql://...` in `.env`

---

## 🤖 Features
1. **Register/Login** — JWT auth
2. **Upload CSV** — paste `sample_transactions.csv`
3. **Dashboard** — income, expenses, charts
4. **Transactions** — filter, add, delete
5. **Budgets** — set monthly limits per category
6. **Forecast** — ML prediction for next month
7. **AI Tips** — Groq-powered saving advice
8. **Profile** — export data, account settings

---

## 📁 Structure
```
finance-dashboard/
├── backend/           FastAPI + SQLAlchemy
├── frontend/          React + Tailwind
├── ml_service/        ML models + Groq tips
└── sample_transactions.csv
```

## 💼 Interview Line
> "Built a full-stack fintech dashboard — React frontend, FastAPI backend, ML transaction categorizer using TF-IDF + Random Forest, spending forecaster, and Groq LLaMA AI tips. Uses SQLite by default, PostgreSQL in production."
