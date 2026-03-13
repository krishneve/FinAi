#!/bin/bash
# FinAI — First-time setup script

echo "🚀 Setting up FinAI Finance Dashboard..."
echo ""

# Check Python
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 not found. Please install Python 3.11+"
    exit 1
fi

# Check Node
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Please install Node.js 20+"
    exit 1
fi

echo "✅ Python and Node.js found"
echo ""

# Backend setup
echo "📦 Setting up Backend..."
cd backend

python3 -m venv venv
source venv/bin/activate 2>/dev/null || source venv/Scripts/activate 2>/dev/null

pip install -r requirements.txt -q
echo "✅ Backend dependencies installed"

# Create .env from example
if [ ! -f .env ]; then
    cp .env.example .env
    echo "📝 Created backend/.env — please add your GROK_API_KEY and DATABASE_URL"
fi

cd ..

# Train ML model
echo ""
echo "🤖 Training ML categorizer model..."
cd ml_service/categorizer
python3 model.py
cd ../..

# Frontend setup
echo ""
echo "📦 Setting up Frontend..."
cd frontend
npm install --silent
echo "✅ Frontend dependencies installed"
cd ..

echo ""
echo "═══════════════════════════════════════════"
echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "  1. Edit backend/.env and add:"
echo "     - DATABASE_URL (PostgreSQL connection string)"  
echo "     - GROK_API_KEY (from console.x.ai)"
echo ""
echo "  2. Start the backend:"
echo "     cd backend && uvicorn main:app --reload"
echo ""
echo "  3. Start the frontend:"
echo "     cd frontend && npm run dev"
echo ""
echo "  4. Open: http://localhost:5173"
echo "  5. API Docs: http://localhost:8000/docs"
echo ""
echo "  OR use Docker:"
echo "     docker-compose up --build"
echo "═══════════════════════════════════════════"
