import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, X, Send, Bot, User, Sparkles } from 'lucide-react';
import axios from 'axios';

const API_BASE = 'http://localhost:5000/api';

export default function Chatbot({ onMovieSelect }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: "Hello! I'm CineMind AI. 🍿\n\nAsk me for recommendation tips like: \n• *'Suggest a happy movie'*\n• *'Show me sci-fi by Christopher Nolan'*\n• *'What romantic comedies do you have?'*"
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  const handleSend = async (e) => {
    if (e) e.preventDefault();
    if (!inputText.trim()) return;

    const userText = inputText;
    setInputText('');
    setMessages(prev => [...prev, { sender: 'user', text: userText }]);
    setLoading(true);

    try {
      const res = await axios.post(`${API_BASE}/chat`, { message: userText });
      
      setMessages(prev => [...prev, { 
        sender: 'bot', 
        text: res.data.reply,
        movies: res.data.movies || [] 
      }]);
    } catch (err) {
      console.error('Chatbot error:', err);
      setMessages(prev => [...prev, { 
        sender: 'bot', 
        text: "Sorry, I'm experiencing trouble scanning the cinematic matrix. Please try again." 
      }]);
    } finally {
      setLoading(false);
    }
  };

  // Quick prompt triggers
  const handleQuickPrompt = (prompt) => {
    setInputText(prompt);
  };

  const formatText = (text) => {
    // Basic regex replacement for bold and bullet lists in chatbot messages
    let formatted = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    formatted = formatted.replace(/\*(.*?)\*/g, '<em>$1</em>');
    formatted = formatted.replace(/\n/g, '<br/>');
    return <span dangerouslySetInnerHTML={{ __html: formatted }} />;
  };

  return (
    <div style={styles.container}>
      {/* Floating Toggle Icon */}
      {!isOpen && (
        <button 
          style={styles.floatingBtn} 
          onClick={() => setIsOpen(true)}
          className="float-effect"
          title="Open CineMind AI Chatbot"
        >
          <MessageSquare size={24} />
          <span style={styles.btnPulse} />
        </button>
      )}

      {/* Chat Box Drawer */}
      {isOpen && (
        <div style={styles.chatBox} className="glass-panel animate-slide">
          {/* Header */}
          <div style={styles.header}>
            <div style={styles.headerTitle}>
              <Sparkles size={16} style={{ color: 'var(--primary)' }} />
              <span>CineMind AI Companion</span>
            </div>
            <button style={styles.closeBtn} onClick={() => setIsOpen(false)}>
              <X size={18} />
            </button>
          </div>

          {/* Messages Drawer */}
          <div style={styles.messageArea} ref={scrollRef}>
            {messages.map((msg, idx) => (
              <div 
                key={idx} 
                style={{
                  ...styles.msgRow,
                  justifyContent: msg.sender === 'user' ? 'flex-end' : 'flex-start'
                }}
              >
                {msg.sender === 'bot' && (
                  <div style={{...styles.avatar, backgroundColor: 'rgba(229, 9, 20, 0.1)'}}>
                    <Bot size={14} style={{ color: 'var(--primary)' }} />
                  </div>
                )}
                
                <div style={{
                  ...styles.bubble,
                  backgroundColor: msg.sender === 'user' ? 'var(--primary)' : 'rgba(255,255,255,0.04)',
                  border: msg.sender === 'user' ? 'none' : '1px solid var(--border-glass)',
                  borderRadius: msg.sender === 'user' ? '14px 14px 2px 14px' : '14px 14px 14px 2px',
                  color: '#fff'
                }}>
                  {formatText(msg.text)}

                  {/* Inside-bubble Movie recommendation cards */}
                  {msg.movies && msg.movies.length > 0 && (
                    <div style={styles.movieRecsShelf}>
                      {msg.movies.map((m) => (
                        <div 
                          key={m.id} 
                          style={styles.movieRecCard} 
                          onClick={() => onMovieSelect(m.id)}
                        >
                          <img src={m.poster} alt={m.title} style={styles.movieRecPoster} />
                          <div style={styles.movieRecTitle}>{m.title}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {msg.sender === 'user' && (
                  <div style={{...styles.avatar, backgroundColor: 'rgba(168, 85, 247, 0.1)'}}>
                    <User size={14} style={{ color: 'var(--accent)' }} />
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div style={styles.msgRow}>
                <div style={{...styles.avatar, backgroundColor: 'rgba(229, 9, 20, 0.1)'}}>
                  <Bot size={14} style={{ color: 'var(--primary)' }} />
                </div>
                <div style={styles.loadingBubble}>
                  <span>Thinking</span>
                  <span className="dot-pulse" style={styles.dot1}>.</span>
                  <span className="dot-pulse" style={styles.dot2}>.</span>
                  <span className="dot-pulse" style={styles.dot3}>.</span>
                </div>
              </div>
            )}
          </div>

          {/* Quick Prompts Row */}
          <div style={styles.quickPrompts}>
            <button style={styles.quickTag} onClick={() => handleQuickPrompt("Suggest happy movies")}>Happy Movies</button>
            <button style={styles.quickTag} onClick={() => handleQuickPrompt("Nolan movies")}>Nolan</button>
            <button style={styles.quickTag} onClick={() => handleQuickPrompt("Romantic comedy")}>Romantic Comedy</button>
          </div>

          {/* Footer Input */}
          <form onSubmit={handleSend} style={styles.footer}>
            <input
              type="text"
              placeholder="Ask CineMind AI..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              style={styles.input}
            />
            <button type="submit" disabled={!inputText.trim()} style={styles.sendBtn}>
              <Send size={14} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    position: 'fixed',
    bottom: '25px',
    right: '25px',
    zIndex: 9999
  },
  floatingBtn: {
    width: '56px',
    height: '56px',
    borderRadius: '50%',
    backgroundColor: 'var(--primary)',
    color: '#fff',
    border: 'none',
    boxShadow: '0 8px 24px rgba(229, 9, 20, 0.4)',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative'
  },
  btnPulse: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: '50%',
    border: '2px solid var(--primary)',
    animation: 'pulseGlow 2s infinite',
    pointerEvents: 'none'
  },
  chatBox: {
    width: '360px',
    height: '480px',
    borderRadius: '16px',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    boxShadow: '0 12px 40px rgba(0,0,0,0.8)',
    border: '1px solid rgba(255,255,255,0.08)'
  },
  header: {
    padding: '12px 16px',
    borderBottom: '1px solid var(--border-glass)',
    backgroundColor: 'rgba(7, 8, 13, 0.4)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  headerTitle: {
    fontSize: '0.85rem',
    fontWeight: '700',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    gap: '6px'
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--text-muted)',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center'
  },
  messageArea: {
    flexGrow: 1,
    padding: '16px',
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  msgRow: {
    display: 'flex',
    gap: '8px',
    alignItems: 'flex-end',
    maxWidth: '85%'
  },
  avatar: {
    width: '24px',
    height: '24px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0
  },
  bubble: {
    padding: '10px 14px',
    fontSize: '0.825rem',
    lineHeight: '1.4',
    textAlign: 'left'
  },
  movieRecsShelf: {
    display: 'flex',
    gap: '8px',
    overflowX: 'auto',
    marginTop: '10px',
    paddingBottom: '4px',
    width: '250px'
  },
  movieRecCard: {
    width: '70px',
    flexShrink: 0,
    cursor: 'pointer',
    borderRadius: '4px',
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.02)',
    border: '1px solid rgba(255,255,255,0.05)'
  },
  movieRecPoster: {
    width: '100%',
    height: '90px',
    objectFit: 'cover'
  },
  movieRecTitle: {
    fontSize: '0.6rem',
    fontWeight: '600',
    color: '#fff',
    padding: '2px',
    textOverflow: 'ellipsis',
    overflow: 'hidden',
    whiteSpace: 'nowrap'
  },
  loadingBubble: {
    padding: '10px 14px',
    backgroundColor: 'rgba(255,255,255,0.04)',
    border: '1px solid var(--border-glass)',
    borderRadius: '14px 14px 14px 2px',
    color: 'var(--text-muted)',
    fontSize: '0.8rem',
    display: 'flex',
    alignItems: 'center',
    gap: '2px'
  },
  quickPrompts: {
    padding: '6px 12px',
    display: 'flex',
    gap: '6px',
    overflowX: 'auto',
    borderTop: '1px dashed var(--border-glass)',
    backgroundColor: 'rgba(0,0,0,0.1)',
    flexShrink: 0
  },
  quickTag: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    color: 'var(--text-muted)',
    border: '1px solid var(--border-glass)',
    borderRadius: '12px',
    padding: '2px 8px',
    fontSize: '0.7rem',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    transition: 'all 0.2s'
  },
  footer: {
    padding: '10px 16px',
    borderTop: '1px solid var(--border-glass)',
    backgroundColor: 'rgba(7, 8, 13, 0.4)',
    display: 'flex',
    gap: '8px',
    alignItems: 'center',
    flexShrink: 0
  },
  input: {
    flexGrow: 1,
    backgroundColor: 'rgba(255,255,255,0.05)',
    border: '1px solid var(--border-glass)',
    borderRadius: '18px',
    padding: '6px 14px',
    color: '#fff',
    fontSize: '0.825rem',
    outline: 'none',
    fontFamily: 'var(--font-main)'
  },
  sendBtn: {
    width: '30px',
    height: '30px',
    borderRadius: '50%',
    backgroundColor: 'var(--primary)',
    color: '#fff',
    border: 'none',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'transform 0.2s'
  }
};
