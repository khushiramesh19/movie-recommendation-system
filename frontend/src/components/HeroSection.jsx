import React, { useState } from 'react';
import { Play, Info, Volume2, VolumeX, X } from 'lucide-react';

export default function HeroSection({ movie, onMovieSelect }) {
  const [playTrailer, setPlayTrailer] = useState(false);

  if (!movie) return null;

  return (
    <div style={styles.container}>
      {/* Background Banner */}
      <div 
        style={{
          ...styles.banner,
          backgroundImage: `linear-gradient(to bottom, rgba(7, 8, 13, 0.4) 0%, rgba(7, 8, 13, 0.95) 100%), url(${movie.poster})`
        }} 
      />

      {/* Main Content Info */}
      <div style={styles.content}>
        <div style={styles.badgeRow}>
          <span style={styles.featuredBadge}>FEATURED SPOTLIGHT</span>
          {movie.genres.map(g => (
            <span key={g} style={styles.genreBadge}>{g}</span>
          ))}
        </div>

        <h1 style={styles.title}>{movie.title}</h1>
        
        <div style={styles.ratingRow}>
          <span style={styles.ratingValue}>★ {movie.rating}</span>
          <span style={styles.divider}>|</span>
          <span style={styles.director}>Directed by {movie.director}</span>
        </div>

        <p style={styles.overview}>{movie.overview}</p>

        <div style={styles.actions}>
          <button 
            onClick={() => setPlayTrailer(true)} 
            className="btn-primary" 
            style={styles.playBtn}
          >
            <Play size={18} fill="currentColor" />
            Watch Trailer
          </button>
          <button 
            onClick={() => onMovieSelect(movie.id)} 
            className="btn-secondary" 
            style={styles.infoBtn}
          >
            <Info size={18} />
            More Info
          </button>
        </div>
      </div>

      {/* YouTube Trailer Video Overlay Modal */}
      {playTrailer && (
        <div style={styles.videoOverlay} onClick={() => setPlayTrailer(false)}>
          <div style={styles.videoWrapper} onClick={e => e.stopPropagation()}>
            <button style={styles.closeVideoBtn} onClick={() => setPlayTrailer(false)}>
              <X size={24} />
            </button>
            <iframe
              width="100%"
              height="100%"
              src={`https://www.youtube.com/embed/${movie.trailer}?autoplay=1&rel=0&modestbranding=1`}
              title={`${movie.title} Trailer`}
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              style={styles.iframe}
            />
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    position: 'relative',
    height: '65vh',
    minHeight: '480px',
    display: 'flex',
    alignItems: 'center',
    padding: '0 8%',
    overflow: 'hidden',
    borderBottom: '1px solid rgba(255, 255, 255, 0.05)'
  },
  banner: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    backgroundSize: 'cover',
    backgroundPosition: 'center 20%',
    zIndex: 1,
    opacity: 0.6,
    filter: 'blur(2px)'
  },
  content: {
    position: 'relative',
    zIndex: 2,
    maxWidth: '650px',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
    textAlign: 'left'
  },
  badgeRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    flexWrap: 'wrap'
  },
  featuredBadge: {
    backgroundColor: 'var(--primary)',
    color: '#fff',
    fontSize: '0.75rem',
    fontWeight: '700',
    padding: '3px 8px',
    borderRadius: '4px',
    letterSpacing: '0.05em'
  },
  genreBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    color: '#fff',
    fontSize: '0.75rem',
    fontWeight: '500',
    padding: '3px 8px',
    borderRadius: '4px'
  },
  title: {
    fontSize: '3.5rem',
    fontWeight: '900',
    lineHeight: '1.1',
    color: '#fff',
    letterSpacing: '-0.03em',
    textShadow: '0 2px 10px rgba(0,0,0,0.5)'
  },
  ratingRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    fontSize: '0.95rem',
    fontWeight: '600'
  },
  ratingValue: {
    color: '#fbbf24'
  },
  divider: {
    color: 'rgba(255, 255, 255, 0.2)'
  },
  director: {
    color: 'var(--text-muted)'
  },
  overview: {
    fontSize: '1rem',
    color: 'var(--text-muted)',
    lineHeight: '1.6',
    textShadow: '0 1px 5px rgba(0,0,0,0.8)'
  },
  actions: {
    display: 'flex',
    gap: '12px',
    marginTop: '0.5rem'
  },
  playBtn: {
    padding: '0.75rem 1.6rem',
    fontSize: '1rem'
  },
  infoBtn: {
    padding: '0.75rem 1.6rem',
    fontSize: '1rem'
  },
  videoOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0,0,0,0.92)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10000,
    animation: 'fadeIn 0.2s'
  },
  videoWrapper: {
    position: 'relative',
    width: '900px',
    maxWidth: '92%',
    height: '506px', // 16:9 ratio for width=900
    backgroundColor: '#000',
    borderRadius: '12px',
    overflow: 'hidden',
    boxShadow: '0 20px 50px rgba(0,0,0,0.9)'
  },
  closeVideoBtn: {
    position: 'absolute',
    top: '12px',
    right: '12px',
    background: 'rgba(0,0,0,0.6)',
    border: 'none',
    color: '#fff',
    borderRadius: '50%',
    width: '36px',
    height: '36px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    zIndex: 10,
    transition: 'background-color 0.2s'
  },
  iframe: {
    border: 'none'
  }
};
