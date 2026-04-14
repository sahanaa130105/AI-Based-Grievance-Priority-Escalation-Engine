<<<<<<< HEAD
# AI-Based-Grievance-Priority-Escalation-Engine
=======
# 🧠 AI-Based Grievance Priority & Escalation Engine

A full-stack NLP-powered grievance management platform that automatically classifies, prioritizes, and escalates complaints using Machine Learning.

---

## 🚀 Features

### NLP Intelligence
- **Text Preprocessing**: Lowercase → Punctuation removal → Tokenization → Stopword removal → Lemmatization
- **TF-IDF Vectorization**: 5000 features with bigrams for rich feature extraction
- **Category Classification**: Logistic Regression trained on labeled complaint data
- **Priority Prediction**: Random Forest (Low / Medium / High / Critical)
- **Escalation Detection**: Naive Bayes + hybrid rule-based engine
- **Sentiment Analysis**: VADER (70%) + TextBlob (30%) ensemble
- **Duplicate Detection**: Cosine Similarity with 0.65 threshold
- **Department Routing**: Automatic based on predicted category

### User Module
- Register/Login with JWT authentication
- Submit grievances with title + description
- Upload image/PDF/document attachments
- Receive auto-generated complaint ID (GRV-YEAR-XXXXXX)
- View instant AI prediction results
- Track complaint status without login
- View all personal complaints with filters

### Admin Module
- Secure admin login (default: admin@grievance.com / Admin@123)
- View all grievances with search/filter/sort
- Update complaint status with notes
- Assign/reassign department
- Add remarks/notes to complaints
- Analytics dashboard with Recharts visualizations
- View escalated complaints separately

### Analytics Dashboard
- Total, Pending, In Progress, Resolved, Escalated, Critical counts
- Category-wise bar chart
- Priority-wise pie chart
- Department-wise bar chart
- Monthly trend line chart
- Sentiment distribution pie chart
- Real-time activity feed

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js 18, Tailwind CSS, Framer Motion, Recharts, React Router DOM v6, Axios |
| Backend | Python Flask, Flask-CORS, Flask-PyMongo |
| NLP/ML | NLTK, Scikit-learn, TextBlob, VADER, TF-IDF, Logistic Regression, Random Forest, Naive Bayes |
| Database | MongoDB |
| Auth | JWT + Bcrypt |

---

## 📁 Project Structure

```
grievance-priority-engine/
├── backend/
│   ├── app.py                  # Main Flask application
│   ├── config.py               # Configuration
│   ├── requirements.txt
│   ├── .env.example
│   ├── models/
│   │   └── schemas.py          # MongoDB document schemas
│   ├── nlp/
│   │   ├── preprocessor.py     # Text preprocessing pipeline
│   │   ├── train.py            # ML model training script
│   │   └── predictor.py        # Prediction + sentiment + similarity
│   ├── routes/
│   │   ├── auth.py             # Auth APIs
│   │   ├── grievances.py       # Grievance APIs
│   │   └── analytics.py        # Analytics APIs
│   ├── utils/
│   │   └── auth.py             # JWT utilities
│   ├── models/                 # Saved ML models (auto-generated)
│   └── uploads/                # File attachments
├── frontend/
│   ├── public/index.html
│   ├── src/
│   │   ├── App.js
│   │   ├── index.js
│   │   ├── index.css
│   │   ├── services/api.js
│   │   ├── utils/
│   │   │   ├── AuthContext.js
│   │   │   └── helpers.js
│   │   ├── components/
│   │   │   ├── common/         # Navbar, Badges, StatCard, Loaders
│   │   │   ├── admin/          # AdminSidebar
│   │   │   └── ProtectedRoute.jsx
│   │   └── pages/
│   │       ├── Home.jsx
│   │       ├── About.jsx
│   │       ├── Auth.jsx        # Login, Register, AdminLogin
│   │       ├── SubmitGrievance.jsx
│   │       ├── MyComplaints.jsx
│   │       ├── ComplaintDetails.jsx
│   │       ├── TrackComplaint.jsx
│   │       ├── AdminDashboard.jsx
│   │       ├── AdminGrievances.jsx
│   │       ├── AdminGrievanceReview.jsx
│   │       └── AdminExtra.jsx  # Escalated + Analytics
└── dataset/
    └── grievances.csv          # 100-row labeled training data
```

---

## ⚙️ Setup Instructions

### Prerequisites
- Python 3.9+
- Node.js 18+
- MongoDB (running locally on port 27017)

### 1. Clone / Extract the project

```bash
cd grievance-priority-engine
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment (recommended)
python -m venv venv
source venv/bin/activate      # Linux/Mac
# venv\Scripts\activate       # Windows

# Install dependencies
pip install -r requirements.txt

# Copy env file
cp .env.example .env

# Train ML models (required before first run)
python nlp/train.py

# Start backend server
python app.py
```

The backend will start on **http://localhost:5000**

On first run, it automatically creates:
- Default admin: `admin@grievance.com` / `Admin@123`
- Trained ML models in `backend/models/`

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Copy env file
cp .env.example .env

# Start development server
npm start
```

The frontend will open at **http://localhost:3000**

---

## 🔑 Default Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@grievance.com | Admin@123 |
| User | Register a new account | — |

---

## 📡 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | User login |
| POST | /api/auth/admin/login | Admin login |
| GET | /api/auth/me | Get current user |

### Grievances
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/grievances | Submit grievance (NLP processing) |
| GET | /api/grievances | Get all (admin) |
| GET | /api/grievances/my | Get user's own complaints |
| GET | /api/grievances/:id | Get by complaint ID |
| GET | /api/grievances/track/:id | Public tracking |
| PUT | /api/grievances/:id/status | Update status (admin) |
| POST | /api/grievances/:id/remarks | Add remark (admin) |
| GET | /api/grievances/escalated | Escalated list (admin) |

### Analytics
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/analytics/overview | Counts dashboard |
| GET | /api/analytics/category | Category breakdown |
| GET | /api/analytics/priority | Priority breakdown |
| GET | /api/analytics/department | Department breakdown |
| GET | /api/analytics/monthly | Monthly trends |
| GET | /api/analytics/sentiment | Sentiment distribution |
| GET | /api/analytics/recent-activity | Activity feed |

---

## 🧠 NLP Pipeline Details

### Preprocessing Steps
1. Lowercase conversion
2. Regex-based punctuation/special char removal
3. NLTK word tokenization
4. Stopword removal (NLTK English corpus)
5. WordNet lemmatization

### ML Models
| Task | Algorithm | Features |
|------|-----------|---------|
| Category | Logistic Regression | TF-IDF (5000, bigrams) |
| Priority | Random Forest (100 trees) | TF-IDF (5000, bigrams) |
| Escalation | Multinomial Naive Bayes | TF-IDF (5000, bigrams) |
| Similarity | Cosine Similarity | TF-IDF vectors |

### Escalation Rules (Hybrid)
Escalation triggers if ANY of:
- ML model predicts "Yes"
- Priority is High or Critical
- Urgency keywords detected
- Safety language detected
- Sentiment score ≤ -0.5
- Repeated/unresolved keywords found

### Sentiment Analysis
- VADER compound score (weight: 70%)
- TextBlob polarity (weight: 30%)
- Final: Positive (≥0.05), Negative (≤-0.05), Neutral

---

## 📊 Complaint Categories & Routing

| Category | Department |
|----------|-----------|
| Academic | Academic Cell |
| Hostel | Hostel Office |
| Technical | IT Support |
| Infrastructure | Maintenance |
| Finance | Accounts |
| Safety | Safety/Security Team |
| Examination | Exam Cell |
| Administration | Admin Office |
| Transport | Transport Office |
| HR | HR Department |

---

## 📦 Priority Levels

| Level | Meaning | Est. Resolution |
|-------|---------|----------------|
| Low | Minor inconvenience | 7-10 business days |
| Medium | Moderate issue | 3-5 business days |
| High | Urgent operational issue | 1-2 business days |
| Critical | Dangerous/emergency | Within 24 hours |
>>>>>>> def4ade5 (Initial commit)

#   A I - B a s e d - G r i e v a n c e - P r i o r i t y - E s c a l a t i o n - E n g i n e  
 