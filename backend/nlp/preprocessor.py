import re
import string
import nltk
from nltk.tokenize import word_tokenize
from nltk.corpus import stopwords
from nltk.stem import WordNetLemmatizer

# Download required NLTK data
def download_nltk_data():
    packages = ['punkt', 'stopwords', 'wordnet', 'omw-1.4', 'averaged_perceptron_tagger', 'punkt_tab']
    for pkg in packages:
        try:
            nltk.download(pkg, quiet=True)
        except Exception:
            pass

download_nltk_data()

lemmatizer = WordNetLemmatizer()
stop_words = set(stopwords.words('english'))

URGENCY_KEYWORDS = [
    'urgent', 'urgently', 'emergency', 'immediately', 'dangerous', 'danger',
    'unsafe', 'tomorrow', 'today', 'critical', 'serious', 'harassment',
    'electrical', 'fire', 'assault', 'threat', 'leak', 'broken', 'repeated',
    'unresolved', 'no action', 'harassment', 'ragging', 'accident', 'injury',
    'stranded', 'attacked', 'missing', 'stolen', 'abusive', 'threatening',
    'explosive', 'chemical', 'flood', 'deadline', 'exam tomorrow', 'visa'
]

def preprocess_text(text):
    """Full NLP preprocessing pipeline."""
    if not text or not isinstance(text, str):
        return ""
    
    # Step 1: Lowercase
    text = text.lower()
    
    # Step 2: Remove special characters and punctuation
    text = re.sub(r'[^a-zA-Z\s]', ' ', text)
    
    # Step 3: Remove extra whitespace
    text = re.sub(r'\s+', ' ', text).strip()
    
    # Step 4: Tokenize
    try:
        tokens = word_tokenize(text)
    except Exception:
        tokens = text.split()
    
    # Step 5: Remove stopwords and short tokens
    tokens = [t for t in tokens if t not in stop_words and len(t) > 2]
    
    # Step 6: Lemmatize
    tokens = [lemmatizer.lemmatize(t) for t in tokens]
    
    return ' '.join(tokens)

def detect_urgency_keywords(text):
    """Detect urgency-related keywords in the raw text."""
    text_lower = text.lower()
    found = []
    for kw in URGENCY_KEYWORDS:
        if kw in text_lower:
            found.append(kw)
    return found

def get_word_count(text):
    return len(text.split()) if text else 0
