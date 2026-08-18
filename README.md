# AI-Powered Business Document Platform

An enterprise-grade cross-platform application for generating business documents (Invoices, Quotations, Estimates, Receipts, POs, Delivery Notes, Credit/Debit Notes) featuring:
- Dynamic spreadsheet-like document tables
- Reusable global items inventory
- Customer & Client management
- WeasyPrint professional PDF generation
- Firebase authentication
- AI Assistant with tool calling & document review
- Local offline caching & auto-save
- Windows desktop app support via Tauri 2.x

## Tech Stack
- **Desktop Shell**: Tauri 2.x (Rust)
- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Zustand, TanStack Query v5, TanStack Table v8, React Hook Form + Zod, Sonner
- **Backend**: FastAPI, Python 3.12, SQLAlchemy 2.0 Async, PostgreSQL 16, WeasyPrint, Firebase Admin SDK
- **DevOps**: Docker, Docker Compose

## Quick Start (Development)

### Backend Setup
```bash
cd backend
python -m venv venv
# On Windows PowerShell:
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn src.main:app --reload --port 8000
```

### Web Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### Desktop App Development (Tauri)
```bash
cd frontend
npm run tauri dev
```

### Full Stack via Docker
```bash
cp .env.example .env
docker compose up --build
```
