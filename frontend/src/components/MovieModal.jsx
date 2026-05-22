import React, { useState, useEffect } from 'react';
import { X, Play, Heart, Bookmark, BookmarkCheck, ArrowRight, MessageSquare } from 'lucide-react';
import axios from 'axios';

const API_BASE = 'http://localhost:5000/api';

export default function MovieModal({ 
  movieId, 
  onClose, 
  user, 
  isLiked, 
  isWatchlist, 
  onToggleLike, 
  onToggleWatchlist,
  onMovieSelect
}) {
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Custom review parameters
  const [reviewText, setReviewText] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewResult, setReviewResult] = useState(null); // Real-time analyzer display

  // Fetch full details of the movie
  useEffect(() => {
    const fetchMovieDetail = async () => {
      setLoading(true);
      setReviewResult(null);
      setReviewText('');
      try {
        const res = await axios.get(`${API_BASE}/movies/${movieId}`);
        setMovie(res.data);
      } catch (err) {
        console.error('Error fetching movie detail:', err);
      } finally {
        setLoading(false);
      }
    };
    if (movieId) {
      fetchMovieDetail();
    }
  }, [movieId]);

  if (!movieId) return null;

  // Handle Review submission with live NLP analysis
  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewText.trim()) return;

    setSubmittingReview(true);
    try {
      const res = await axios.post(`${API_BASE}/sentiment/analyze`, {
        review: reviewText,
        movie_id: movie.id,
        author: user ? user.username : 'Anonymous User'
      });
      
      // Save NLP analysis result to present to the user
      setReviewResult(res.data.analysis);
      
      // Re-fetch movie detail to immediately populate the new review in the UI
      const refresh = await axios.get(`${API_BASE}/movies/${movie.id}`);
      setMovie(refresh.data);
      setReviewText('');
    } catch (err) {
      console.error('Error submitting review:', err);
    } finally {
      setSubmittingReview(false);
    }
  };

  const getSentimentColor = (sentiment) => {
    if (sentiment === 'Positive') return '#10b981'; // Green
    if (sentiment === 'Negative') return '#ef4444'; // Red
    return '#6b7280'; // Neutral
  };

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div 
        className="glass-panel modal-card animate-slide" 
        style={styles.card} 
        onClick={e => e.stopPropagation()}
      >
        {/* Close Button */}
        <button style={styles.closeBtn} onClick={onClose}>
          <X size={24} />
        </button>

        {loading ? (
          <div style={styles.loader}>Loading cinematic details...</div>
        ) : movie ? (
          <div style={styles.grid}>
            {/* Left Panel: Trailer and Metadata */}
            <div style={styles.left}>
              {/* Embed Youtube Trailer */}
              <div style={styles.videoContainer}>
                <iframe
                  width="100%"
                  height="100%"
                  src={`https://www.youtube.com/embed/${movie.trailer}?rel=0&modestbranding=1`}
                  title={`${movie.title} Trailer`}
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  style={styles.iframe}
                />
              </div>

              <div style={styles.metaHeader}>
                <h2 style={styles.title}>{movie.title}</h2>
                <div style={styles.actions}>
                  <button 
                    style={{
                      ...styles.actionBtn, 
                      color: isLiked ? '#ef4444' : '#fff',
                      backgroundColor: isLiked ? 'rgba(239, 68, 68, 0.15)' : 'rgba(255,255,255,0.06)'
                    }}
                    onClick={() => onToggleLike(movie.id)}
                  >
                    <Heart size={16} fill={isLiked ? "currentColor" : "none"} />
                    {isLiked ? 'Liked' : 'Like'}
                  </button>
                  
                  <button 
                    style={{
                      ...styles.actionBtn,
                      color: isWatchlist ? 'var(--accent)' : '#fff',
                      backgroundColor: isWatchlist ? 'rgba(168, 85, 247, 0.15)' : 'rgba(255,255,255,0.06)'
                    }}
                    onClick={() => onToggleWatchlist(movie.id)}
                  >
                    {isWatchlist ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
                    Watchlist
                  </button>
                </div>
              </div>

              <div style={styles.specs}>
                <span style={styles.specItem}>★ {movie.rating} Rating</span>
                <span style={styles.divider}>•</span>
                <span style={styles.specItem}>Sentiment Index: {movie.sentiment_score}%</span>
                <span style={styles.divider}>•</span>
                {movie.genres.map(g => (
                  <span key={g} style={styles.genreTag}>{g}</span>
                ))}
              </div>

              <p style={styles.overview}>{movie.overview}</p>
              
              <div style={styles.credits}>
                <div><strong>Director:</strong> <span style={{ color: '#fff' }}>{movie.director}</span></div>
                <div><strong>Cast:</strong> <span style={{ color: '#fff' }}>{movie.cast.join(', ')}</span></div>
              </div>

              {/* Similar Movies Cosine Similarity shelf */}
              {movie.similar_movies && movie.similar_movies.length > 0 && (
                <div style={styles.similarSection}>
                  <h3 style={styles.similarTitle}>Similar Movies (Cosine Similarity)</h3>
                  <div style={styles.similarGrid}>
                    {movie.similar_movies.map(sim => (
                      <div 
                        key={sim.id} 
                        style={styles.similarCard} 
                        onClick={() => onMovieSelect(sim.id)}
                      >
                        <img src={sim.poster} alt={sim.title} style={styles.similarPoster} />
                        <span style={styles.similarMatch}>{sim.similarity_score}% Sim</span>
                        <div style={styles.similarDetail}>
                          <div style={styles.similarCardTitle}>{sim.title}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Panel: Live NLP Sentiment Analyzer and Reviews */}
            <div style={styles.right}>
              <h3 style={styles.sectionTitle}>Reviews & NLP Analytics</h3>

              {/* Live NLP Analyzer Panel */}
              <div className="glass" style={styles.analyzerBox}>
                <h4 style={styles.analyzerBoxTitle}>Test the AI Sentiment Model</h4>
                <p style={styles.analyzerDesc}>
                  Write a movie review. Our Logistic Regression classifier will parse TF-IDF text parameters and classify the sentiment.
                </p>

                <form onSubmit={handleReviewSubmit} style={styles.analyzerForm}>
                  <textarea
                    placeholder="E.g., 'This movie was absolutely amazing, the cinematography was gorgeous and Heath Ledger was spectacular!'"
                    value={reviewText}
                    onChange={(e) => setReviewText(e.target.value)}
                    style={styles.textarea}
                    rows="3"
                  />
                  <button 
                    type="submit" 
                    disabled={submittingReview || !reviewText.trim()}
                    className="btn-primary"
                    style={styles.analyzeBtn}
                  >
                    Analyze Review <ArrowRight size={14} />
                  </button>
                </form>

                {/* Sentiment Prediction Result Display */}
                {reviewResult && (
                  <div style={styles.resultDisplay} className="animate-fade">
                    <div style={styles.resultHeader}>
                      <div>Predicted Sentiment:</div>
                      <span style={{
                        ...styles.sentimentBadge,
                        backgroundColor: `${getSentimentColor(reviewResult.sentiment)}20`,
                        color: getSentimentColor(reviewResult.sentiment),
                        border: `1px solid ${getSentimentColor(reviewResult.sentiment)}40`
                      }}>
                        {reviewResult.sentiment}
                      </span>
                    </div>

                    {/* Progress score bar */}
                    <div style={styles.barContainer}>
                      <div style={styles.barLabel}>
                        <span>Negative (0%)</span>
                        <strong>Probability Score: {reviewResult.score}%</strong>
                        <span>Positive (100%)</span>
                      </div>
                      <div style={styles.progressBarBg}>
                        <div style={{
                          ...styles.progressBarFill,
                          width: `${reviewResult.score}%`,
                          backgroundColor: getSentimentColor(reviewResult.sentiment)
                        }} />
                      </div>
                    </div>

                    {/* Highlighted NLP text weights */}
                    {reviewResult.highlighted_words && reviewResult.highlighted_words.length > 0 && (
                      <div style={styles.highlightsContainer}>
                        <div style={styles.highlightLabel}>Significant NLP Words:</div>
                        <div style={styles.highlightsGrid}>
                          {reviewResult.highlighted_words.map((hw, idx) => (
                            <span 
                              key={idx} 
                              style={{
                                ...styles.highlightTag,
                                backgroundColor: hw.polarity === 'Positive' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                                color: hw.polarity === 'Positive' ? '#10b981' : '#ef4444'
                              }}
                              title={`Model Coeff: ${hw.weight.toFixed(3)}`}
                            >
                              {hw.word} ({hw.weight > 0 ? '+' : ''}{hw.weight.toFixed(2)})
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Movie Reviews scroll row */}
              <div style={styles.reviewsScroll}>
                {movie.reviews && movie.reviews.length > 0 ? (
                  movie.reviews.map((rev, index) => (
                    <div key={index} style={styles.reviewCard} className="glass">
                      <div style={styles.reviewHeader}>
                        <strong style={styles.reviewAuthor}>{rev.author}</strong>
                        <span style={{
                          ...styles.sentimentBadge,
                          backgroundColor: `${getSentimentColor(rev.sentiment)}15`,
                          color: getSentimentColor(rev.sentiment),
                          fontSize: '0.65rem',
                          padding: '1px 6px'
                        }}>
                          {rev.sentiment}
                        </span>
                      </div>
                      <p style={styles.reviewContent}>"{rev.content}"</p>
                    </div>
                  ))
                ) : (
                  <div style={styles.emptyReviews}>
                    <MessageSquare size={32} style={{ color: 'var(--text-dim)', marginBottom: 8 }} />
                    No reviews yet. Be the first to analyze one!
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div style={styles.loader}>Movie not found.</div>
        )}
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
    backgroundColor: 'rgba(0,0,0,0.9)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
    padding: '2rem 0'
  },
  card: {
    width: '1000px',
    maxWidth: '92%',
    height: '88vh',
    borderRadius: '16px',
    overflow: 'hidden',
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    boxShadow: '0 25px 60px rgba(0,0,0,0.8)'
  },
  closeBtn: {
    position: 'absolute',
    top: '1.25rem',
    right: '1.25rem',
    background: 'rgba(7, 8, 13, 0.6)',
    border: '1px solid var(--border-glass)',
    color: '#fff',
    borderRadius: '50%',
    width: '40px',
    height: '40px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    zIndex: 10,
    transition: 'var(--transition)'
  },
  loader: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100%',
    color: 'var(--text-muted)',
    fontSize: '1.2rem'
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: '1.1fr 0.9fr',
    height: '100%',
    overflow: 'hidden',
    '@media (max-width: 800px)': {
      gridTemplateColumns: '1fr',
      overflowY: 'auto'
    }
  },
  left: {
    padding: '2.5rem',
    overflowY: 'auto',
    borderRight: '1px solid var(--border-glass)',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.2rem'
  },
  videoContainer: {
    position: 'relative',
    width: '100%',
    height: '260px',
    backgroundColor: '#000',
    borderRadius: '10px',
    overflow: 'hidden',
    boxShadow: '0 8px 20px rgba(0,0,0,0.4)'
  },
  iframe: {
    border: 'none'
  },
  metaHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '12px'
  },
  title: {
    fontSize: '2rem',
    fontWeight: '800',
    color: '#fff',
    lineHeight: '1.2'
  },
  actions: {
    display: 'flex',
    gap: '8px'
  },
  actionBtn: {
    border: '1px solid var(--border-glass)',
    padding: '6px 14px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '0.85rem',
    fontWeight: '600',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    transition: 'var(--transition)'
  },
  specs: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    flexWrap: 'wrap',
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
    fontWeight: '500'
  },
  specItem: {
    color: '#fbbf24'
  },
  divider: {
    color: 'rgba(255, 255, 255, 0.15)'
  },
  genreTag: {
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    color: '#fff',
    padding: '2px 8px',
    borderRadius: '4px',
    fontSize: '0.75rem'
  },
  overview: {
    fontSize: '0.95rem',
    color: 'var(--text-muted)',
    lineHeight: '1.6',
    textAlign: 'left'
  },
  credits: {
    fontSize: '0.9rem',
    color: 'var(--text-muted)',
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    textAlign: 'left'
  },
  similarSection: {
    marginTop: '1rem',
    textAlign: 'left'
  },
  similarTitle: {
    fontSize: '1.1rem',
    fontWeight: '700',
    color: '#fff',
    marginBottom: '0.75rem'
  },
  similarGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '10px'
  },
  similarCard: {
    cursor: 'pointer',
    borderRadius: '6px',
    overflow: 'hidden',
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    border: '1px solid var(--border-glass)',
    position: 'relative',
    transition: 'transform 0.2s',
    height: '140px'
  },
  similarPoster: {
    width: '100%',
    height: '100%',
    objectFit: 'cover'
  },
  similarMatch: {
    position: 'absolute',
    top: '6px',
    left: '6px',
    backgroundColor: 'rgba(7, 8, 13, 0.75)',
    color: '#10b981',
    fontSize: '0.65rem',
    fontWeight: '700',
    padding: '1px 5px',
    borderRadius: '3px',
    border: '1px solid rgba(16, 185, 129, 0.2)'
  },
  similarDetail: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: '100%',
    backgroundColor: 'rgba(7, 8, 13, 0.85)',
    padding: '4px 6px'
  },
  similarCardTitle: {
    fontSize: '0.7rem',
    fontWeight: '600',
    color: '#fff',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis'
  },
  right: {
    padding: '2.5rem',
    overflowY: 'auto',
    backgroundColor: 'rgba(7, 8, 13, 0.5)',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
    textAlign: 'left'
  },
  sectionTitle: {
    fontSize: '1.3rem',
    fontWeight: '700',
    color: '#fff',
    borderBottom: '1px solid var(--border-glass)',
    paddingBottom: '0.5rem'
  },
  analyzerBox: {
    borderRadius: '12px',
    padding: '1.25rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px'
  },
  analyzerBoxTitle: {
    fontSize: '1rem',
    fontWeight: '700',
    color: '#fff'
  },
  analyzerDesc: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
    lineHeight: '1.4'
  },
  analyzerForm: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },
  textarea: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    border: '1px solid var(--border-glass)',
    borderRadius: '8px',
    color: '#fff',
    padding: '10px',
    fontSize: '0.875rem',
    outline: 'none',
    resize: 'none',
    fontFamily: 'var(--font-main)',
    transition: 'border-color 0.2s'
  },
  analyzeBtn: {
    alignSelf: 'flex-end',
    padding: '6px 14px',
    fontSize: '0.8rem',
    borderRadius: '6px'
  },
  resultDisplay: {
    borderTop: '1px dashed var(--border-glass)',
    paddingTop: '12px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  resultHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '0.9rem',
    fontWeight: '600',
    color: '#fff'
  },
  sentimentBadge: {
    fontSize: '0.75rem',
    fontWeight: '700',
    padding: '3px 10px',
    borderRadius: '6px',
    letterSpacing: '0.02em',
    textTransform: 'uppercase'
  },
  barContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px'
  },
  barLabel: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.7rem',
    color: 'var(--text-muted)'
  },
  progressBarBg: {
    width: '100%',
    height: '6px',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: '3px',
    overflow: 'hidden'
  },
  progressBarFill: {
    height: '100%',
    transition: 'width 0.4s ease-out',
    borderRadius: '3px'
  },
  highlightsContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px'
  },
  highlightLabel: {
    fontSize: '0.75rem',
    fontWeight: '600',
    color: 'var(--text-muted)'
  },
  highlightsGrid: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '6px'
  },
  highlightTag: {
    fontSize: '0.7rem',
    fontWeight: '600',
    padding: '2px 8px',
    borderRadius: '4px',
    cursor: 'help'
  },
  reviewsScroll: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    maxHeight: '260px',
    overflowY: 'auto',
    paddingRight: '6px'
  },
  reviewCard: {
    borderRadius: '8px',
    padding: '12px',
    border: '1px solid var(--border-glass)'
  },
  reviewHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '6px'
  },
  reviewAuthor: {
    fontSize: '0.85rem',
    color: '#fff'
  },
  reviewContent: {
    fontSize: '0.825rem',
    color: 'var(--text-muted)',
    lineHeight: '1.45',
    fontStyle: 'italic'
  },
  emptyReviews: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '2rem 1rem',
    color: 'var(--text-dim)',
    fontSize: '0.85rem',
    textAlign: 'center'
  }
};
