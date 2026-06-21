# 🌿 EcoTrack — Carbon Footprint Tracker

A full-stack web app to track, visualize, and reduce your daily carbon footprint.

![EcoTrack Dashboard](frontend/screenshot.png)

## 🚀 Features

- 📊 **Dashboard** — Real-time CO2 stats, charts, and weekly trends
- 🏃 **Activity Logging** — Log transport, electricity, and shopping activities
- 🎯 **Daily Budget** — Set a daily CO2 target and track progress
- 🏆 **Community Leaderboard** — Compare emissions with other users
- 💡 **Personalized Insights** — Smart suggestions to reduce your footprint
- 📥 **CSV Export** — Download your activity history

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | HTML5, CSS3 (Glassmorphism), Vanilla JS |
| **Backend** | Python 3.10, FastAPI, Uvicorn |
| **Database** | PostgreSQL (Supabase cloud) |
| **Auth** | JWT (python-jose + passlib bcrypt) |
| **Charts** | Chart.js |
| **ORM** | SQLAlchemy |

## ⚙️ Local Setup

### Prerequisites
- Python 3.10+
- PostgreSQL or a Supabase account

### 1. Clone the repo
```bash
git clone https://github.com/YOUR_USERNAME/ecotrack.git
cd ecotrack
```

### 2. Create virtual environment
```bash
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1   # Windows
```

### 3. Install dependencies
```bash
pip install -r requirements.txt
```

### 4. Configure environment variables
```bash
cp .env.example .env
# Edit .env with your database URL and secret key
```

### 5. Initialize database tables
```bash
python -c "from app.db.database import engine, Base; import app.db.models; Base.metadata.create_all(bind=engine); print('Done!')"
```

### 6. Run the server
```bash
uvicorn app.main:app --reload
```

Open [http://localhost:8000/app/index.html](http://localhost:8000/app/index.html)

## 🌐 Deployment

Deploy on [Railway](https://railway.app):
1. Connect your GitHub repo
2. Add environment variables from `.env.example`
3. Railway auto-detects Python and deploys!

## 📄 License

MIT License — feel free to use and modify!
