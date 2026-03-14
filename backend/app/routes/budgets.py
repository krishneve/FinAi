from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import extract
from pydantic import BaseModel

from app.database.database import get_db
from app.models.models import Transaction, Budget, User
from app.routes.auth import get_current_user

budget_router = APIRouter(prefix="/api/budgets", tags=["Budgets"])


class BudgetCreate(BaseModel):
    category: str
    limit: float
    month: str  # "YYYY-MM"


@budget_router.post("/")
def set_budget(
    data: BudgetCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    existing = db.query(Budget).filter(
        Budget.user_id  == current_user.id,
        Budget.category == data.category,
        Budget.month    == data.month
    ).first()
    if existing:
        existing.limit = data.limit
    else:
        db.add(Budget(user_id=current_user.id, category=data.category,
                      limit=data.limit, month=data.month))
    db.commit()
    return {"message": "Budget saved"}


@budget_router.get("/{month}")
def get_budgets(
    month: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    budgets = db.query(Budget).filter(
        Budget.user_id == current_user.id,
        Budget.month   == month
    ).all()

    spent = {}
    try:
        year, mon = month.split("-")
        txs = db.query(Transaction).filter(
            Transaction.user_id == current_user.id,
            extract("year",  Transaction.date) == int(year),
            extract("month", Transaction.date) == int(mon),
            Transaction.type == "expense"
        ).all()
        for t in txs:
            spent[t.category] = spent.get(t.category, 0) + t.amount
    except Exception:
        pass

    return [
        {
            "id":       b.id,
            "category": b.category,
            "limit":    b.limit,
            "spent":    round(spent.get(b.category, 0), 2),
            "percent":  round(spent.get(b.category, 0) / b.limit * 100, 1) if b.limit > 0 else 0,
            "status":   "over" if spent.get(b.category, 0) > b.limit else "ok"
        }
        for b in budgets
    ]


@budget_router.delete("/{budget_id}")
def delete_budget(
    budget_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    b = db.query(Budget).filter(
        Budget.id == budget_id,
        Budget.user_id == current_user.id
    ).first()
    if not b:
        raise HTTPException(404, "Budget not found")
    db.delete(b)
    db.commit()
    return {"message": "Deleted"}
