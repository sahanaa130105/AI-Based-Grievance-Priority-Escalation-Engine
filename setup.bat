@echo off
echo ============================================
echo   GrievanceAI - Setup Script (Windows)
echo ============================================

echo.
echo Setting up Backend...
cd backend

python -m venv venv
call venv\Scripts\activate.bat

pip install -r requirements.txt
echo Backend dependencies installed

copy .env.example .env 2>nul

echo Training NLP models...
python nlp/train.py
echo ML models trained

cd ..

echo.
echo Setting up Frontend...
cd frontend

copy .env.example .env 2>nul
npm install
echo Frontend dependencies installed

cd ..

echo.
echo ============================================
echo   Setup Complete!
echo ============================================
echo.
echo Terminal 1 (Backend):
echo   cd backend ^&^& venv\Scripts\activate ^&^& python app.py
echo.
echo Terminal 2 (Frontend):
echo   cd frontend ^&^& npm start
echo.
echo Admin: admin@grievance.com / Admin@123
echo Frontend: http://localhost:3000
pause
