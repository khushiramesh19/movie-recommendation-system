import React, { useState } from 'react';
import { X, Lock, User, Check } from 'lucide-react';
import axios from 'axios';

const API_BASE = 'http://localhost:5000/api';
const GENRES = ['Action', 'Romance', 'Thriller', 'Comedy', 'Horror', 'Sci-Fi'];

export default function AuthModal({ isOpen, onClose, onAuthSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [selectedGenres, setSelectedGenres] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const toggleGenre = (genre) => {
    if (selectedGenres.includes(genre)) {
      setSelectedGenres(selectedGenres.filter(g => g !== genre));
    } else {
      setSelectedGenres([...selectedGenres, genre]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!username || !password) {
      setError('Please fill in all fields.');
      setLoading(false);
      return;
    }

    try {
      if (isLogin) {
        // Login Request
        const res = await axios.post(`${API_BASE}/auth/login`, { username, password });
        onAuthSuccess({
          username: res.data.username,
          favoriteGenres: res.data.favorite_genres || [],
          likedMovies: res.data.liked_movies || [],
          watchlist: res.data.watchlist || []
        });
      } else {
        // Signup Request
        const res = await axios.post(`${API_BASE}/auth/signup`, {
          username,
          password,
          favorite_genres: selectedGenres
        });
        onAuthSuccess({
          username: res.data.username,
          favoriteGenres: res.data.favorite_genres || [],
          likedMovies: [],
          watchlist: []
        });
      }
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-overlay" style={styles.overlay}>
      <div className="glass-panel auth-card animate-slide" style={styles.card}>
        <button className="close-btn" onClick={onClose} style={styles.closeBtn}>
          <X size={20} />
        </button>
        
        <h2 style={styles.title}>{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
        <p style={styles.subtitle}>
          {isLogin 
            ? 'Sign in to access personalized recommendations' 
            : 'Select favorite genres to customize your feed'}
        </p>

        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.inputGroup}>
            <User size={18} style={styles.inputIcon} />
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              style={styles.input}
            />
          </div>

          <div style={styles.inputGroup}>
            <Lock size={18} style={styles.inputIcon} />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={styles.input}
            />
          </div>

          {!isLogin && (
            <div style={styles.genreSelection}>
              <p style={styles.genreLabel}>Choose Favorite Genres:</p>
              <div style={styles.genreGrid}>
                {GENRES.map((genre) => {
                  const active = selectedGenres.includes(genre);
                  return (
                    <button
                      key={genre}
                      type="button"
                      onClick={() => toggleGenre(genre)}
                      style={{
                        ...styles.genreTag,
                        backgroundColor: active ? 'var(--primary)' : 'rgba(255, 255, 255, 0.05)',
                        borderColor: active ? 'var(--primary)' : 'var(--border-glass)',
                      }}
                    >
                      {active && <Check size={12} style={{ marginRight: 4 }} />}
                      {genre}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <button type="submit" disabled={loading} style={styles.submitBtn}>
            {loading ? 'Processing...' : isLogin ? 'Sign In' : 'Sign Up'}
          </button>
        </form>

        <p style={styles.switchPrompt}>
          {isLogin ? "Don't have an account? " : 'Already have an account? '}
          <button 
            onClick={() => { setIsLogin(!isLogin); setError(''); }} 
            style={styles.switchLink}
          >
            {isLogin ? 'Sign Up' : 'Sign In'}
          </button>
        </p>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
    animation: 'fadeIn 0.25s ease-out'
  },
  card: {
    position: 'relative',
    width: '420px',
    maxWidth: '90%',
    padding: '2.5rem',
    borderRadius: '16px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center'
  },
  closeBtn: {
    position: 'absolute',
    top: '1.25rem',
    right: '1.25rem',
    background: 'none',
    border: 'none',
    color: 'var(--text-muted)',
    cursor: 'pointer',
    transition: 'color 0.2s'
  },
  title: {
    fontSize: '1.75rem',
    fontWeight: '700',
    marginBottom: '0.5rem',
    color: '#fff'
  },
  subtitle: {
    fontSize: '0.875rem',
    color: 'var(--text-muted)',
    textAlign: 'center',
    marginBottom: '1.5rem'
  },
  error: {
    width: '100%',
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    color: '#ef4444',
    border: '1px solid rgba(239, 68, 68, 0.3)',
    borderRadius: '8px',
    padding: '0.75rem',
    fontSize: '0.875rem',
    marginBottom: '1rem',
    textAlign: 'center'
  },
  form: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem'
  },
  inputGroup: {
    position: 'relative',
    width: '100%'
  },
  inputIcon: {
    position: 'absolute',
    left: '12px',
    top: '50%',
    transform: 'translateY(-50%)',
    color: 'var(--text-dim)'
  },
  input: {
    width: '100%',
    padding: '0.75rem 0.75rem 0.75rem 40px',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid var(--border-glass)',
    borderRadius: '8px',
    color: '#fff',
    fontSize: '0.95rem',
    outline: 'none',
    transition: 'border-color 0.2s'
  },
  genreSelection: {
    width: '100%',
    marginTop: '0.5rem'
  },
  genreLabel: {
    fontSize: '0.9rem',
    fontWeight: '500',
    color: 'var(--text-muted)',
    marginBottom: '0.5rem'
  },
  genreGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '8px'
  },
  genreTag: {
    border: '1px solid',
    color: '#fff',
    padding: '6px 8px',
    borderRadius: '6px',
    fontSize: '0.8rem',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.2s'
  },
  submitBtn: {
    backgroundColor: 'var(--primary)',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    padding: '0.8rem',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
    marginTop: '0.5rem',
    transition: 'all 0.2s'
  },
  switchPrompt: {
    fontSize: '0.9rem',
    color: 'var(--text-muted)',
    marginTop: '1.5rem'
  },
  switchLink: {
    background: 'none',
    border: 'none',
    color: 'var(--accent)',
    fontWeight: '600',
    cursor: 'pointer',
    marginLeft: '4px'
  }
};
