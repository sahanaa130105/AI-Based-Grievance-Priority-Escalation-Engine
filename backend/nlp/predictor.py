import os
import pickle
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity
from textblob import TextBlob
from nltk.sentiment.vader import SentimentIntensityAnalyzer
import nltk

nltk.download('vader_lexicon', quiet=True)

from nlp.preprocessor import preprocess_text, detect_urgency_keywords

MODELS_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'models')

DEPARTMENT_MAP = {
    'Technical': 'IT Support',
    'Hostel': 'Hostel Office',
    'Finance': 'Accounts',
    'Academic': 'Academic Cell',
    'Infrastructure': 'Maintenance',
    'Safety': 'Safety/Security Team',
    'Examination': 'Exam Cell',
    'Administration': 'Admin Office',
    'Transport': 'Transport Office',
    'HR': 'HR Department'
}

RESOLUTION_TIME_MAP = {
    'Low': '7-10 business days',
    'Medium': '3-5 business days',
    'High': '1-2 business days',
    'Critical': 'Within 24 hours'
}

ESCALATION_REASONS = {
    'priority': 'High/Critical priority level detected',
    'keywords': 'Urgency keywords detected in complaint text',
    'safety': 'Safety-related language detected',
    'sentiment': 'Strongly negative sentiment detected',
    'repeated': 'Repeated/unresolved issue mentioned'
}

REPEATED_KEYWORDS = ['repeated', 'again', 'multiple times', 'unresolved', 'no action', 'still pending', 'already complained']
SAFETY_KEYWORDS = ['dangerous', 'unsafe', 'hazard', 'fire', 'electrical', 'assault', 'harassment', 'ragging', 'threat', 'leak', 'attack']

def load_models():
    models = {}
    model_files = {
        'category': 'category_model.pkl',
        'priority': 'priority_model.pkl',
        'escalation': 'escalation_model.pkl',
        'similarity_vectorizer': 'similarity_vectorizer.pkl'
    }
    for key, filename in model_files.items():
        path = os.path.join(MODELS_DIR, filename)
        if os.path.exists(path):
            with open(path, 'rb') as f:
                models[key] = pickle.load(f)
    return models

_models = None

def get_models():
    global _models
    if _models is None:
        _models = load_models()
    return _models

def analyze_sentiment(text):
    """Analyze sentiment using VADER and TextBlob ensemble."""
    try:
        sid = SentimentIntensityAnalyzer()
        vader_scores = sid.polarity_scores(text)
        vader_compound = vader_scores['compound']
        
        blob = TextBlob(text)
        textblob_score = blob.sentiment.polarity
        
        # Ensemble: weighted average
        sentiment_score = round((vader_compound * 0.7 + textblob_score * 0.3), 4)
        
        if sentiment_score >= 0.05:
            sentiment_label = 'Positive'
        elif sentiment_score <= -0.05:
            sentiment_label = 'Negative'
        else:
            sentiment_label = 'Neutral'
        
        return {
            'score': sentiment_score,
            'label': sentiment_label,
            'vader': vader_compound,
            'textblob': textblob_score
        }
    except Exception as e:
        return {'score': 0.0, 'label': 'Neutral', 'vader': 0.0, 'textblob': 0.0}

def check_escalation(text, priority, urgency_keywords, sentiment_score):
    """Hybrid AI + rule-based escalation detection."""
    reasons = []
    text_lower = text.lower()
    
    # Rule 1: High/Critical priority
    if priority in ['High', 'Critical']:
        reasons.append(ESCALATION_REASONS['priority'])
    
    # Rule 2: Urgency keywords
    if len(urgency_keywords) > 0:
        reasons.append(ESCALATION_REASONS['keywords'])
    
    # Rule 3: Safety keywords
    safety_found = [kw for kw in SAFETY_KEYWORDS if kw in text_lower]
    if safety_found:
        reasons.append(ESCALATION_REASONS['safety'])
    
    # Rule 4: Strongly negative sentiment
    if sentiment_score <= -0.5:
        reasons.append(ESCALATION_REASONS['sentiment'])
    
    # Rule 5: Repeated complaint
    repeated_found = [kw for kw in REPEATED_KEYWORDS if kw in text_lower]
    if repeated_found:
        reasons.append(ESCALATION_REASONS['repeated'])
    
    escalation = len(reasons) > 0
    return escalation, reasons

def check_similarity(text, existing_texts, threshold=0.65):
    """Check if similar complaint exists using TF-IDF + Cosine Similarity."""
    models = get_models()
    if 'similarity_vectorizer' not in models or not existing_texts:
        return False, 0.0, None
    
    try:
        vectorizer = models['similarity_vectorizer']
        processed_text = preprocess_text(text)
        processed_existing = [preprocess_text(t) for t in existing_texts]
        
        # Transform
        query_vec = vectorizer.transform([processed_text])
        existing_vecs = vectorizer.transform(processed_existing)
        
        similarities = cosine_similarity(query_vec, existing_vecs)[0]
        max_sim = float(np.max(similarities))
        max_idx = int(np.argmax(similarities))
        
        is_similar = max_sim >= threshold
        return is_similar, round(max_sim, 4), max_idx if is_similar else None
    except Exception as e:
        return False, 0.0, None

def predict_grievance(title, description, existing_complaints=None):
    """Main prediction function - runs full NLP pipeline."""
    models = get_models()
    
    full_text = f"{title} {description}"
    processed_text = preprocess_text(full_text)
    
    # Category prediction
    category = 'General'
    category_proba = {}
    if 'category' in models:
        try:
            category = models['category'].predict([processed_text])[0]
            proba = models['category'].predict_proba([processed_text])[0]
            classes = models['category'].classes_
            category_proba = {cls: round(float(p), 3) for cls, p in zip(classes, proba)}
        except Exception:
            pass
    
    # Priority prediction
    priority = 'Medium'
    if 'priority' in models:
        try:
            priority = models['priority'].predict([processed_text])[0]
        except Exception:
            pass
    
    # Escalation prediction (ML-based)
    ml_escalation = 'No'
    if 'escalation' in models:
        try:
            ml_escalation = models['escalation'].predict([processed_text])[0]
        except Exception:
            pass
    
    # Sentiment analysis
    sentiment_result = analyze_sentiment(full_text)
    
    # Urgency keywords detection
    urgency_keywords = detect_urgency_keywords(full_text)
    
    # Rule-based escalation (hybrid)
    rule_escalation, escalation_reasons = check_escalation(
        full_text, priority, urgency_keywords, sentiment_result['score']
    )
    
    # Final escalation: ML OR rules
    final_escalation = (ml_escalation == 'Yes') or rule_escalation
    
    # Department assignment
    department = DEPARTMENT_MAP.get(category, 'Admin Office')
    
    # Resolution time
    estimated_resolution = RESOLUTION_TIME_MAP.get(priority, '3-5 business days')
    
    # Similarity check
    is_similar = False
    similarity_score = 0.0
    similar_idx = None
    similar_complaint_id = None
    
    if existing_complaints:
        existing_texts = [f"{c.get('title','')} {c.get('description','')}" for c in existing_complaints]
        is_similar, similarity_score, similar_idx = check_similarity(full_text, existing_texts)
        if is_similar and similar_idx is not None:
            similar_complaint_id = existing_complaints[similar_idx].get('complaint_id')
    
    return {
        'category': category,
        'category_confidence': category_proba,
        'priority': priority,
        'escalation': 'Yes' if final_escalation else 'No',
        'escalation_reasons': escalation_reasons,
        'department': department,
        'sentiment_score': sentiment_result['score'],
        'sentiment_label': sentiment_result['label'],
        'urgency_keywords': urgency_keywords,
        'estimated_resolution': estimated_resolution,
        'is_similar': is_similar,
        'similarity_score': similarity_score,
        'similar_complaint_id': similar_complaint_id
    }
