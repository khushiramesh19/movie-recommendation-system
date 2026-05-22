import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Film, Sparkles, Flame, Check, Bookmark, Heart, Smile } from 'lucide-react';

import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import MovieCard from './components/MovieCard';
import MovieModal from './components/MovieModal';
import Dashboard from './components/Dashboard';
import Chatbot from './components/Chatbot';
import AuthModal from './components/AuthModal';

const API_BASE = 'http://localhost:5000/api';
const MOODS = [
  { name: 'Happy', icon: '😊', desc: 'Uplifting & lighthearted' },
  { name: 'Sad', icon: '😢', desc: 'Cozy & emotional' },
  { name: 'Excited', icon: '🚀', desc: 'Adrenaline & fast-paced' },
  { name: 'Romantic', icon: '💖', desc: 'Love & drama' },
  { name: 'Anxious', icon: '😰', desc: 'Suspense & horror' }
];
const GENRES = ['All', 'Action', 'Romance', 'Thriller', 'Comedy', 'Horror', 'Sci-Fi'];

export default function App() {
  // Session states
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('cinemind_user');
    return saved ? JSON.parse(saved) : null;
  });

  // Navigation and Modal states
  const [activeTab, setActiveTab] = useState('browse'); // browse, dashboard, watchlist
  const [selectedMovieId, setSelectedMovieId] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  // Movie databases
  const [movies, setMovies] = useState([]);
  const [hybridRecs, setHybridRecs] = useState([]);
  const [moodRecs, setMoodRecs] = useState([]);
  const [selectedMood, setSelectedMood] = useState('Happy');
  const [activeGenreFilter, setActiveGenreFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  // Fetch initial movie list
  useEffect(() => {
    const fetchMovies = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`${API_BASE}/movies`);
        setMovies(res.data);
      } catch (err) {
        console.error('Error fetching movies:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchMovies();
  }, []);

  // Fetch Hybrid recommendations (updates in real-time when user preferences or login change)
  useEffect(() => {
    const fetchHybridRecs = async () => {
      try {
        const payload = {
          liked_movies: user?.likedMovies || [],
          watchlist: user?.watchlist || [],
          favorite_genres: user?.favoriteGenres || []
        };
        const res = await axios.post(`${API_BASE}/recommendations/hybrid`, payload);
        setHybridRecs(res.data);
      } catch (err) {
        console.error('Error fetching hybrid recommendations:', err);
      }
    };
    fetchHybridRecs();
  }, [user]);

  // Fetch Mood recommendations whenever active mood shifts
  useEffect(() => {
    const fetchMoodRecs = async () => {
      try {
        const res = await axios.get(`${API_BASE}/recommendations/mood?mood=${selectedMood}`);
        setMoodRecs(res.data);
      } catch (err) {
        console.error('Error fetching mood recommendations:', err);
      }
    };
    fetchMoodRecs();
  }, [selectedMood]);

  // Handle Authentication Callbacks
  const handleAuthSuccess = (userData) => {
    setUser(userData);
    localStorage.setItem('cinemind_user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('cinemind_user');
    setActiveTab('browse');
  };

  // Sync Preferences to Backend Database
  const syncPreferences = async (updatedUser) => {
    if (!user) return;
    try {
      await axios.post(`${API_BASE}/auth/user-update`, {
        username: user.username,
        liked_movies: updatedUser.likedMovies,
        watchlist: updatedUser.watchlist,
        favorite_genres: updatedUser.favoriteGenres
      });
    } catch (err) {
      console.error('Error syncing user preferences to database:', err);
    }
  };

  // Dynamic Watchlist toggles
  const handleToggleWatchlist = (movieId) => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    const isSaved = user.watchlist.includes(movieId);
    const updatedWatchlist = isSaved
      ? user.watchlist.filter(id => id !== movieId)
      : [...user.watchlist, movieId];
      
    const updatedUser = { ...user, watchlist: updatedWatchlist };
    setUser(updatedUser);
    localStorage.setItem('cinemind_user', JSON.stringify(updatedUser));
    syncPreferences(updatedUser);
  };

  // Dynamic Like/Unlike (Triggers immediate re-evaluation of content similarity recommendation)
  const handleToggleLike = (movieId) => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    const isLiked = user.likedMovies.includes(movieId);
    const updatedLikes = isLiked
      ? user.likedMovies.filter(id => id !== movieId)
      : [...user.likedMovies, movieId];
      
    const updatedUser = { ...user, likedMovies: updatedLikes };
    setUser(updatedUser);
    localStorage.setItem('cinemind_user', JSON.stringify(updatedUser));
    syncPreferences(updatedUser);
  };

  // Keyword search triggering
  const handleSearch = async (query) => {
    setSearchQuery(query);
    if (!query) {
      // Revert to initial movie load
      const res = await axios.get(`${API_BASE}/movies`);
      setMovies(res.data);
      return;
    }
    try {
      const res = await axios.get(`${API_BASE}/search?q=${encodeURIComponent(query)}`);
      setMovies(res.data);
    } catch (err) {
      console.error('Error running search:', err);
    }
  };

  // Movie genres catalog filters
  const handleGenreFilterClick = async (genre) => {
    setActiveGenreFilter(genre);
    setSearchQuery('');
    try {
      const url = genre === 'All' ? `${API_BASE}/movies` : `${API_BASE}/movies?genre=${genre}`;
      const res = await axios.get(url);
      setMovies(res.data);
    } catch (err) {
      console.error('Error filtering genres:', err);
    }
  };

  // Get watchlist movies
  const getWatchlistMovies = () => {
    if (!user) return [];
    return movies.filter(m => user.watchlist.includes(m.id));
  };

  // Spotlight movie for Hero spotlight banner (Interstellar)
  const heroMovie = movies.find(m => m.id === '1') || movies[0];

  return (
    <div className="app-container">
      {/* Navbar Container */}
      <Navbar 
        user={user} 
        onLoginClick={() => setAuthModalOpen(true)}
        onLogout={handleLogout}
        onSearch={handleSearch}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onMovieSelect={setSelectedMovieId}
      />

      {loading ? (
        <div style={styles.loader}>Scoping CineMind database matrix...</div>
      ) : (
        <main className="main-content">
          {activeTab === 'browse' && (
            <div className="animate-fade">
              {/* Featured spotlight banner */}
              {!searchQuery && activeGenreFilter === 'All' && (
                <HeroSection movie={heroMovie} onMovieSelect={setSelectedMovieId} />
              )}

              {/* Mood Recommender Shelf */}
              {!searchQuery && activeGenreFilter === 'All' && (
                <section style={styles.shelf}>
                  <div style={styles.shelfHeader}>
                    <div style={styles.shelfTitleContainer}>
                      <Smile size={20} style={{ color: 'var(--accent)' }} />
                      <h3 style={styles.shelfTitle}>AI Mood Recommender</h3>
                    </div>
                    <p style={styles.shelfDesc}>Select how you feel. We will prioritize matching cinema templates.</p>
                  </div>
                  
                  {/* Mood Selector Buttons */}
                  <div style={styles.moodGrid}>
                    {MOODS.map(m => {
                      const active = selectedMood === m.name;
                      return (
                        <button
                          key={m.name}
                          onClick={() => setSelectedMood(m.name)}
                          style={{
                            ...styles.moodBtn,
                            backgroundColor: active ? 'var(--accent)' : 'rgba(255, 255, 255, 0.04)',
                            borderColor: active ? 'var(--accent)' : 'var(--border-glass)',
                            boxShadow: active ? '0 0 15px var(--accent-glow)' : 'none'
                          }}
                        >
                          <span style={styles.moodEmoji}>{m.icon}</span>
                          <div style={styles.moodBtnText}>
                            <strong style={{ color: active ? '#fff' : 'var(--text-main)' }}>{m.name}</strong>
                            <span style={styles.moodBtnDesc}>{m.desc}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Mood Rows Carousel */}
                  <div style={styles.carousel} className="horizontal-carousel">
                    {moodRecs.map(movie => (
                      <MovieCard 
                        key={movie.id}
                        movie={movie}
                        onSelect={setSelectedMovieId}
                        isLiked={user?.likedMovies.includes(movie.id)}
                        isWatchlist={user?.watchlist.includes(movie.id)}
                        onToggleLike={handleToggleLike}
                        onToggleWatchlist={handleToggleWatchlist}
                      />
                    ))}
                  </div>
                </section>
              )}

              {/* Personalized Hybrid Recommendation Section ("Because You Watched...") */}
              {!searchQuery && activeGenreFilter === 'All' && (
                <section style={styles.shelf}>
                  <div style={styles.shelfHeader}>
                    <div style={styles.shelfTitleContainer}>
                      <Sparkles size={20} style={{ color: 'var(--primary)' }} />
                      <h3 style={styles.shelfTitle}>
                        {user ? 'Personalized Hybrid Picks' : 'Top Trending Dashboard'}
                      </h3>
                    </div>
                    <p style={styles.shelfDesc}>
                      {user 
                        ? 'Combining content metadata cosine similarities with collaborative preference logs.' 
                        : 'Trending films rated high on IMDb. Log in to get custom predictions!'}
                    </p>
                  </div>
                  <div style={styles.carousel} className="horizontal-carousel">
                    {hybridRecs.map(movie => (
                      <MovieCard 
                        key={movie.id}
                        movie={movie}
                        onSelect={setSelectedMovieId}
                        isLiked={user?.likedMovies.includes(movie.id)}
                        isWatchlist={user?.watchlist.includes(movie.id)}
                        onToggleLike={handleToggleLike}
                        onToggleWatchlist={handleToggleWatchlist}
                      />
                    ))}
                  </div>
                </section>
              )}

              {/* Main Catalogue filters */}
              <section style={styles.shelf}>
                <div style={styles.shelfHeader}>
                  <div style={styles.shelfTitleContainer}>
                    <Film size={20} style={{ color: 'var(--primary)' }} />
                    <h3 style={styles.shelfTitle}>
                      {searchQuery ? `Search Results for "${searchQuery}"` : 'Explore Cinematic Catalog'}
                    </h3>
                  </div>
                </div>

                {/* Genre Filter Tabs */}
                {!searchQuery && (
                  <div style={styles.genreRow}>
                    {GENRES.map(g => {
                      const active = activeGenreFilter === g;
                      return (
                        <button
                          key={g}
                          onClick={() => handleGenreFilterClick(g)}
                          style={{
                            ...styles.genreTab,
                            backgroundColor: active ? 'var(--primary)' : 'rgba(255, 255, 255, 0.04)',
                            borderColor: active ? 'var(--primary)' : 'var(--border-glass)',
                          }}
                        >
                          {g}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Grid display */}
                {movies.length > 0 ? (
                  <div style={styles.moviesGrid}>
                    {movies.map(movie => (
                      <MovieCard 
                        key={movie.id}
                        movie={movie}
                        onSelect={setSelectedMovieId}
                        isLiked={user?.likedMovies.includes(movie.id)}
                        isWatchlist={user?.watchlist.includes(movie.id)}
                        onToggleLike={handleToggleLike}
                        onToggleWatchlist={handleToggleWatchlist}
                      />
                    ))}
                  </div>
                ) : (
                  <div style={styles.emptyGrid}>
                    No movies found matching the selection criteria.
                  </div>
                )}
              </section>
            </div>
          )}

          {activeTab === 'dashboard' && <Dashboard />}

          {activeTab === 'watchlist' && (
            <div style={styles.shelf} className="animate-fade">
              <div style={styles.shelfHeader}>
                <div style={styles.shelfTitleContainer}>
                  <Bookmark size={20} style={{ color: 'var(--primary)' }} />
                  <h3 style={styles.shelfTitle}>My Watchlist</h3>
                </div>
                <p style={styles.shelfDesc}>Your saved films list.</p>
              </div>

              {getWatchlistMovies().length > 0 ? (
                <div style={styles.moviesGrid}>
                  {getWatchlistMovies().map(movie => (
                    <MovieCard 
                      key={movie.id}
                      movie={movie}
                      onSelect={setSelectedMovieId}
                      isLiked={user?.likedMovies.includes(movie.id)}
                      isWatchlist={user?.watchlist.includes(movie.id)}
                      onToggleLike={handleToggleLike}
                      onToggleWatchlist={handleToggleWatchlist}
                    />
                  ))}
                </div>
              ) : (
                <div style={styles.emptyGrid}>
                  Your watchlist is empty. Save some movies during browse!
                </div>
              )}
            </div>
          )}
        </main>
      )}

      {/* Floating Chatbot Assistant */}
      <Chatbot onMovieSelect={setSelectedMovieId} />

      {/* Movie Details Modal overlays */}
      {selectedMovieId && (
        <MovieModal 
          movieId={selectedMovieId} 
          onClose={() => setSelectedMovieId(null)}
          user={user}
          isLiked={user?.likedMovies.includes(selectedMovieId)}
          isWatchlist={user?.watchlist.includes(selectedMovieId)}
          onToggleLike={handleToggleLike}
          onToggleWatchlist={handleToggleWatchlist}
          onMovieSelect={setSelectedMovieId}
        />
      )}

      {/* Login / Sign Up modal overlays */}
      <AuthModal 
        isOpen={authModalOpen} 
        onClose={() => setAuthModalOpen(false)} 
        onAuthSuccess={handleAuthSuccess}
      />

      {/* Dynamic hover-states injector (pure css in js style element) */}
      <style dangerouslySetInnerHTML={{__html: `
        .horizontal-carousel {
          display: flex;
          gap: 16px;
          overflow-x: auto;
          padding: 10px 4px 20px;
          scroll-snap-type: x mandatory;
          scroll-behavior: smooth;
        }
        .horizontal-carousel::-webkit-scrollbar-thumb {
          background: rgba(255,255,255,0.08);
        }
        .horizontal-carousel::-webkit-scrollbar-thumb:hover {
          background: var(--primary);
        }
        .horizontal-carousel > * {
          scroll-snap-align: start;
        }
        .dropdown-item-hover:hover {
          background-color: rgba(255, 255, 255, 0.05);
        }
        .card-actions-overlay button:hover {
          transform: scale(1.15);
        }
        .glass:hover .card-actions-overlay {
          opacity: 1;
        }
        .glass:hover img {
          transform: scale(1.08);
        }
        .wordcloud-text-hover:hover {
          transform: scale(1.25);
          cursor: pointer;
          opacity: 1 !important;
          filter: drop-shadow(0 0 5px currentColor);
        }
        .dot-pulse {
          animation: blink 1.4s infinite both;
        }
        .dot-pulse:nth-child(2) { animation-delay: .2s; }
        .dot-pulse:nth-child(3) { animation-delay: .4s; }
        @keyframes blink {
          0% { opacity: .2; }
          20% { opacity: 1; }
          100% { opacity: .2; }
        }
      `}} />
    </div>
  );
}

const styles = {
  loader: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    fontSize: '1.2rem',
    color: 'var(--text-muted)'
  },
  shelf: {
    padding: '2rem 8% 1rem',
    textAlign: 'left'
  },
  shelfHeader: {
    marginBottom: '1rem'
  },
  shelfTitleContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '4px'
  },
  shelfTitle: {
    fontSize: '1.25rem',
    fontWeight: '700',
    color: '#fff'
  },
  shelfDesc: {
    fontSize: '0.85rem',
    color: 'var(--text-dim)'
  },
  carousel: {
    position: 'relative'
  },
  moodGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(5, 1fr)',
    gap: '10px',
    marginBottom: '1rem',
    '@media (max-width: 900px)': {
      gridTemplateColumns: 'repeat(3, 1fr)'
    },
    '@media (max-width: 600px)': {
      gridTemplateColumns: 'repeat(2, 1fr)'
    }
  },
  moodBtn: {
    border: '1px solid',
    borderRadius: '10px',
    padding: '10px 14px',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    cursor: 'pointer',
    textAlign: 'left',
    transition: 'all 0.25s ease'
  },
  moodEmoji: {
    fontSize: '1.4rem'
  },
  moodBtnText: {
    display: 'flex',
    flexDirection: 'column'
  },
  moodBtnDesc: {
    fontSize: '0.65rem',
    color: 'var(--text-dim)'
  },
  genreRow: {
    display: 'flex',
    gap: '10px',
    flexWrap: 'wrap',
    marginBottom: '1.5rem'
  },
  genreTab: {
    border: '1px solid',
    color: '#fff',
    padding: '6px 14px',
    borderRadius: '20px',
    cursor: 'pointer',
    fontSize: '0.85rem',
    fontWeight: '600',
    transition: 'all 0.2s'
  },
  moviesGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
    gap: '20px'
  },
  emptyGrid: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '4rem 1rem',
    backgroundColor: 'rgba(255,255,255,0.01)',
    borderRadius: '12px',
    border: '1px dashed var(--border-glass)',
    color: 'var(--text-dim)',
    fontSize: '0.9rem'
  }
};
