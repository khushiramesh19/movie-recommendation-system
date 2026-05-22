# AI Movie Recommendation and Sentiment Analysis Platform
# Recommendation Engine (Content-Based Cosine Similarity & Hybrid Personalization)

import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from dataset import MOVIES

# Mood mapping to genre weights
MOOD_GENRE_MAP = {
    "Happy": {"Comedy": 1.0, "Romance": 0.5, "Sci-Fi": 0.2},
    "Sad": {"Romance": 0.8, "Comedy": 0.7, "Sci-Fi": 0.4},
    "Excited": {"Action": 1.0, "Thriller": 0.8, "Sci-Fi": 0.7},
    "Romantic": {"Romance": 1.0, "Comedy": 0.5, "Thriller": 0.2},
    "Anxious": {"Thriller": 1.0, "Horror": 1.0, "Sci-Fi": 0.3}
}

class MovieRecommender:
    def __init__(self):
        self.movies = MOVIES
        self.movie_id_map = {m["id"]: idx for idx, m in enumerate(self.movies)}
        self.similarity_matrix = None
        self.vectorizer = TfidfVectorizer(stop_words='english', max_features=1000)
        
        # Fit content-based similarity on boot
        self.compute_content_similarities()

    def compute_content_similarities(self):
        """
        Creates a 'metadata soup' for each movie combining genres, director,
        cast, and plot overview, then vectorizes and calculates cosine similarities.
        """
        soups = []
        for movie in self.movies:
            genres = " ".join(movie["genres"])
            cast = " ".join(movie["cast"])
            director = movie["director"]
            overview = movie["overview"]
            
            # Weighted soup: director and genres repeated to give them higher importance in cosine similarity
            soup = f"{genres} {genres} {director} {director} {cast} {overview}"
            soups.append(soup)
            
        tfidf_matrix = self.vectorizer.fit_transform(soups)
        self.similarity_matrix = cosine_similarity(tfidf_matrix, tfidf_matrix)
        print(f"=== Content-Based Cosine Similarity Matrix Built ({len(self.movies)}x{len(self.movies)}) ===")

    def get_similar_movies(self, movie_id, limit=6):
        """
        Retrieves top similar movies using cosine similarity.
        """
        if movie_id not in self.movie_id_map:
            return []
            
        idx = self.movie_id_map[movie_id]
        
        # Get similarity scores for all movies against this one
        sim_scores = list(enumerate(self.similarity_matrix[idx]))
        
        # Sort by similarity score descending
        sim_scores = sorted(sim_scores, key=lambda x: x[1], reverse=True)
        
        # Filter out the movie itself, and take the top N
        similar_movies = []
        for item_idx, score in sim_scores:
            if item_idx == idx:
                continue
            movie = self.movies[item_idx].copy()
            # Inject similarity percentage for the frontend UI
            movie["similarity_score"] = int(round(score * 100))
            similar_movies.append(movie)
            if len(similar_movies) >= limit:
                break
                
        return similar_movies

    def get_mood_recommendations(self, mood, limit=6):
        """
        Calculates mood-matching scores by combining explicit movie.moods labels
        with prioritized genre weights and user ratings.
        """
        scored_movies = []
        genre_weights = MOOD_GENRE_MAP.get(mood, {})
        
        for movie in self.movies:
            score = 0.0
            
            # Explicit tag match gets high priority
            if mood in movie.get("moods", []):
                score += 8.0
                
            # Genre-based mapping weights multiplied by movie rating factor
            for genre in movie["genres"]:
                weight = genre_weights.get(genre, 0.0)
                score += weight * (movie["rating"] / 10.0) * 3.0
                
            # Exclude zero matches
            if score > 0:
                m_copy = movie.copy()
                m_copy["match_score"] = round(score, 2)
                scored_movies.append(m_copy)
                
        # Sort by score descending
        scored_movies = sorted(scored_movies, key=lambda x: x["match_score"], reverse=True)
        return scored_movies[:limit]

    def get_hybrid_recommendations(self, liked_ids=None, favorite_genres=None, watchlist_ids=None, limit=6):
        """
        Hybrid filtering combining:
        1. Content similarity (Similarity to liked items / watchlist items)
        2. Demographics & preferences (Boost matching favorite genres)
        3. Rating Prior (High-rated movies get higher weight)
        
        Resolves cold-start by reverting to top ratings.
        """
        liked_ids = liked_ids or []
        favorite_genres = favorite_genres or []
        watchlist_ids = watchlist_ids or []
        
        # Cold start check
        if not liked_ids and not favorite_genres and not watchlist_ids:
            # Revert to top rated movies
            top_movies = sorted(self.movies, key=lambda x: x["rating"], reverse=True)
            return top_movies[:limit]

        exclude_ids = set(liked_ids) # Avoid recommending items they already liked
        scored_movies = []

        for movie in self.movies:
            movie_id = movie["id"]
            if movie_id in exclude_ids:
                continue
                
            score = 0.0
            
            # 1. Similarity to Liked movies (Collaborative-Item style)
            if liked_ids:
                sim_sum = 0.0
                for liked_id in liked_ids:
                    if liked_id in self.movie_id_map:
                        idx_liked = self.movie_id_map[liked_id]
                        idx_curr = self.movie_id_map[movie_id]
                        sim_sum += self.similarity_matrix[idx_liked][idx_curr]
                score += (sim_sum / len(liked_ids)) * 5.0
                
            # 2. Similarity to Watchlist movies
            if watchlist_ids:
                sim_sum_wl = 0.0
                valid_wl_count = 0
                for wl_id in watchlist_ids:
                    if wl_id in self.movie_id_map:
                        idx_wl = self.movie_id_map[wl_id]
                        idx_curr = self.movie_id_map[movie_id]
                        sim_sum_wl += self.similarity_matrix[idx_wl][idx_curr]
                        valid_wl_count += 1
                if valid_wl_count > 0:
                    score += (sim_sum_wl / valid_wl_count) * 2.5

            # 3. User Genre Preference Match
            for genre in movie["genres"]:
                if genre in favorite_genres:
                    score += 1.5
                    
            # 4. Rating Prior (small popularity factor)
            score += (movie["rating"] / 10.0) * 1.0
            
            m_copy = movie.copy()
            # Calculate match percentage representation
            # Cap at 98% and floor at 60% for realistic ML vibe
            match_pct = int(min(98, max(60, 60 + score * 8)))
            m_copy["match_percentage"] = match_pct
            scored_movies.append(m_copy)

        scored_movies = sorted(scored_movies, key=lambda x: x["match_percentage"], reverse=True)
        return scored_movies[:limit]

# Instantiate singleton recommender
movie_recommender = MovieRecommender()
