import React, { useState, useEffect } from 'react';
import { BarChart, Percent, Database, Award, Activity, Heart, Frown } from 'lucide-react';
import axios from 'axios';

const API_BASE = 'http://localhost:5000/api';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        const res = await axios.get(`${API_BASE}/dashboard/stats`);
        setStats(res.data);
      } catch (err) {
        console.error('Error fetching dashboard stats:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardStats();
  }, []);

  if (loading) {
    return <div style={styles.loader}>Loading AI Analytics Dashboard...</div>;
  }

  if (!stats) {
    return <div style={styles.loader}>Failed to load analytics. Make sure the server is running.</div>;
  }

  const { nlp_metrics, top_positive_words, top_negative_words, word_cloud_frequencies, trending_genres, top_rated } = stats;

  // Custom Word Cloud layout calculation (Archimedean spiral)
  const renderWordCloud = () => {
    if (!word_cloud_frequencies || word_cloud_frequencies.length === 0) return null;
    
    const width = 500;
    const height = 300;
    const maxVal = Math.max(...word_cloud_frequencies.map(w => w.value));
    
    return (
      <svg width="100%" height="320" viewBox={`0 0 ${width} ${height}`} style={styles.wordCloudSvg}>
        <rect width="100%" height="100%" fill="rgba(0,0,0,0.1)" rx="10" />
        {word_cloud_frequencies.map((item, idx) => {
          // Archimedean spiral formula: r = a * theta
          const theta = idx * 2.4; // spacing factor
          const r = Math.sqrt(idx) * 32; // radius progression
          const x = width / 2 + r * Math.cos(theta);
          const y = height / 2 + r * Math.sin(theta);
          
          // Font size range: 10px to 32px
          const fontSize = Math.max(9, Math.min(32, (item.value / maxVal) * 28 + 10));
          
          // Random color from curated palette
          const colors = ['#e50914', '#a855f7', '#3b82f6', '#10b981', '#fbbf24', '#f43f5e', '#a78bfa'];
          const color = colors[idx % colors.length];
          const opacity = Math.max(0.4, item.value / maxVal);

          return (
            <text
              key={idx}
              x={x}
              y={y}
              textAnchor="middle"
              alignmentBaseline="middle"
              style={{
                fontSize: `${fontSize}px`,
                fontWeight: 'bold',
                fill: color,
                opacity: opacity,
                fontFamily: 'var(--font-title)',
                transition: 'all 0.3s'
              }}
              className="wordcloud-text-hover"
            >
              {item.text}
            </text>
          );
        })}
      </svg>
    );
  };

  return (
    <div style={styles.container} className="animate-fade">
      <h2 style={styles.title} className="text-gradient">AI Model Analytics & Metrics</h2>
      <p style={styles.subtitle}>
        Live evaluation data of CineMind's sentiment classifier and content recommendations.
      </p>

      {/* Metric Cards Row */}
      <div style={styles.metricsRow}>
        <div style={styles.metricCard} className="glass">
          <Activity size={24} style={{ color: 'var(--primary)', marginBottom: 8 }} />
          <div style={styles.metricValue}>{(nlp_metrics.accuracy * 100).toFixed(1)}%</div>
          <div style={styles.metricLabel}>Model Accuracy</div>
        </div>
        <div style={styles.metricCard} className="glass">
          <Percent size={24} style={{ color: 'var(--accent)', marginBottom: 8 }} />
          <div style={styles.metricValue}>{(nlp_metrics.f1_score * 100).toFixed(1)}%</div>
          <div style={styles.metricLabel}>F1-Score (NLP)</div>
        </div>
        <div style={styles.metricCard} className="glass">
          <Award size={24} style={{ color: '#10b981', marginBottom: 8 }} />
          <div style={styles.metricValue}>{(nlp_metrics.precision * 100).toFixed(1)}%</div>
          <div style={styles.metricLabel}>Precision Rate</div>
        </div>
        <div style={styles.metricCard} className="glass">
          <Database size={24} style={{ color: '#3b82f6', marginBottom: 8 }} />
          <div style={styles.metricValue}>{stats.total_movies}</div>
          <div style={styles.metricLabel}>Corpus Size</div>
        </div>
      </div>

      <div style={styles.dashboardGrid}>
        {/* Left Column: NLP Visualizations */}
        <div style={styles.gridCol}>
          {/* SVG Word Cloud Container */}
          <div style={styles.sectionCard} className="glass">
            <h3 style={styles.cardHeader}>NLP Review Word Cloud</h3>
            <p style={styles.cardSubHeader}>Frequencies of descriptive tokens compiled from raw corpus texts.</p>
            <div style={{ marginTop: 12 }}>
              {renderWordCloud()}
            </div>
          </div>

          {/* Model Features Comparison List */}
          <div style={styles.sectionCard} className="glass">
            <h3 style={styles.cardHeader}>Model Coefficient Weights</h3>
            <p style={styles.cardSubHeader}>Positive and negative words having the highest mathematical influence.</p>
            
            <div style={styles.coefContainer}>
              {/* Positive Weights */}
              <div style={styles.coefCol}>
                <h4 style={{...styles.coefTitle, color: '#10b981'}}>
                  <Heart size={14} style={{ marginRight: 6 }} /> Top Positive Indicators
                </h4>
                <div style={styles.coefList}>
                  {top_positive_words.slice(0, 7).map((item, idx) => (
                    <div key={idx} style={styles.coefRow}>
                      <span style={styles.coefWord}>{item[0]}</span>
                      <div style={styles.barWrapper}>
                        <div style={{
                          ...styles.coefBarFill, 
                          width: `${Math.min(100, item[1] * 40)}%`,
                          backgroundColor: '#10b981'
                        }} />
                      </div>
                      <span style={styles.coefNum}>+{item[1].toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Negative Weights */}
              <div style={styles.coefCol}>
                <h4 style={{...styles.coefTitle, color: '#ef4444'}}>
                  <Frown size={14} style={{ marginRight: 6 }} /> Top Negative Indicators
                </h4>
                <div style={styles.coefList}>
                  {top_negative_words.slice(0, 7).map((item, idx) => (
                    <div key={idx} style={styles.coefRow}>
                      <span style={styles.coefWord}>{item[0]}</span>
                      <div style={styles.barWrapper}>
                        <div style={{
                          ...styles.coefBarFill, 
                          width: `${Math.min(100, Math.abs(item[1]) * 40)}%`,
                          backgroundColor: '#ef4444'
                        }} />
                      </div>
                      <span style={styles.coefNum}>{item[1].toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Catalog breakdown & Top Rated */}
        <div style={styles.gridCol}>
          {/* Genre Distribution Bar Chart */}
          <div style={styles.sectionCard} className="glass">
            <h3 style={styles.cardHeader}>Genre Volume Distribution</h3>
            <p style={styles.cardSubHeader}>Total movie counts per genre in CineMind database.</p>
            <div style={styles.genreChartList}>
              {trending_genres.map((g, idx) => {
                const maxCount = Math.max(...trending_genres.map(x => x.count));
                const pct = (g.count / maxCount) * 100;
                return (
                  <div key={idx} style={styles.genreChartRow}>
                    <span style={styles.genreChartName}>{g.genre}</span>
                    <div style={styles.genreBarBg}>
                      <div style={{
                        ...styles.genreBarFill,
                        width: `${pct}%`,
                        background: 'linear-gradient(90deg, var(--primary) 0%, var(--accent) 100%)'
                      }} />
                    </div>
                    <span style={styles.genreChartVal}>{g.count} films</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Top Rated Catalog Entries */}
          <div style={styles.sectionCard} className="glass">
            <h3 style={styles.cardHeader}>Top Rated CineMind Catalog</h3>
            <p style={styles.cardSubHeader}>Highest rated movies across all genres.</p>
            <div style={styles.topRatedList}>
              {top_rated.map((movie, idx) => (
                <div key={idx} style={styles.topRatedRow}>
                  <div style={styles.topRatedIndex}>#{idx + 1}</div>
                  <div style={styles.topRatedTitle}>{movie.title}</div>
                  <div style={styles.topRatedScore}>★ {movie.rating.toFixed(1)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '2.5rem 4%',
    textAlign: 'left'
  },
  title: {
    fontSize: '2rem',
    fontWeight: '800',
    marginBottom: '0.25rem'
  },
  subtitle: {
    color: 'var(--text-muted)',
    fontSize: '0.95rem',
    marginBottom: '2rem'
  },
  metricsRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '1.25rem',
    marginBottom: '2rem',
    '@media (max-width: 768px)': {
      gridTemplateColumns: 'repeat(2, 1fr)'
    }
  },
  metricCard: {
    borderRadius: '12px',
    padding: '1.5rem',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    boxShadow: 'var(--shadow-sm)'
  },
  metricValue: {
    fontSize: '2rem',
    fontWeight: '800',
    color: '#fff',
    lineHeight: '1.2',
    margin: '4px 0'
  },
  metricLabel: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: '0.02em'
  },
  dashboardGrid: {
    display: 'grid',
    gridTemplateColumns: '1.1fr 0.9fr',
    gap: '1.5rem',
    '@media (max-width: 1024px)': {
      gridTemplateColumns: '1fr'
    }
  },
  gridCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem'
  },
  sectionCard: {
    borderRadius: '16px',
    padding: '1.5rem',
    boxShadow: 'var(--shadow-lg)'
  },
  cardHeader: {
    fontSize: '1.15rem',
    fontWeight: '700',
    color: '#fff'
  },
  cardSubHeader: {
    fontSize: '0.8rem',
    color: 'var(--text-dim)',
    marginBottom: '1rem'
  },
  wordCloudSvg: {
    display: 'block',
    margin: '0 auto',
    borderRadius: '8px',
    overflow: 'hidden'
  },
  coefContainer: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '1.5rem',
    '@media (max-width: 550px)': {
      gridTemplateColumns: '1fr'
    }
  },
  coefCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px'
  },
  coefTitle: {
    fontSize: '0.85rem',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: '0.02em',
    display: 'flex',
    alignItems: 'center',
    paddingBottom: '4px',
    borderBottom: '1px dashed var(--border-glass)'
  },
  coefList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },
  coefRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    fontSize: '0.8rem',
    gap: '8px'
  },
  coefWord: {
    color: '#fff',
    width: '75px',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    fontWeight: '500'
  },
  barWrapper: {
    flexGrow: 1,
    height: '6px',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: '3px',
    overflow: 'hidden',
    position: 'relative'
  },
  coefBarFill: {
    height: '100%',
    borderRadius: '3px'
  },
  coefNum: {
    width: '45px',
    textAlign: 'right',
    fontFamily: 'var(--mono)',
    fontWeight: '600'
  },
  genreChartList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  genreChartRow: {
    display: 'flex',
    alignItems: 'center',
    fontSize: '0.85rem',
    gap: '10px'
  },
  genreChartName: {
    width: '80px',
    color: '#fff',
    fontWeight: '600'
  },
  genreBarBg: {
    flexGrow: 1,
    height: '8px',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: '4px',
    overflow: 'hidden'
  },
  genreBarFill: {
    height: '100%',
    borderRadius: '4px'
  },
  genreChartVal: {
    color: 'var(--text-muted)',
    width: '55px',
    textAlign: 'right'
  },
  topRatedList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },
  topRatedRow: {
    display: 'flex',
    alignItems: 'center',
    padding: '10px',
    borderRadius: '8px',
    backgroundColor: 'rgba(255,255,255,0.02)',
    border: '1px solid var(--border-glass)',
    gap: '10px'
  },
  topRatedIndex: {
    color: 'var(--primary)',
    fontWeight: '700',
    fontSize: '0.9rem',
    width: '24px'
  },
  topRatedTitle: {
    color: '#fff',
    fontSize: '0.85rem',
    fontWeight: '600',
    flexGrow: 1
  },
  topRatedScore: {
    color: '#fbbf24',
    fontSize: '0.85rem',
    fontWeight: '700'
  },
  loader: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '50vh',
    color: 'var(--text-muted)',
    fontSize: '1.1rem'
  }
};
