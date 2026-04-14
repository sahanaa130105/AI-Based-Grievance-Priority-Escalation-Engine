import pandas as pd
import numpy as np
import os
import pickle
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.naive_bayes import MultinomialNB
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, accuracy_score
from sklearn.pipeline import Pipeline

from nlp.preprocessor import preprocess_text

MODELS_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'models')
os.makedirs(MODELS_DIR, exist_ok=True)

def load_dataset():
    dataset_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'dataset', 'grievances.csv')
    df = pd.read_csv(dataset_path)
    df['processed_text'] = df['grievance_text'].apply(preprocess_text)
    return df

def train_category_classifier(df):
    print("Training category classifier...")
    X = df['processed_text']
    y = df['category']
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    pipeline = Pipeline([
        ('tfidf', TfidfVectorizer(max_features=5000, ngram_range=(1, 2))),
        ('clf', LogisticRegression(max_iter=1000, C=1.0, random_state=42))
    ])
    
    pipeline.fit(X_train, y_train)
    y_pred = pipeline.predict(X_test)
    print(f"Category Accuracy: {accuracy_score(y_test, y_pred):.3f}")
    
    model_path = os.path.join(MODELS_DIR, 'category_model.pkl')
    with open(model_path, 'wb') as f:
        pickle.dump(pipeline, f)
    print(f"Category model saved to {model_path}")
    return pipeline

def train_priority_classifier(df):
    print("Training priority classifier...")
    X = df['processed_text']
    y = df['priority']
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    pipeline = Pipeline([
        ('tfidf', TfidfVectorizer(max_features=5000, ngram_range=(1, 2))),
        ('clf', RandomForestClassifier(n_estimators=100, random_state=42))
    ])
    
    pipeline.fit(X_train, y_train)
    y_pred = pipeline.predict(X_test)
    print(f"Priority Accuracy: {accuracy_score(y_test, y_pred):.3f}")
    
    model_path = os.path.join(MODELS_DIR, 'priority_model.pkl')
    with open(model_path, 'wb') as f:
        pickle.dump(pipeline, f)
    print(f"Priority model saved to {model_path}")
    return pipeline

def train_escalation_classifier(df):
    print("Training escalation classifier...")
    X = df['processed_text']
    y = df['escalation']
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    pipeline = Pipeline([
        ('tfidf', TfidfVectorizer(max_features=5000, ngram_range=(1, 2))),
        ('clf', MultinomialNB())
    ])
    
    pipeline.fit(X_train, y_train)
    y_pred = pipeline.predict(X_test)
    print(f"Escalation Accuracy: {accuracy_score(y_test, y_pred):.3f}")
    
    model_path = os.path.join(MODELS_DIR, 'escalation_model.pkl')
    with open(model_path, 'wb') as f:
        pickle.dump(pipeline, f)
    print(f"Escalation model saved to {model_path}")
    return pipeline

def build_similarity_index(df):
    print("Building similarity index...")
    vectorizer = TfidfVectorizer(max_features=5000, ngram_range=(1, 2))
    tfidf_matrix = vectorizer.fit_transform(df['processed_text'])
    
    vectorizer_path = os.path.join(MODELS_DIR, 'similarity_vectorizer.pkl')
    with open(vectorizer_path, 'wb') as f:
        pickle.dump(vectorizer, f)
    print(f"Similarity vectorizer saved to {vectorizer_path}")
    return vectorizer

def main():
    print("=" * 50)
    print("NLP/ML Training Pipeline")
    print("=" * 50)
    
    df = load_dataset()
    print(f"Dataset loaded: {len(df)} samples")
    print(f"Categories: {df['category'].value_counts().to_dict()}")
    print(f"Priorities: {df['priority'].value_counts().to_dict()}")
    
    train_category_classifier(df)
    train_priority_classifier(df)
    train_escalation_classifier(df)
    build_similarity_index(df)
    
    print("\n✅ All models trained and saved successfully!")

if __name__ == '__main__':
    main()
