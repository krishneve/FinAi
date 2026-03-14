"""
Start the FinAI backend server.
Run with: python start.py
"""
import sys
import os

# Add project root so ml_service is importable
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BACKEND = os.path.dirname(os.path.abspath(__file__))
for p in [BACKEND, ROOT]:
    if p not in sys.path:
        sys.path.insert(0, p)

import uvicorn

if __name__ == "__main__":
    print("Starting FinAI API...")
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        reload_dirs=[BACKEND]
    )
