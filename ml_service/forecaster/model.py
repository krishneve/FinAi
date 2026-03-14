from typing import List, Dict
import pandas as pd

def forecast_next_month(transactions: List[Dict]) -> Dict:
    """
    Predict next month's spending.
    Uses Prophet if installed, otherwise weighted monthly average.
    """
    if not transactions:
        return {"predicted_amount": 0, "upper_bound": 0, "lower_bound": 0, "method": "no_data"}

    df = pd.DataFrame(transactions)
    df = df[df["type"] == "expense"].copy()

    if df.empty:
        return {"predicted_amount": 0, "upper_bound": 0, "lower_bound": 0, "method": "no_data"}

    df["date"] = pd.to_datetime(df["date"])

    # Group by month
    monthly = (
        df.resample("ME", on="date")["amount"]
        .sum()
        .reset_index()
        .rename(columns={"date": "ds", "amount": "y"})
    )

    if len(monthly) == 0:
        return {"predicted_amount": 0, "upper_bound": 0, "lower_bound": 0, "method": "no_data"}

    # Try Prophet
    try:
        from prophet import Prophet
        import logging
        logging.getLogger("prophet").setLevel(logging.ERROR)
        logging.getLogger("cmdstanpy").setLevel(logging.ERROR)

        if len(monthly) >= 2:
            model = Prophet(
                yearly_seasonality=False,
                weekly_seasonality=False,
                daily_seasonality=False,
                changepoint_prior_scale=0.05
            )
            model.fit(monthly)
            future   = model.make_future_dataframe(periods=1, freq="ME")
            forecast = model.predict(future)
            last     = forecast.iloc[-1]
            return {
                "predicted_amount": round(max(0, float(last["yhat"])), 2),
                "upper_bound":      round(max(0, float(last["yhat_upper"])), 2),
                "lower_bound":      round(max(0, float(last["yhat_lower"])), 2),
                "method": "prophet"
            }
    except Exception:
        pass

    # Fallback: weighted average (recent months weighted more heavily)
    values = monthly["y"].tolist()
    if len(values) == 1:
        avg = values[0]
    elif len(values) == 2:
        avg = values[-2] * 0.35 + values[-1] * 0.65
    else:
        avg = values[-3] * 0.15 + values[-2] * 0.30 + values[-1] * 0.55

    avg = float(avg)
    return {
        "predicted_amount": round(avg, 2),
        "upper_bound":      round(avg * 1.15, 2),
        "lower_bound":      round(avg * 0.85, 2),
        "method": "weighted_average"
    }
