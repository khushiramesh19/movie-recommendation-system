import React from 'react';
import { Star, Heart, Bookmark, BookmarkCheck } from 'lucide-react';

export default function MovieCard({ 
  movie, 
  onSelect, 
  isLiked, 
  isWatchlist, 
  onToggleLike, 
  onToggleWatchlist 
}) {
  const handleLike = (e) => {
    e.stopPropagation();
    onToggleLike(movie.id);
  };

  const handleWatchlist = (e) => {
    e.stopPropagation();
    onToggleWatchlist(movie.id);
  };

  // Extract rating badge color
  const getRatingColor = (rating) => {
    if (rating >= 8.0) return '#10b981'; // green
    if (rating >= 7.0) return '#f59e0b'; // orange
    return '#ef4444'; // red
  };

  return (
    <div 
      style={styles.card} 
      onClick={() => onSelect(movie.id)}
      className="glass"
    >
      {/* Poster Image */}
      <div style={styles.imageContainer}>
        <img 
          src={movie.poster} 
          alt={movie.title} 
          style={styles.poster}
          loading="lazy"
        />
        
        {/* Rating Badge */}
        <span style={{...styles.rating, backgroundColor: getRatingColor(movie.rating)}}>
          {movie.rating.toFixed(1)}
        </span>

        {/* Interaction Actions Overlay */}
        <div style={styles.overlayActions} className="card-actions-overlay">
          <button 
            style={{
              ...styles.iconBtn, 
              color: isLiked ? '#ef4444' : 'rgba(255,255,255,0.7)',
              backgroundColor: isLiked ? 'rgba(239, 68, 68, 0.15)' : 'rgba(0,0,0,0.5)'
            }} 
            onClick={handleLike}
            title={isLiked ? "Unlike Movie" : "Like Movie"}
          >
            <Heart size={15} fill={isLiked ? "currentColor" : "none"} />
          </button>
          
          <button 
            style={{
              ...styles.iconBtn, 
              color: isWatchlist ? 'var(--accent)' : 'rgba(255,255,255,0.7)',
              backgroundColor: isWatchlist ? 'rgba(168, 85, 247, 0.15)' : 'rgba(0,0,0,0.5)'
            }} 
            onClick={handleWatchlist}
            title={isWatchlist ? "Remove from Watchlist" : "Add to Watchlist"}
          >
            {isWatchlist ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
          </button>
        </div>

        {/* Similarity Score Overlay (e.g. content-based match or hybrid match score) */}
        {movie.match_percentage && (
          <div style={styles.matchBadge} className="glass">
            <span style={{ color: '#10b981', fontWeight: 'bold' }}>{movie.match_percentage}%</span> Match
          </div>
        )}
        {movie.similarity_score && (
          <div style={styles.matchBadge} className="glass">
            <span style={{ color: 'var(--accent)', fontWeight: 'bold' }}>{movie.similarity_score}%</span> Sim
          </div>
        )}
      </div>

      {/* Movie Details */}
      <div style={styles.details}>
        <h4 style={styles.title} title={movie.title}>{movie.title}</h4>
        <div style={styles.genres}>
          {movie.genres.slice(0, 2).map((g, i) => (
            <span key={i} style={styles.genreTag}>{g}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

const styles = {
  card: {
    width: '180px',
    flexShrink: 0,
    borderRadius: '12px',
    overflow: 'hidden',
    cursor: 'pointer',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    height: '315px'
  },
  imageContainer: {
    position: 'relative',
    height: '240px',
    width: '100%',
    backgroundColor: '#1c1e29',
    overflow: 'hidden'
  },
  poster: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    transition: 'transform 0.4s ease'
  },
  rating: {
    position: 'absolute',
    top: '10px',
    left: '10px',
    color: '#fff',
    fontSize: '0.75rem',
    fontWeight: '700',
    padding: '2px 6px',
    borderRadius: '4px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.3)'
  },
  overlayActions: {
    position: 'absolute',
    top: '10px',
    right: '10px',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    opacity: 0,
    transition: 'opacity 0.25s ease'
  },
  iconBtn: {
    border: 'none',
    width: '28px',
    height: '28px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    transition: 'transform 0.2s, background-color 0.2s',
    boxShadow: '0 2px 4px rgba(0,0,0,0.4)'
  },
  matchBadge: {
    position: 'absolute',
    bottom: '10px',
    left: '50%',
    transform: 'translateX(-50%)',
    fontSize: '0.7rem',
    color: '#fff',
    padding: '3px 10px',
    borderRadius: '12px',
    whiteSpace: 'nowrap',
    boxShadow: '0 4px 10px rgba(0,0,0,0.5)',
    border: '1px solid rgba(255,255,255,0.06)'
  },
  details: {
    padding: '12px',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    flexGrow: 1,
    justifyContent: 'space-between'
  },
  title: {
    fontSize: '0.9rem',
    fontWeight: '700',
    color: '#fff',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
    lineHeight: '1.25',
    textAlign: 'left'
  },
  genres: {
    display: 'flex',
    gap: '4px',
    flexWrap: 'wrap'
  },
  genreTag: {
    fontSize: '0.65rem',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    color: 'var(--text-muted)',
    padding: '1px 6px',
    borderRadius: '4px',
    border: '1px solid rgba(255,255,255,0.02)'
  }
};
