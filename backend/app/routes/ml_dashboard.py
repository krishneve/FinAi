from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.models.models import Transaction, AiTip, User
from app.routes.auth import get_current_user

ml_router        = APIRouter(prefix="/api/ml",        tags=["ML"])
dashboard_router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])


@ml_router.get("/forecast")
def get_forecast(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        from ml_service.forecaster.model import forecast_next_month
        txs = db.query(Transaction).filter(Transaction.user_id == current_user.id).all()
        tx_list = [{"date": str(t.date), "amount": t.amount, "type": t.type} for t in txs]
        return forecast_next_month(tx_list)
    except Exception as e:
        return {"predicted_amount": 0, "upper_bound": 0, "lower_bound": 0, "method": "no_data", "error": str(e)}


@ml_router.get("/tips")
async def get_tips(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        from ml_service.tips_engine.grok_tips import generate_tips_groq
        txs = db.query(Transaction).filter(Transaction.user_id == current_user.id).all()
        summary = {"income": 0, "expense": 0}
        for t in txs:
            if t.type == "income":
                summary["income"] += t.amount
            else:
                summary["expense"] += t.amount
                summary[t.category] = summary.get(t.category, 0) + t.amount
        inc = summary["income"] or 1
        summary["savings_rate"] = max(0, (1 - summary["expense"] / inc) * 100)

        tips = await generate_tips_groq(summary)

        db.query(AiTip).filter(AiTip.user_id == current_user.id).delete()
        for t in tips:
            db.add(AiTip(user_id=current_user.id, tip=t["tip"], category=t["category"]))
        db.commit()

        return {"tips": tips, "summary": summary}
    except Exception as e:
        return {"tips": [], "summary": {}, "error": str(e)}


@dashboard_router.get("/stats")
def get_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    txs           = db.query(Transaction).filter(Transaction.user_id == current_user.id).all()
    total_income  = sum(t.amount for t in txs if t.type == "income")
    total_expense = sum(t.amount for t in txs if t.type == "expense")
    balance       = total_income - total_expense
    savings_rate  = ((total_income - total_expense) / total_income * 100) if total_income > 0 else 0

    categories = {}
    for t in txs:
        if t.type == "expense":
            categories[t.category] = categories.get(t.category, 0) + t.amount

    monthly = {}
    for t in txs:
        key = f"{t.date.year}-{t.date.month:02d}"
        if key not in monthly:
            monthly[key] = {"income": 0, "expense": 0}
        monthly[key][t.type] += t.amount

    recent = sorted(txs, key=lambda x: x.date, reverse=True)[:5]

    return {
        "total_income":       round(total_income, 2),
        "total_expense":      round(total_expense, 2),
        "balance":            round(balance, 2),
        "savings_rate":       round(savings_rate, 1),
        "total_transactions": len(txs),
        "category_breakdown": {k: round(v, 2) for k, v in categories.items()},
        "monthly_trend":      {k: {t: round(v, 2) for t, v in m.items()} for k, m in sorted(monthly.items())},
        "recent_transactions": [
            {"id": t.id, "date": str(t.date), "description": t.description,
             "amount": t.amount, "type": t.type, "category": t.category}
            for t in recent
        ]
    }
