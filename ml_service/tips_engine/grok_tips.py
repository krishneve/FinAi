import httpx
import os
from dotenv import load_dotenv

load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"
GROQ_MODEL   = "llama-3.3-70b-versatile"   # best free model on Groq

async def generate_tips_groq(summary: dict) -> list:
    """
    Generate personalized saving tips using Groq API (FREE — no credit card needed).
    Model: LLaMA 3.3 70B via Groq's ultra-fast inference.
    """
    prompt = f"""You are a personal finance advisor for an Indian user.

Here is their spending summary:
- 🍕 Food: ₹{summary.get('Food', 0):,.0f}
- 🛍️ Shopping: ₹{summary.get('Shopping', 0):,.0f}
- 🎬 Entertainment: ₹{summary.get('Entertainment', 0):,.0f}
- 🚗 Transport: ₹{summary.get('Transport', 0):,.0f}
- 💊 Health: ₹{summary.get('Health', 0):,.0f}
- 🏠 Bills & Utilities: ₹{summary.get('Bills & Utilities', 0):,.0f}
- 💳 EMI & Finance: ₹{summary.get('EMI & Finance', 0):,.0f}
- ✈️ Travel: ₹{summary.get('Travel', 0):,.0f}
- 💰 Total Income: ₹{summary.get('income', 0):,.0f}
- 💸 Total Expense: ₹{summary.get('expense', 0):,.0f}
- 🏦 Savings Rate: {summary.get('savings_rate', 0):.1f}%

Give exactly 5 specific, actionable, personalized money-saving tips.
Format EACH tip exactly like this (one per line):
CATEGORY: tip text here

Be concrete with rupee amounts. Reference actual spending. Keep each tip under 2 sentences.
Do not add any intro or outro text — just the 5 tips."""

    try:
        async with httpx.AsyncClient(timeout=30) as client:
            response = await client.post(
                GROQ_API_URL,
                headers={
                    "Authorization": f"Bearer {GROQ_API_KEY}",
                    "Content-Type":  "application/json"
                },
                json={
                    "model":       GROQ_MODEL,
                    "messages": [
                        {
                            "role":    "system",
                            "content": "You are a smart, friendly personal finance advisor for Indian users. Give practical, specific advice with rupee amounts."
                        },
                        {
                            "role":    "user",
                            "content": prompt
                        }
                    ],
                    "max_tokens":  600,
                    "temperature": 0.7
                }
            )
            response.raise_for_status()
            data = response.json()
            text = data["choices"][0]["message"]["content"]
            return parse_tips(text)

    except httpx.HTTPStatusError as e:
        if e.response.status_code == 429:
            print("Groq rate limit hit — using fallback tips")
        else:
            print(f"Groq API error {e.response.status_code}: {e.response.text}")
        return fallback_tips(summary)
    except Exception as e:
        print(f"Groq error: {e}")
        return fallback_tips(summary)


def parse_tips(text: str) -> list:
    tips = []
    for line in text.strip().split("\n"):
        line = line.strip()
        if not line:
            continue
        if ":" in line:
            parts = line.split(":", 1)
            category = parts[0].strip().lstrip("0123456789.-) ")
            tip_text  = parts[1].strip()
            if len(tip_text) > 10:
                tips.append({"category": category, "tip": tip_text})
        elif len(line) > 20:
            tips.append({"category": "General", "tip": line})
    return tips[:5]


def fallback_tips(summary: dict) -> list:
    """Rule-based tips when API is unavailable."""
    tips  = []
    inc   = summary.get("income",  1) or 1
    exp   = summary.get("expense", 0)
    rate  = (1 - exp / inc) * 100 if inc > 0 else 0
    food  = summary.get("Food", 0)
    shop  = summary.get("Shopping", 0)
    ent   = summary.get("Entertainment", 0)

    if food > inc * 0.25:
        tips.append({"category": "Food", "tip": f"Your food spend of ₹{food:,.0f} is over 25% of income. Try cooking at home 4 days a week — you could save ₹{food*0.3:,.0f}/month."})
    else:
        tips.append({"category": "Food", "tip": "Track your daily food spending using an app like Walnut or CRED to spot where small expenses add up."})

    if ent > 1500:
        tips.append({"category": "Entertainment", "tip": f"You're spending ₹{ent:,.0f} on entertainment. Share OTT subscriptions with family to cut this by 50%."})
    else:
        tips.append({"category": "Entertainment", "tip": "Use BookMyShow's Tuesday discount offers and student deals to enjoy movies at half price."})

    if shop > inc * 0.15:
        tips.append({"category": "Shopping", "tip": f"Shopping at ₹{shop:,.0f} is high. Apply the 48-hour rule — wait 2 days before any non-essential purchase."})
    else:
        tips.append({"category": "Shopping", "tip": "Use cashback apps like CRED or PhonePe for all online purchases to earn 2–5% back automatically."})

    if rate < 20:
        tips.append({"category": "Savings", "tip": f"Your savings rate is only {rate:.0f}%. Set up an automatic SIP of ₹{inc*0.1:,.0f} on salary day so you save before you spend."})
    else:
        tips.append({"category": "Savings", "tip": f"Great savings rate of {rate:.0f}%! Move surplus to a liquid mutual fund like Parag Parikh or HDFC to earn 6–7% instead of 3.5% in savings account."})

    tips.append({"category": "Investment", "tip": f"Start a monthly SIP of ₹{max(500, inc*0.05):,.0f} in a Nifty 50 index fund via Groww or Zerodha for long-term wealth building."})

    return tips[:5]


# Keep backward compatibility — old code calls generate_tips_grok
generate_tips_grok = generate_tips_groq
