import React, { useState, useRef, useEffect } from 'react';
import { useAIAssistant } from '../hooks/useAIAssistant';

const QUICK_QUESTIONS = ['Дай підказку', 'Як використовувати if?', 'Що таке цикл?'];

export default function AIChat({ levelContext }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const { messages, loading, sendMessage, resetMessages } = useAIAssistant();
  const bottomRef = useRef(null);

  useEffect(() => {
    if (open && bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open]);

  useEffect(() => {
    resetMessages();
  }, [levelContext, resetMessages]);

  const handleSend = () => {
    const text = input.trim();
    if (!text || loading) return;
    setInput('');
    sendMessage(text, levelContext);
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      <button
        onClick={() => setOpen(v => !v)}
        aria-label="Відкрити ШІ-помічника"
        style={{
          position: 'fixed',
          bottom: 24,
          right: 24,
          width: 56,
          height: 56,
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #4f9eff, #7b5cff)',
          color: '#fff',
          fontSize: 24,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 20px rgba(79,158,255,0.5)',
          border: 'none',
          cursor: 'pointer',
          zIndex: 1000,
          transition: 'transform 0.2s ease',
          transform: open ? 'rotate(10deg) scale(1.1)' : 'scale(1)',
          animation: !open ? 'pulse-glow 2s infinite' : 'none',
        }}
        title="ШІ-помічник"
      >
        🤖
      </button>

      {open && (
        <div style={{
          position: 'fixed',
          bottom: 92,
          right: 24,
          width: 340,
          height: 420,
          background: 'var(--bg3)',
          border: '1px solid var(--border)',
          borderRadius: 16,
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 8px 40px rgba(0,0,0,0.5)',
          zIndex: 999,
          animation: 'fadeIn 0.2s ease',
          overflow: 'hidden',
        }}>
          <div style={{
            padding: '12px 16px',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            background: 'var(--surface)',
          }}>
            <span style={{ fontSize: 20 }}>🤖</span>
            <div>
              <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--text)' }}>ШІ-помічник</div>
              <div style={{ fontSize: 11, color: 'var(--green)' }}>● Онлайн</div>
            </div>
            <button
              onClick={resetMessages}
              disabled={loading}
              title="Очистити чат"
              style={{
                marginLeft: 'auto',
                background: 'none',
                border: 'none',
                color: 'var(--text3)',
                fontSize: 14,
                padding: '2px 6px',
                borderRadius: 6,
                cursor: 'pointer',
                opacity: loading ? 0.4 : 0.7,
              }}
            >↺</button>
            <button
              onClick={() => setOpen(false)}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--text3)',
                fontSize: 18,
                lineHeight: 1,
                padding: '2px 6px',
                borderRadius: 6,
                cursor: 'pointer',
              }}
            >×</button>
          </div>
          <div style={{
            flex: 1,
            overflowY: 'auto',
            padding: '12px 14px',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}>
            {messages.map((m, i) => (
              <div key={i} style={{
                display: 'flex',
                justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start',
              }}>
                <div style={{
                  maxWidth: '82%',
                  padding: '8px 12px',
                  borderRadius: m.role === 'user' ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
                  background: m.role === 'user'
                    ? 'linear-gradient(135deg, #4f9eff, #7b5cff)'
                    : 'var(--surface2)',
                  color: 'var(--text)',
                  fontSize: 13,
                  lineHeight: 1.5,
                  boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
                  whiteSpace: 'pre-wrap',
                }}>
                  {m.content}
                </div>
              </div>
            ))}

            {loading && (
              <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                <div style={{
                  padding: '10px 14px',
                  borderRadius: '12px 12px 12px 2px',
                  background: 'var(--surface2)',
                  display: 'flex',
                  gap: 4,
                  alignItems: 'center',
                }}>
                  {[0, 1, 2].map(i => (
                    <div key={i} style={{
                      width: 6, height: 6,
                      borderRadius: '50%',
                      background: 'var(--accent)',
                      animation: `bounce-in 0.8s ${i * 0.15}s infinite alternate`,
                    }}/>
                  ))}
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
          <div style={{
            padding: '6px 12px',
            display: 'flex',
            gap: 6,
            flexWrap: 'wrap',
            borderTop: '1px solid var(--border)',
          }}>
            {QUICK_QUESTIONS.map(q => (
              <button
                key={q}
                onClick={() => sendMessage(q, levelContext)}
                disabled={loading}
                style={{
                  padding: '4px 10px',
                  borderRadius: 20,
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  color: 'var(--text2)',
                  fontSize: 11,
                  cursor: loading ? 'not-allowed' : 'pointer',
                  opacity: loading ? 0.5 : 1,
                  transition: 'all 0.15s ease',
                }}
              >{q}</button>
            ))}
          </div>
          <div style={{
            padding: '10px 12px',
            display: 'flex',
            gap: 8,
            borderTop: '1px solid var(--border)',
          }}>
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Постав питання..."
              disabled={loading}
              style={{
                flex: 1,
                padding: '8px 12px',
                borderRadius: 8,
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                color: 'var(--text)',
                fontSize: 13,
                fontFamily: 'var(--font-body)',
                outline: 'none',
              }}
            />
            <button
              onClick={handleSend}
              disabled={loading || !input.trim()}
              style={{
                padding: '8px 14px',
                borderRadius: 8,
                background: 'linear-gradient(135deg, #4f9eff, #7b5cff)',
                border: 'none',
                color: '#fff',
                fontWeight: 600,
                fontSize: 14,
                cursor: loading || !input.trim() ? 'not-allowed' : 'pointer',
                opacity: loading || !input.trim() ? 0.5 : 1,
                transition: 'opacity 0.2s ease',
              }}
            >→</button>
          </div>
        </div>
      )}
    </>
  );
}
