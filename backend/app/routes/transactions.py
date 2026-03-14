from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from sqlalchemy import extract
from pydantic import BaseModel
from typing import Optional
from datetime import date
import pandas as pd
import io

from app.database.database import get_db
from app.models.models import Transaction, User
from app.routes.auth import get_current_user

tx_router = APIRouter(prefix="/api/transactions", tags=["Transactions"])


def safe_categorize(description: str) -> str:
    """Categorize without crashing if ML model fails."""
    try:
        from ml_service.categorizer.model import predict_category
        return predict_category(description)
    except Exception:
        return "Other"


class TransactionCreate(BaseModel):
    date: date
    description: str
    amount: float
    type: str
    category: Optional[str] = None


@tx_router.post("/upload")
async def upload_csv(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if not file.filename.endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only CSV files are allowed")
    contents = await file.read()
    try:
        df = pd.read_csv(io.BytesIO(contents))
    except Exception:
        raise HTTPException(status_code=400, detail="Could not parse CSV")

    df.columns = [c.strip().lower() for c in df.columns]
    if not {"date", "description", "amount"}.issubset(df.columns):
        raise HTTPException(status_code=400, detail="CSV must have columns: date, description, amount")

    added = 0
    for _, row in df.iterrows():
        try:
            raw_amount = float(str(row["amount"]).replace(",", "").replace("₹", "").strip())
            tx_type    = str(row.get("type", "expense" if raw_amount < 0 else "income")).strip().lower()
            if tx_type not in ("income", "expense"):
                tx_type = "income" if raw_amount >= 0 else "expense"
            tx = Transaction(
                user_id     = current_user.id,
                date        = pd.to_datetime(row["date"]).date(),
                description = str(row["description"]).strip(),
                amount      = abs(raw_amount),
                type        = tx_type,
                category    = str(row.get("category", "")).strip() or safe_categorize(str(row["description"]))
            )
            db.add(tx)
            added += 1
        except Exception:
            continue

    db.commit()
    return {"message": f"{added} transactions imported successfully"}


@tx_router.get("/")
def get_transactions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    month: Optional[int] = None,
    year:  Optional[int] = None,
    category: Optional[str] = None
):
    q = db.query(Transaction).filter(Transaction.user_id == current_user.id)
    if month:    q = q.filter(extract("month", Transaction.date) == month)
    if year:     q = q.filter(extract("year",  Transaction.date) == year)
    if category: q = q.filter(Transaction.category == category)
    txs = q.order_by(Transaction.date.desc()).all()
    return [
        {"id": t.id, "date": str(t.date), "description": t.description,
         "amount": t.amount, "type": t.type, "category": t.category}
        for t in txs
    ]


@tx_router.post("/add")
def add_transaction(
    data: TransactionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    tx = Transaction(
        user_id     = current_user.id,
        date        = data.date,
        description = data.description,
        amount      = data.amount,
        type        = data.type,
        category    = data.category or safe_categorize(data.description)
    )
    db.add(tx)
    db.commit()
    db.refresh(tx)
    return {"message": "Transaction added", "id": tx.id}


@tx_router.delete("/all/clear")
def delete_all_transactions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    count = db.query(Transaction).filter(Transaction.user_id == current_user.id).count()
    db.query(Transaction).filter(Transaction.user_id == current_user.id).delete()
    db.commit()
    return {"message": f"Deleted {count} transactions"}


@tx_router.delete("/{tx_id}")
def delete_transaction(
    tx_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    tx = db.query(Transaction).filter(
        Transaction.id == tx_id,
        Transaction.user_id == current_user.id
    ).first()
    if not tx:
        raise HTTPException(status_code=404, detail="Transaction not found")
    db.delete(tx)
    db.commit()
    return {"message": "Deleted"}
