#!/bin/bash
# Quick setup script for GrievanceAI

echo "============================================"
echo "  GrievanceAI - Setup Script"
echo "============================================"

# Check MongoDB
if command -v mongod &> /dev/null; then
    echo "✅ MongoDB found"
else
    echo "⚠️  MongoDB not found. Please install MongoDB first."
    echo "    https://www.mongodb.com/try/download/community"
fi

# Backend setup
echo ""
echo "Setting up Backend..."
cd backend

if [ ! -d "venv" ]; then
    python3 -m venv venv
    echo "✅ Virtual environment created"
fi

source venv/bin/activate 2>/dev/null || source venv/Scripts/activate 2>/dev/null

pip install -r requirements.txt -q
echo "✅ Backend dependencies installed"

cp .env.example .env 2>/dev/null && echo "✅ .env created" || echo "ℹ️  .env already exists"

echo "Training NLP models..."
python nlp/train.py
echo "✅ ML models trained and saved"

cd ..

# Frontend setup
echo ""
echo "Setting up Frontend..."
cd frontend

cp .env.example .env 2>/dev/null && echo "✅ Frontend .env created" || echo "ℹ️  .env already exists"

npm install --silent
echo "✅ Frontend dependencies installed"

cd ..

echo ""
echo "============================================"
echo "  ✅ Setup Complete!"
echo "============================================"
echo ""
echo "To start the application:"
echo ""
echo "  Terminal 1 (Backend):"
echo "    cd backend"
echo "    source venv/bin/activate"
echo "    python app.py"
echo ""
echo "  Terminal 2 (Frontend):"
echo "    cd frontend"
echo "    npm start"
echo ""
echo "  Admin Login: admin@grievance.com / Admin@123"
echo "  Frontend:    http://localhost:3000"
echo "  Backend API: http://localhost:5000"
echo ""
