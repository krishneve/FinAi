import pickle
import os
from sklearn.pipeline import Pipeline
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.ensemble import RandomForestClassifier
import pandas as pd

MODEL_PATH = os.path.join(os.path.dirname(__file__), "categorizer_model.pkl")

# ---------- Training Data ----------
TRAINING_DATA = {
    "description": [
        # Food
        "SWIGGY ORDER", "ZOMATO FOOD DELIVERY", "MCDONALDS", "DOMINOS PIZZA",
        "RESTAURANT BILL", "GROCERY STORE", "BIGBASKET", "BLINKIT ORDER",
        "CAFE COFFEE DAY", "STARBUCKS", "DUNZO GROCERY",
        # Transport
        "UBER RIDE", "OLA CAB", "RAPIDO BIKE", "PETROL PUMP", "FUEL STATION",
        "METRO CARD RECHARGE", "BUS TICKET", "AUTO RICKSHAW",
        # Shopping
        "AMAZON PURCHASE", "FLIPKART ORDER", "MYNTRA FASHION", "AJIO SHOPPING",
        "NYKAA COSMETICS", "H&M STORE", "ZARA PURCHASE", "DMart SHOPPING",
        # Entertainment
        "NETFLIX SUBSCRIPTION", "AMAZON PRIME", "HOTSTAR SUBSCRIPTION",
        "SPOTIFY PREMIUM", "YOUTUBE PREMIUM", "BOOKMYSHOW TICKET", "INOX CINEMA",
        # Bills & Utilities
        "ELECTRICITY BILL", "WATER BILL", "GAS BILL", "INTERNET BROADBAND",
        "MOBILE RECHARGE", "AIRTEL POSTPAID", "JIO RECHARGE",
        # EMI & Finance
        "HDFC EMI", "SBI LOAN EMI", "ICICI HOME LOAN", "CREDIT CARD BILL",
        "INSURANCE PREMIUM", "LIC PREMIUM", "MUTUAL FUND SIP",
        # Income
        "SALARY CREDIT", "FREELANCE PAYMENT", "NEFT RECEIVED", "BONUS CREDIT",
        "DIVIDEND CREDIT", "INTEREST CREDITED", "REFUND RECEIVED",
        # Health
        "APOLLO PHARMACY", "MEDPLUS MEDICINE", "DOCTOR CONSULTATION",
        "GYM MEMBERSHIP", "CULT FIT", "HOSPITAL BILL",
        # Education
        "UDEMY COURSE", "COURSERA SUBSCRIPTION", "BOOK PURCHASE",
        "COLLEGE FEES", "TUITION FEES",
        # Cash
        "ATM WITHDRAWAL", "CASH DEPOSIT",
        # Travel
        "IRCTC TRAIN TICKET", "MAKEMYTRIP FLIGHT", "GOIBIBO HOTEL",
        "OYO ROOMS", "AIRBNB STAY",
        # Investment
        "ZERODHA STOCKS", "GROWW INVESTMENT", "COIN MUTUAL FUND",
    ],
    "category": [
        "Food", "Food", "Food", "Food", "Food", "Food", "Food", "Food", "Food", "Food", "Food",
        "Transport", "Transport", "Transport", "Transport", "Transport", "Transport", "Transport", "Transport",
        "Shopping", "Shopping", "Shopping", "Shopping", "Shopping", "Shopping", "Shopping", "Shopping",
        "Entertainment", "Entertainment", "Entertainment", "Entertainment", "Entertainment", "Entertainment", "Entertainment",
        "Bills & Utilities", "Bills & Utilities", "Bills & Utilities", "Bills & Utilities", "Bills & Utilities", "Bills & Utilities", "Bills & Utilities",
        "EMI & Finance", "EMI & Finance", "EMI & Finance", "EMI & Finance", "EMI & Finance", "EMI & Finance", "EMI & Finance",
        "Income", "Income", "Income", "Income", "Income", "Income", "Income",
        "Health", "Health", "Health", "Health", "Health", "Health",
        "Education", "Education", "Education", "Education", "Education",
        "Cash", "Cash",
        "Travel", "Travel", "Travel", "Travel", "Travel",
        "Investment", "Investment", "Investment",
    ]
}

def train_model():
    df = pd.DataFrame(TRAINING_DATA)
    pipeline = Pipeline([
        ("tfidf", TfidfVectorizer(ngram_range=(1, 2), analyzer="word")),
        ("clf",   RandomForestClassifier(n_estimators=200, random_state=42))
    ])
    pipeline.fit(df["description"], df["category"])
    with open(MODEL_PATH, "wb") as f:
        pickle.dump(pipeline, f)
    print("✅ Categorizer model trained and saved.")
    return pipeline

def load_model():
    if os.path.exists(MODEL_PATH):
        with open(MODEL_PATH, "rb") as f:
            return pickle.load(f)
    return train_model()

# Load on import
_model = load_model()

def predict_category(description: str) -> str:
    try:
        return _model.predict([description.upper()])[0]
    except Exception:
        return "Other"

if __name__ == "__main__":
    train_model()
    print(predict_category("SWIGGY ORDER"))       # Food
    print(predict_category("UBER RIDE"))          # Transport
    print(predict_category("NETFLIX"))            # Entertainment
    print(predict_category("SALARY CREDIT"))      # Income
