# AI Movie Recommendation and Sentiment Analysis Platform
# NLP Sentiment Classification Engine (TF-IDF + Logistic Regression)

import re
import string
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score
from dataset import TRAINING_REVIEWS

# Custom English stop words to filter out noisy tokens from word analysis
STOP_WORDS = {
    'i', 'me', 'my', 'myself', 'we', 'our', 'ours', 'ourselves', 'you', "you're", "you've", "you'll", "you'd",
    'your', 'yours', 'yourself', 'yourselves', 'he', 'him', 'his', 'himself', 'she', "she's", 'her', 'hers',
    'herself', 'it', "it's", 'its', 'itself', 'they', 'them', 'their', 'theirs', 'themselves', 'what', 'which',
    'who', 'whom', 'this', 'that', "that'll", 'these', 'those', 'am', 'is', 'are', 'was', 'were', 'be', 'been',
    'being', 'have', 'has', 'had', 'having', 'do', 'does', 'did', 'doing', 'a', 'an', 'the', 'and', 'but', 'if',
    'or', 'because', 'as', 'until', 'while', 'of', 'at', 'by', 'for', 'with', 'about', 'against', 'between',
    'into', 'through', 'during', 'before', 'after', 'above', 'below', 'to', 'from', 'up', 'down', 'in', 'out',
    'on', 'off', 'over', 'under', 'again', 'further', 'then', 'once', 'here', 'there', 'when', 'where', 'why',
    'how', 'all', 'any', 'both', 'each', 'few', 'more', 'most', 'other', 'some', 'such', 'no', 'nor', 'only',
    'own', 'same', 'so', 'than', 'too', 'very', 's', 't', 'can', 'will', 'just', 'should', "should've", 'now',
    'd', 'll', 'm', 'o', 're', 've', 'y', 'in', 'out', 'was', 'were', 'is', 'are', 'am'
}

def preprocess_text(text):
    """
    Performs standard NLP text cleaning: case folding, HTML strip,
    punctuation removal, and basic token cleaning.
    """
    if not isinstance(text, str):
        return ""
    # Lowercase
    text = text.lower()
    # Strip HTML tags
    text = re.sub(r'<[^>]+>', '', text)
    # Remove punctuation
    text = text.translate(str.maketrans('', '', string.punctuation))
    # Remove extra spaces
    text = re.sub(r'\s+', ' ', text).strip()
    return text

class SentimentEngine:
    def __init__(self):
        self.vectorizer = TfidfVectorizer(max_features=1500, ngram_range=(1, 2))
        self.model = LogisticRegression(C=1.5, max_iter=1000, random_state=42)
        self.metrics = {}
        self.top_positive_words = []
        self.top_negative_words = []
        self.word_cloud_frequencies = {}
        
        # Train model and generate metrics
        self.train_pipeline()

    def train_pipeline(self):
        """
        Prepares training reviews, calculates train/test metrics,
        trains the final production classifier, and extracts word importance.
        """
        # Unpack raw training reviews
        cleaned_texts = [preprocess_text(review[0]) for review in TRAINING_REVIEWS]
        labels = np.array([review[1] for review in TRAINING_REVIEWS])

        # 1. Evaluate Metrics (80/20 train/test split validation)
        X_train, X_test, y_train, y_test = train_test_split(
            cleaned_texts, labels, test_size=0.2, random_state=42, stratify=labels
        )
        
        eval_vectorizer = TfidfVectorizer(max_features=1500, ngram_range=(1, 2))
        X_train_vec = eval_vectorizer.fit_transform(X_train)
        X_test_vec = eval_vectorizer.transform(X_test)
        
        eval_model = LogisticRegression(C=1.5, max_iter=1000, random_state=42)
        eval_model.fit(X_train_vec, y_train)
        
        y_pred = eval_model.predict(X_test_vec)
        
        self.metrics = {
            "accuracy": float(accuracy_score(y_test, y_pred)),
            "precision": float(precision_score(y_test, y_pred)),
            "recall": float(recall_score(y_test, y_pred)),
            "f1_score": float(f1_score(y_test, y_pred))
        }

        # 2. Train production model on 100% of reviews
        self.X_all_vec = self.vectorizer.fit_transform(cleaned_texts)
        self.model.fit(self.X_all_vec, labels)
        
        # 3. Extract word coefficient weights for visual explanations & metrics charts
        feature_names = self.vectorizer.get_feature_names_out()
        coefficients = self.model.coef_[0]
        
        word_coefs = []
        for word, coef in zip(feature_names, coefficients):
            # Ignore stop words and very short tokens in the UI coefficient listings
            if word not in STOP_WORDS and len(word) > 2:
                word_coefs.append((word, float(coef)))
                
        # Sort words by positive and negative weights
        word_coefs_sorted = sorted(word_coefs, key=lambda x: x[1], reverse=True)
        self.top_positive_words = word_coefs_sorted[:15]
        self.top_negative_words = sorted(word_coefs_sorted[-15:], key=lambda x: x[1])

        # 4. Generate word frequency counts for frontend Word Cloud
        freqs = {}
        for text in cleaned_texts:
            tokens = [t for t in text.split() if t not in STOP_WORDS and len(t) > 2]
            for token in tokens:
                freqs[token] = freqs.get(token, 0) + 1
        
        # Take the top 50 most frequent words for word cloud rendering
        sorted_freqs = sorted(freqs.items(), key=lambda x: x[1], reverse=True)[:50]
        self.word_cloud_frequencies = [{"text": word, "value": count} for word, count in sorted_freqs]

        print(f"=== NLP Sentiment Engine Trained ===")
        print(f"Validation Accuracy: {self.metrics['accuracy']:.4f}")
        print(f"Validation F1-Score: {self.metrics['f1_score']:.4f}")
        print(f"====================================")

    def analyze_review(self, review_text):
        """
        Predicts sentiment category, score (0-100% positive probability),
        and extracts matching significant terms in the review text.
        """
        cleaned = preprocess_text(review_text)
        if not cleaned:
            return {"sentiment": "Neutral", "score": 50, "highlighted_words": []}

        # Vectorize input text
        vec_text = self.vectorizer.transform([cleaned])
        
        # Predict probability
        prob_pos = self.model.predict_proba(vec_text)[0][1]
        score = int(round(prob_pos * 100))
        
        # Categorize
        if score > 55:
            sentiment = "Positive"
        elif score < 45:
            sentiment = "Negative"
        else:
            sentiment = "Neutral"

        # Find which words in user's review carried significant weight
        words_in_text = set(cleaned.split())
        highlighted_words = []
        feature_names = self.vectorizer.get_feature_names_out()
        coefficients = self.model.coef_[0]
        
        for word in words_in_text:
            if word in feature_names:
                idx = np.where(feature_names == word)[0][0]
                coef = coefficients[idx]
                if abs(coef) > 0.1:  # Significant weight
                    highlighted_words.append({
                        "word": word,
                        "weight": float(coef),
                        "polarity": "Positive" if coef > 0 else "Negative"
                    })
        
        # Sort highlighted words by absolute influence
        highlighted_words = sorted(highlighted_words, key=lambda x: abs(x["weight"]), reverse=True)[:5]

        return {
            "sentiment": sentiment,
            "score": score,
            "highlighted_words": highlighted_words
        }

# Instantiate singleton engine
sentiment_engine = SentimentEngine()
