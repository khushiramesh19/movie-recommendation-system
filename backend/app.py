# AI Movie Recommendation and Sentiment Analysis Platform
# Flask Backend Server Gateway

import os
import json
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv

from dataset import MOVIES
from sentiment_model import sentiment_engine
from recommender import movie_recommender

# Load environment variables
load_dotenv()

app = Flask(__name__)
# Enable CORS for frontend Vite development server (usually http://localhost:5173)
CORS(app, resources={r"/api/*": {"origins": "*"}})

# Global in-memory storage for user-submitted reviews, watchlists, and likes
DYNAMIC_REVIEWS = {}  # maps movie_id to list of review dicts
USERS = {}            # username -> {password, favorite_genres, liked_movies, watchlist}

USERS_FILE = os.path.join(os.path.dirname(__file__), "users.json")

# Load users from file if it exists, to support simple persistency
if os.path.exists(USERS_FILE):
    try:
        with open(USERS_FILE, 'r') as f:
            USERS = json.load(f)
    except Exception:
        USERS = {}

def save_users():
    try:
        with open(USERS_FILE, 'w') as f:
            json.dump(USERS, f)
    except Exception as e:
        print(f"Error saving users database: {e}")

# Prepopulate some demo reviews in the dynamic memory from dataset.py
for m in MOVIES:
    DYNAMIC_REVIEWS[m["id"]] = m.get("reviews", []).copy()


# --- AUTHENTICATION ENDPOINTS ---

@app.route("/api/auth/signup", methods=["POST"])
def signup():
    data = request.get_json() or {}
    username = data.get("username", "").strip()
    password = data.get("password", "").strip()
    favorite_genres = data.get("favorite_genres", [])

    if not username or not password:
        return jsonify({"error": "Username and password are required"}), 400

    if username in USERS:
        return jsonify({"error": "User already exists"}), 400

    USERS[username] = {
        "password": password,
        "favorite_genres": favorite_genres,
        "liked_movies": [],
        "watchlist": []
    }
    save_users()
    return jsonify({
        "message": "Signup successful",
        "username": username,
        "favorite_genres": favorite_genres,
        "liked_movies": [],
        "watchlist": []
    }), 201

@app.route("/api/auth/login", methods=["POST"])
def login():
    data = request.get_json() or {}
    username = data.get("username", "").strip()
    password = data.get("password", "").strip()

    if username not in USERS or USERS[username]["password"] != password:
        return jsonify({"error": "Invalid username or password"}), 401

    user = USERS[username]
    return jsonify({
        "message": "Login successful",
        "username": username,
        "favorite_genres": user.get("favorite_genres", []),
        "liked_movies": user.get("liked_movies", []),
        "watchlist": user.get("watchlist", [])
    })

@app.route("/api/auth/user-update", methods=["POST"])
def update_user_preferences():
    data = request.get_json() or {}
    username = data.get("username", "")
    
    if username not in USERS:
        return jsonify({"error": "User not found"}), 404
        
    user = USERS[username]
    if "liked_movies" in data:
        user["liked_movies"] = data["liked_movies"]
    if "watchlist" in data:
        user["watchlist"] = data["watchlist"]
    if "favorite_genres" in data:
        user["favorite_genres"] = data["favorite_genres"]
        
    save_users()
    return jsonify({
        "message": "Preferences updated",
        "liked_movies": user["liked_movies"],
        "watchlist": user["watchlist"],
        "favorite_genres": user["favorite_genres"]
    })


# --- MOVIE RETRIEVAL ENDPOINTS ---

@app.route("/api/movies", methods=["GET"])
def get_movies():
    genre = request.args.get("genre", "")
    
    if genre:
        filtered = [m for m in MOVIES if genre.lower() in [g.lower() for g in m["genres"]]]
        return jsonify(filtered)
        
    return jsonify(MOVIES)

@app.route("/api/movies/<movie_id>", methods=["GET"])
def get_movie_detail(movie_id):
    # Find movie
    movie = next((m for m in MOVIES if m["id"] == movie_id), None)
    if not movie:
        return jsonify({"error": "Movie not found"}), 404
        
    m_copy = movie.copy()
    # Inject dynamically accumulated user reviews
    m_copy["reviews"] = DYNAMIC_REVIEWS.get(movie_id, [])
    # Inject content-based recommendations ("Because you watched...")
    m_copy["similar_movies"] = movie_recommender.get_similar_movies(movie_id, limit=5)
    
    return jsonify(m_copy)


# --- SEARCH & AUTOCOMPLETE ---

@app.route("/api/search", methods=["GET"])
def search_movies():
    query = request.args.get("q", "").strip().lower()
    
    if not query:
        return jsonify([])
        
    results = []
    for m in MOVIES:
        title = m["title"].lower()
        director = m["director"].lower()
        cast = [c.lower() for c in m["cast"]]
        genres = [g.lower() for g in m["genres"]]
        overview = m["overview"].lower()
        
        # Matches title, director, cast, genres, or overview keywords
        if (query in title or 
            query in director or 
            any(query in c for c in cast) or 
            any(query in g for g in genres) or
            query in overview):
            results.append(m)
            
    return jsonify(results)

@app.route("/api/search/suggestions", methods=["GET"])
def search_suggestions():
    query = request.args.get("q", "").strip().lower()
    if not query or len(query) < 2:
        return jsonify([])
        
    suggestions = []
    # Match titles
    for m in MOVIES:
        if query in m["title"].lower():
            suggestions.append({"type": "movie", "text": m["title"], "id": m["id"]})
    # Match directors
    for m in MOVIES:
        if query in m["director"].lower():
            d_name = m["director"]
            if not any(s["text"] == d_name for s in suggestions):
                suggestions.append({"type": "director", "text": d_name})
    # Match actors
    for m in MOVIES:
        for actor in m["cast"]:
            if query in actor.lower():
                if not any(s["text"] == actor for s in suggestions):
                    suggestions.append({"type": "cast", "text": actor})
    
    # Cap at top 8 suggestions
    return jsonify(suggestions[:8])


# --- RECOMMENDATION ENGINE ENDPOINTS ---

@app.route("/api/recommendations/mood", methods=["GET"])
def get_mood_recs():
    mood = request.args.get("mood", "")
    if not mood:
        return jsonify({"error": "Mood query parameter is required"}), 400
        
    recs = movie_recommender.get_mood_recommendations(mood, limit=6)
    return jsonify(recs)

@app.route("/api/recommendations/hybrid", methods=["POST"])
def get_hybrid_recs():
    data = request.get_json() or {}
    liked_ids = data.get("liked_movies", [])
    favorite_genres = data.get("favorite_genres", [])
    watchlist_ids = data.get("watchlist", [])
    limit = data.get("limit", 6)
    
    recs = movie_recommender.get_hybrid_recommendations(
        liked_ids=liked_ids,
        favorite_genres=favorite_genres,
        watchlist_ids=watchlist_ids,
        limit=limit
    )
    return jsonify(recs)


# --- NLP SENTIMENT CLASSIFICATION ---

@app.route("/api/sentiment/analyze", methods=["POST"])
def analyze_sentiment():
    data = request.get_json() or {}
    review_text = data.get("review", "").strip()
    movie_id = data.get("movie_id", None)
    author = data.get("author", "Anonymous").strip()

    if not review_text:
        return jsonify({"error": "Review text is required"}), 400

    # Analyze review via NLP
    analysis = sentiment_engine.analyze_review(review_text)

    # If associated with a movie, append it to dynamic review store in real-time
    if movie_id and any(m["id"] == movie_id for m in MOVIES):
        if movie_id not in DYNAMIC_REVIEWS:
            DYNAMIC_REVIEWS[movie_id] = []
        
        # Save review details
        new_review = {
            "author": author or "CineUser",
            "content": review_text,
            "sentiment": analysis["sentiment"],
            "score": analysis["score"]
        }
        DYNAMIC_REVIEWS[movie_id].insert(0, new_review)  # Place at top of reviews

    return jsonify({
        "analysis": analysis,
        "movie_id": movie_id
    })


# --- ML METRICS & TRENDING DASHBOARD ---

@app.route("/api/dashboard/stats", methods=["GET"])
def get_dashboard_stats():
    # Catalog breakdown
    genre_counts = {}
    for m in MOVIES:
        for g in m["genres"]:
            genre_counts[g] = genre_counts.get(g, 0) + 1
            
    trending_genres = [{"genre": g, "count": count} for g, count in sorted(genre_counts.items(), key=lambda x: x[1], reverse=True)]

    # Top-rated movies
    top_rated = sorted(
        [{"title": m["title"], "rating": m["rating"], "id": m["id"]} for m in MOVIES],
        key=lambda x: x["rating"],
        reverse=True
    )[:5]

    # Combine NLP metrics + Top keywords + Catalog stats
    return jsonify({
        "nlp_metrics": sentiment_engine.metrics,
        "top_positive_words": sentiment_engine.top_positive_words,
        "top_negative_words": sentiment_engine.top_negative_words,
        "word_cloud_frequencies": sentiment_engine.word_cloud_frequencies,
        "trending_genres": trending_genres,
        "top_rated": top_rated,
        "total_movies": len(MOVIES),
        "dataset_name": "IMDb / NLP CineMind Movie Corpus"
    })


# --- CHATBOT ASSISTANT ---

@app.route("/api/chat", methods=["POST"])
def chatbot_assistant():
    data = request.get_json() or {}
    message = data.get("message", "").strip().lower()
    
    if not message:
        return jsonify({"reply": "Hello! Ask me for any movie recommendation or type a specific request.", "movies": []})
        
    reply = ""
    recs = []
    
    # 1. Parse moods
    matched_mood = None
    for m in ["happy", "sad", "excited", "romantic", "anxious", "scary"]:
        if m in message:
            matched_mood = m.capitalize()
            if m == "scary":
                matched_mood = "Anxious"  # maps scary to Anxious/Horror
            break
            
    if matched_mood:
        recs = movie_recommender.get_mood_recommendations(matched_mood, limit=4)
        reply = f"I sense you are feeling a bit **{matched_mood.lower()}**! Here are some movies handpicked from my AI mood recommendation engine:"
        return jsonify({"reply": reply, "movies": recs})
        
    # 2. Parse genres
    matched_genre = None
    for g in ["action", "romance", "thriller", "comedy", "horror", "sci-fi"]:
        # accommodate sci fi spacing
        if g in message or (g == "sci-fi" and "sci fi" in message):
            matched_genre = "Sci-Fi" if g == "sci-fi" else g.capitalize()
            break
            
    # 3. Parse specific queries: Christopher Nolan or director search
    nolan_match = "nolan" in message
    cameron_match = "cameron" in message
    dicaprio_match = "dicaprio" in message or "leo" in message
    reeves_match = "reeves" in message or "keanu" in message
    
    if nolan_match:
        recs = [m for m in MOVIES if "nolan" in m["director"].lower()][:4]
        reply = "Christopher Nolan is a master of structural storytelling. Here are his mind-bending titles available in our database:"
    elif cameron_match:
        recs = [m for m in MOVIES if "cameron" in m["director"].lower()][:4]
        reply = "Here are blockbusters directed by the visionary James Cameron:"
    elif dicaprio_match:
        recs = [m for m in MOVIES if any("dicaprio" in c.lower() for c in m["cast"])][:4]
        reply = "Here are some top-tier movies starring Leonardo DiCaprio from our collection:"
    elif reeves_match:
        recs = [m for m in MOVIES if any("reeves" in c.lower() for c in m["cast"])][:4]
        reply = "Excellent choice! Here are action-packed movies starring Keanu Reeves:"
    elif matched_genre:
        recs = [m for m in MOVIES if matched_genre.lower() in [genre.lower() for genre in m["genres"]]][:4]
        reply = f"Ah, you're in the mood for some **{matched_genre}**! Here are some top-rated suggestions:"
    elif "recommend" in message or "suggest" in message or "best" in message:
        # Revert to general top ratings
        recs = sorted(MOVIES, key=lambda x: x["rating"], reverse=True)[:4]
        reply = "Based on general user satisfaction ratings, here are the top-trending picks that you should check out:"
    else:
        # Conversational fallback explanation
        reply = ("I'm your CineMind AI Assistant! 🍿<br/><br/>"
                 "Try asking me things like:<br/>"
                 "• *'Suggest some happy comedies'*<br/>"
                 "• *'What are some action movies?'*<br/>"
                 "• *'Do you have movies by Christopher Nolan?'*<br/>"
                 "• *'Recommend something romantic'*")
                 
    return jsonify({"reply": reply, "movies": recs})


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=True)
