import React, { useState, useEffect, useRef } from 'react';
import { Search, Film, User, LogOut, LayoutDashboard, Bookmark, Sparkles } from 'lucide-react';
import axios from 'axios';

const API_BASE = 'http://localhost:5000/api';

export default function Navbar({ 
  user, 
  onLoginClick, 
  onLogout, 
  onSearch, 
  activeTab, 
  setActiveTab,
  onMovieSelect
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  // Fetch search autocomplete suggestions
  useEffect(() => {
    const fetchSuggestions = async () => {
      if (!searchQuery || searchQuery.trim().length < 2) {
        setSuggestions([]);
        return;
      }
      try {
        const res = await axios.get(`${API_BASE}/search/suggestions?q=${encodeURIComponent(searchQuery)}`);
        setSuggestions(res.data);
      } catch (err) {
        console.error('Error fetching search suggestions:', err);
      }
    };

    const delayDebounce = setTimeout(() => {
      fetchSuggestions();
    }, 150);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);

  // Click outside listener for autocomplete dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e) => {
    if (e) e.preventDefault();
    onSearch(searchQuery);
    setShowDropdown(false);
    setActiveTab('browse');
  };

  const handleSuggestionClick = (suggestion) => {
    if (suggestion.type === 'movie') {
      onMovieSelect(suggestion.id);
      setSearchQuery('');
    } else {
      setSearchQuery(suggestion.text);
      onSearch(suggestion.text);
      setActiveTab('browse');
    }
    setShowDropdown(false);
  };

  return (
    <nav style={styles.nav} className="glass">
      <div style={styles.left}>
        <div style={styles.logo} onClick={() => { setSearchQuery(''); onSearch(''); setActiveTab('browse'); }}>
          <Sparkles size={24} style={{ color: 'var(--primary)' }} />
          <span style={styles.logoText}>CineMind<span style={{ color: 'var(--accent)' }}>AI</span></span>
        </div>
        
        <div style={styles.navLinks}>
          <button 
            style={{...styles.navLink, color: activeTab === 'browse' ? '#fff' : 'var(--text-muted)'}} 
            onClick={() => { setSearchQuery(''); onSearch(''); setActiveTab('browse'); }}
          >
            Browse
          </button>
          <button 
            style={{...styles.navLink, color: activeTab === 'dashboard' ? '#fff' : 'var(--text-muted)'}} 
            onClick={() => setActiveTab('dashboard')}
          >
            <LayoutDashboard size={14} style={{ marginRight: 5 }} />
            ML Dashboard
          </button>
          {user && (
            <button 
              style={{...styles.navLink, color: activeTab === 'watchlist' ? '#fff' : 'var(--text-muted)'}} 
              onClick={() => setActiveTab('watchlist')}
            >
              <Bookmark size={14} style={{ marginRight: 5 }} />
              My List
            </button>
          )}
        </div>
      </div>

      <div style={styles.right}>
        {/* Instant Search Bar */}
        <form onSubmit={handleSearchSubmit} style={styles.searchForm} ref={dropdownRef}>
          <div style={styles.searchWrapper}>
            <input
              type="text"
              placeholder="Search title, cast, director..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowDropdown(true);
              }}
              onFocus={() => setShowDropdown(true)}
              style={styles.searchInput}
            />
            <button type="submit" style={styles.searchBtn}>
              <Search size={18} />
            </button>
          </div>

          {/* Autocomplete Dropdown */}
          {showDropdown && suggestions.length > 0 && (
            <div className="glass-panel" style={styles.dropdown}>
              {suggestions.map((item, idx) => (
                <div 
                  key={idx} 
                  onClick={() => handleSuggestionClick(item)}
                  style={styles.dropdownItem}
                  className="dropdown-item-hover"
                >
                  <Film size={14} style={{ 
                    marginRight: 10, 
                    color: item.type === 'movie' ? 'var(--primary)' : 'var(--accent)' 
                  }} />
                  <span style={styles.suggestionText}>{item.text}</span>
                  <span style={styles.suggestionBadge}>{item.type}</span>
                </div>
              ))}
            </div>
          )}
        </form>

        {/* Auth profile indicator */}
        {user ? (
          <div style={styles.profileContainer}>
            <div style={styles.avatar}>
              <User size={16} />
              <span style={styles.username}>{user.username}</span>
            </div>
            <button onClick={onLogout} style={styles.logoutBtn} title="Log Out">
              <LogOut size={16} />
            </button>
          </div>
        ) : (
          <button onClick={onLoginClick} className="btn-primary" style={styles.loginBtn}>
            Sign In
          </button>
        )}
      </div>
    </nav>
  );
}

const styles = {
  nav: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0.85rem 4%',
    position: 'sticky',
    top: 0,
    zIndex: 100,
    borderBottom: '1px solid var(--border-glass)'
  },
  left: {
    display: 'flex',
    alignItems: 'center',
    gap: '2.5rem'
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    cursor: 'pointer'
  },
  logoText: {
    fontSize: '1.4rem',
    fontWeight: '800',
    letterSpacing: '-0.03em',
    color: '#fff'
  },
  navLinks: {
    display: 'flex',
    gap: '1.25rem'
  },
  navLink: {
    background: 'none',
    border: 'none',
    fontSize: '0.9rem',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    transition: 'color 0.2s'
  },
  right: {
    display: 'flex',
    alignItems: 'center',
    gap: '1.5rem'
  },
  searchForm: {
    position: 'relative',
    width: '280px'
  },
  searchWrapper: {
    display: 'flex',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    border: '1px solid var(--border-glass)',
    borderRadius: '20px',
    padding: '4px 12px',
    transition: 'var(--transition)'
  },
  searchInput: {
    background: 'none',
    border: 'none',
    outline: 'none',
    color: '#fff',
    fontSize: '0.85rem',
    width: '100%',
    fontFamily: 'var(--font-main)'
  },
  searchBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--text-muted)',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center'
  },
  dropdown: {
    position: 'absolute',
    top: '110%',
    left: 0,
    width: '100%',
    borderRadius: '12px',
    overflow: 'hidden',
    padding: '4px 0',
    boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
    zIndex: 101
  },
  dropdownItem: {
    display: 'flex',
    alignItems: 'center',
    padding: '10px 14px',
    cursor: 'pointer',
    fontSize: '0.85rem',
    borderBottom: '1px solid rgba(255, 255, 255, 0.02)',
    transition: 'background-color 0.2s'
  },
  suggestionText: {
    color: '#fff',
    flexGrow: 1,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap'
  },
  suggestionBadge: {
    fontSize: '0.7rem',
    padding: '2px 6px',
    borderRadius: '4px',
    backgroundColor: 'rgba(255,255,255,0.06)',
    color: 'var(--text-muted)',
    textTransform: 'capitalize'
  },
  profileContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    backgroundColor: 'rgba(255,255,255,0.05)',
    padding: '4px 10px 4px 6px',
    borderRadius: '20px',
    border: '1px solid var(--border-glass)'
  },
  avatar: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    color: '#fff',
    fontSize: '0.85rem',
    fontWeight: '600'
  },
  username: {
    maxWidth: '80px',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap'
  },
  logoutBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--text-muted)',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    transition: 'color 0.2s',
    paddingLeft: '4px',
    borderLeft: '1px solid rgba(255, 255, 255, 0.1)'
  },
  loginBtn: {
    padding: '0.45rem 1.1rem',
    fontSize: '0.85rem',
    borderRadius: '16px'
  }
};
