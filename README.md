# AI Movie Recommendation & Sentiment Analysis Platform

An intelligent, Netflix-inspired movie exploration platform combining high-fidelity web engineering with state-of-the-art Natural Language Processing (NLP) and Machine Learning (ML) techniques. This platform offers real-time personalized recommendations, interactive sentiment classification of reviews, an automated AI chatbot assistant, and visual dashboards depicting ML evaluation metrics.

---

## Key Features

1. **Netflix-Style Glassmorphic UI**: High-end dark theme complete with backdrop-filter glassmorphism, horizontal touch-scroll carousels, responsive scale-on-hover cards, embedded YouTube trailers, and elegant modals.
2. **Dual-Core Recommendation Engine**:
   - **Content-Based Similarity**: Computes high-dimensional text vectors and evaluates similarity using **Cosine Similarity** on combined genre, cast, director, and plot details.
   - **Mood-Based Engine**: Translates user mood selections (Happy, Sad, Excited, Romantic, Anxious) into prioritized genre weights to suggest the perfect cinematic match.
3. **NLP Sentiment Classifier**:
   - Trains a live **Logistic Regression** classifier on a robust dataset of movie reviews utilizing **TF-IDF Vectorization** (Term Frequency-Inverse Document Frequency) and custom text preprocessing (tokenization, stop-word elimination, and case folding).
   - Classifies custom user-written reviews into **Positive**, **Negative**, or **Neutral** in real-time, outputting percentage scores.
4. **AI Chatbot Assistant**: An embedded floating conversational agent capable of understanding search intent (e.g., *"Show me scary sci-fi movies"* or *"I want something romantic"*) and returning clickable recommendation cards.
5. **ML Metrics Dashboard**: A live presentation deck showcasing **Accuracy, Precision, Recall, and F1-score** alongside visual breakdowns of the sentiment engine, designed specifically to impress during technical viva exams and presentations.
6. **Zero-Config Mode & Production Security**:
   - **Zero-Config**: Works 100% out of the box with a rich pre-packaged movie database, requiring zero API subscriptions or key setup.
   - **Bulletproof Security**: Implements environment isolation via `.env` files. A comprehensive `.gitignore` configuration guarantees that keys are never pushed to GitHub or compromised.

---

## Technical Stack

- **Frontend**: React.js (Vite configuration), Tailwind CSS, Axios, Lucide React (icons), and custom SVG visualizations.
- **Backend**: Python, Flask, Flask-CORS, python-dotenv.
- **Machine Learning / NLP**: Scikit-Learn (TF-IDF Vectorizer & Logistic Regression Classifier), Pandas, NumPy, NLTK.

---

## Directory Structure

```
ai-movie-recommendation-sentiment/
├── backend/                  # Flask REST API & Machine Learning core
│   ├── app.py                # Server Gateway & Endpoints
│   ├── dataset.py            # Pre-packaged Movie & Sentiment review database
│   ├── sentiment_model.py    # NLP pre-processing & model training pipeline
│   ├── recommender.py        # Cosine similarity and Mood calculation logics
│   ├── requirements.txt      # Python dependencies
│   ├── .env.example          # Safe template showing environment parameters
│   └── .gitignore            # Backend-specific ignore directives
├── frontend/                 # React UI
│   ├── src/                  # React source components
│   ├── tailwind.config.js    # Styling configurations
│   ├── package.json          # Node dependencies
│   └── .gitignore            # Frontend-specific ignore directives
└── .gitignore                # Root-level ignore rules
```

---

## Security (Anti-Leak Guarantee)

This project has been engineered with a robust safety structure. A `.gitignore` file at the root blocks `.env` configuration files from ever leaving your machine. If you want to use external APIs like TMDB or YouTube:
1. Create a `.env` file in the `backend/` directory.
2. Fill in the keys using `backend/.env.example` as a template.
3. If no `.env` is created, the system automatically falls back to the high-quality local dataset!

---

## Setup & Running Instructions

### 1. Backend Setup (Flask)
Navigate to the `backend` directory:
```bash
cd backend
```
Create a virtual environment and activate it:
```bash
# Windows
python -m venv venv
venv\Scripts\activate

# macOS/Linux
python3 -m venv venv
source venv/bin/activate
```
Install dependencies:
```bash
pip install -r requirements.txt
```
Run the server:
```bash
python app.py
```
*The server will boot up and automatically train the Sentiment Classifier, outputting its training scores in the terminal!*

### 2. Frontend Setup (React + Vite)
Open a new terminal and navigate to the `frontend` directory:
```bash
cd frontend
```
Install npm packages:
```bash
npm install
```
Start the development server:
```bash
npm run dev
```
Open `http://localhost:5173` in your browser and enjoy the platform!
