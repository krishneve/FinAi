import sys
import os

# CRITICAL: Add project root to path so `ml_service` is importable
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if ROOT not in sys.path:
    sys.path.insert(0, ROOT)

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database.database import engine
from app.models.models import Base
from app.routes.auth import auth_router
from app.routes.transactions import tx_router
from app.routes.ml_dashboard import ml_router, dashboard_router
from app.routes.budgets import budget_router

app = FastAPI(title="FinAI API", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(tx_router)
app.include_router(ml_router)
app.include_router(dashboard_router)
app.include_router(budget_router)


@app.on_event("startup")
def startup():
    Base.metadata.create_all(bind=engine)
    print("FinAI API started - database tables ready")
    print(f"Docs: http://localhost:8000/docs")


@app.get("/")
def root():
    return {"status": "running", "docs": "/docs"}


@app.get("/health")
def health():
    return {"status": "healthy"}
