import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import Confetti from 'react-confetti';

export default function SuccessModal({ level, score, onContinue, onRetry, onBackToEditor }) {
  const [windowSize, setWindowSize] = useState({ width: window.innerWidth, height: window.innerHeight });

  useEffect(() => {
    const handler = () => setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  }, []);

  const { explanation } = level;
  const { concept } = explanation;

  const stopWheelBubble = (e) => {
    e.stopPropagation();
  };

  const modal = (
    <>
      <div style={{ position: 'fixed', inset: 0, zIndex: 9998, pointerEvents: 'none' }}>
        <Confetti
          width={windowSize.width}
          height={windowSize.height}
          recycle={false}
          numberOfPieces={300}
          colors={['#4f9eff', '#7b5cff', '#22d3a0', '#fbbf24', '#fb923c']}
        />
      </div>

      <div
        role="presentation"
        onWheel={stopWheelBubble}
        style={{
          position: 'fixed', inset: 0,
          background: 'rgba(10,14,26,0.88)',
          backdropFilter: 'blur(8px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 9999, padding: 20,
          pointerEvents: 'auto',
        }}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="success-modal-title"
          onWheel={stopWheelBubble}
          style={{
            background: 'var(--bg3)',
            border: '1px solid var(--border)',
            borderRadius: 20,
            width: '100%',
            maxWidth: 'min(820px, calc(100vw - 40px))',
            height: 'min(90vh, calc(100vh - 40px))',
            maxHeight: 'min(90vh, calc(100vh - 40px))',
            minHeight: 0,
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            boxShadow: '0 20px 60px rgba(0,0,0,0.6), var(--glow-green)',
            animation: 'bounce-in 0.5s ease',
            pointerEvents: 'auto',
          }}
        >

          <div style={{
            flexShrink: 0,
            padding: '28px 28px 22px',
            textAlign: 'center',
            background: 'linear-gradient(180deg, rgba(34,211,160,0.1) 0%, transparent 100%)',
            borderBottom: '1px solid var(--border)',
          }}>
            <div style={{ fontSize: 52, marginBottom: 10, animation: 'float 2s ease infinite' }}>🎉</div>
            <h2 id="success-modal-title" style={{
              fontFamily: 'var(--font-display)',
              fontSize: 24, fontWeight: 700,
              color: 'var(--green)', marginBottom: 6,
            }}>{explanation.title}</h2>
            <p style={{ color: 'var(--text2)', fontSize: 13, marginBottom: score ? 16 : 0 }}>{explanation.subtitle}</p>

            {score && (
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 20,
                padding: '10px 24px', borderRadius: 12,
                background: 'rgba(251,191,36,0.08)',
                border: '1px solid rgba(251,191,36,0.25)',
                marginTop: 4,
              }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 28, fontWeight: 700, color: 'var(--yellow)' }}>
                    {score.score}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text3)' }}>очків</div>
                </div>
                <div style={{ width: 1, height: 32, background: 'var(--border)' }}/>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 16, fontWeight: 600, color: 'var(--text)' }}>{score.blocks}</div>
                  <div style={{ fontSize: 11, color: 'var(--text3)' }}>блоків</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 16, fontWeight: 600, color: 'var(--text)' }}>{score.steps}</div>
                  <div style={{ fontSize: 11, color: 'var(--text3)' }}>кроків</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 16, fontWeight: 600, color: 'var(--text)' }}>
                    {Math.floor(score.time/60)}:{String(score.time%60).padStart(2,'0')}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text3)' }}>час</div>
                </div>
              </div>
            )}
          </div>

          <div
            onWheel={stopWheelBubble}
            style={{
              flex: '1 1 0',
              minHeight: 0,
              overflowY: 'auto',
              overflowX: 'hidden',
              WebkitOverflowScrolling: 'touch',
              overscrollBehavior: 'contain',
              padding: '22px 26px',
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
            }}
          >

            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              padding: '6px 14px', borderRadius: 20,
              background: 'rgba(79,158,255,0.1)',
              border: '1px solid rgba(79,158,255,0.25)',
              color: 'var(--accent)',
              fontSize: 13, fontWeight: 600,
              alignSelf: 'flex-start',
            }}>
              💡 {concept.name}
            </div>

            <p style={{
              color: 'var(--text)', fontSize: 14, lineHeight: 1.8,
              whiteSpace: 'pre-line',
            }}>
              {concept.description}
            </p>

            <div style={{
              background: 'var(--bg)',
              border: '1px solid var(--border)',
              borderRadius: 12,
              overflow: 'hidden',
              flexShrink: 0,
            }}
            >
              <div style={{
                padding: '8px 14px',
                borderBottom: '1px solid var(--border)',
                background: 'var(--surface)',
                fontSize: 11, color: 'var(--text3)',
                fontFamily: 'var(--font-mono)',
                display: 'flex', alignItems: 'center', gap: 6,
              }}>
                <span style={{ color: 'var(--accent)' }}>{'</>'}</span>
                Так це виглядає у справжньому коді:
              </div>
              <pre style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 13,
                color: '#a5f3fc',
                padding: '14px 16px',
                margin: 0,
                lineHeight: 1.65,
                overflowX: 'auto',
                overflowY: 'visible',
                whiteSpace: 'pre',
                tabSize: 2,
              }}>
                {concept.code}
              </pre>
            </div>

            <div style={{
              padding: '12px 16px',
              borderRadius: 10,
              background: 'rgba(251,191,36,0.07)',
              border: '1px solid rgba(251,191,36,0.25)',
              color: 'var(--yellow)',
              fontSize: 13, lineHeight: 1.6,
              display: 'flex', gap: 10,
            }}>
              <span style={{ flexShrink: 0 }}>★</span>
              <span>{concept.highlight}</span>
            </div>
          </div>

          <div style={{
            flexShrink: 0,
            padding: '16px 24px',
            borderTop: '1px solid var(--border)',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}>
            <button
              type="button"
              onClick={onBackToEditor}
              style={{
                width: '100%', padding: '11px',
                borderRadius: 10,
                background: 'rgba(79,158,255,0.12)',
                border: '1px solid rgba(79,158,255,0.35)',
                color: 'var(--accent)',
                fontWeight: 600, fontSize: 14,
                fontFamily: 'var(--font-body)',
                cursor: 'pointer',
              }}
            >↩ До блоків і програмування</button>
            <div style={{ display: 'flex', gap: 12 }}>
              <button
                type="button"
                onClick={onRetry}
                style={{
                  flex: 1, padding: '11px',
                  borderRadius: 10,
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  color: 'var(--text2)',
                  fontWeight: 600, fontSize: 13,
                  fontFamily: 'var(--font-body)',
                  cursor: 'pointer',
                }}
              >Спробувати ще раз</button>
              <button
                type="button"
                onClick={onContinue}
                style={{
                  flex: 2, padding: '11px',
                  borderRadius: 10,
                  background: 'linear-gradient(135deg, #22d3a0, #4f9eff)',
                  color: '#fff',
                  fontWeight: 700, fontSize: 14,
                  fontFamily: 'var(--font-body)',
                  boxShadow: 'var(--glow-green)',
                  cursor: 'pointer',
                }}
              >Наступний рівень →</button>
            </div>
          </div>
        </div>
      </div>
    </>
  );

  return createPortal(modal, document.body);
}
