#!/bin/bash

# Exit on error
set -e

# Function to kill background processes on exit
cleanup() {
    echo ""
    echo "� Stopping services..."
    kill $(jobs -p) 2>/dev/null
    echo "✅ Services stopped."
}

trap cleanup EXIT

echo "�🚀 Initializing Clinic Management System (Local Mode)..."

# 1. Check/Create Virtual Environment
if [ ! -d ".venv" ]; then
    echo "📦 Creating virtual environment (.venv)..."
    python3 -m venv .venv
else
    echo "✅ Virtual environment found."
fi

# 2. Load environment variables
if [ -f ".env" ]; then
    echo "📝 Loading environment variables from .env..."
    export $(cat .env | grep -v '^#' | xargs)
else
    echo "⚠️  No .env file found. Using default values."
fi

# 3. Activate and Install Backend Dependencies
echo "🐍 Setting up Backend..."
source .venv/bin/activate
pip install --upgrade pip > /dev/null
pip install -r backend/requirements.txt > /dev/null

# 4. Setup Database (SQLite for local dev)
echo "🗄️  Applying migrations (using SQLite)..."
export USE_SQLITE=True
export DEBUG=True
python backend/manage.py migrate > /dev/null

# 5. Create superuser if it doesn't exist
echo "👤 Ensuring superuser exists..."
python backend/manage.py ensure_superuser

# 6. Install Frontend Dependencies
echo "⚛️  Setting up Frontend..."
cd frontend
npm install > /dev/null
cd ..

# 7. Start Services
echo ""
echo "🌟 Starting services..."
echo "   - Backend: http://localhost:8000"
echo "   - Frontend: http://localhost:3000"
echo ""
echo "Press Ctrl+C to stop."

# Start Backend in background
python backend/manage.py runserver 0.0.0.0:8000 &

# Start Frontend in background
cd frontend
npm run dev &
cd ..

# Wait for any process to exit
wait
