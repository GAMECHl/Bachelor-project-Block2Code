
import React, { useState, useEffect } from 'react';

const stats = [
  { value: '20+', label: 'завдань' },
  { value: '5', label: 'типів блоків' },
  { value: '∞', label: 'спроб' },
];

const steps = [
  { num: '01', icon: '🧩', title: 'Склади програму', desc: 'Перетягуй блоки у робочу область і з\'єднуй їх у ланцюжок' },
  { num: '02', icon: '▶', title: 'Запусти робота', desc: 'Натисни «Запустити» і дивись як робот виконує твою програму' },
  { num: '03', icon: '💡', title: 'Дізнайся як це працює', desc: 'Після перемоги побачиш як твої блоки виглядають у справжньому коді' },
];

export default function HomePage({ onStart, onLogout, player }) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick(t => t + 1), 2000);
    return () => clearInterval(id);
  }, []);
  const robotX = [1, 2, 3, 4, 4, 4][tick % 6];
  const robotY = [2, 2, 2, 2, 1, 0][tick % 6];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

      <div style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none' }}>
        <svg width="100%" height="100%" style={{ opacity: 0.12 }}>
          <defs>
            <pattern id="hgrid" width="48" height="48" patternUnits="userSpaceOnUse">
              <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#2a3560" strokeWidth="1"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#hgrid)" />
        </svg>
        <div style={{ position: 'absolute', top: '10%', left: '5%', width: 500, height: 500, borderRadius: '50%', background: 'radial-gradient(circle, rgba(79,158,255,0.1) 0%, transparent 70%)', animation: 'hero-glow 5s ease infinite' }}/>
        <div style={{ position: 'absolute', bottom: '10%', right: '5%', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(123,92,255,0.1) 0%, transparent 70%)', animation: 'hero-glow 6s 1.5s ease infinite' }}/>
        <div style={{ position: 'absolute', top: '50%', right: '20%', width: 250, height: 250, borderRadius: '50%', background: 'radial-gradient(circle, rgba(34,211,160,0.07) 0%, transparent 70%)', animation: 'hero-glow 4s 0.5s ease infinite' }}/>
      </div>

      <nav style={{
        position: 'relative', zIndex: 10,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '18px 40px',
        borderBottom: '1px solid rgba(42,53,96,0.4)',
        backdropFilter: 'blur(10px)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 800, letterSpacing: '-0.5px' }}>Block2Code</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            padding: '5px 14px', borderRadius: 20,
            background: 'rgba(34,211,160,0.08)',
            border: '1px solid rgba(34,211,160,0.25)',
            color: 'var(--green)', fontSize: 12, fontWeight: 500,
          }}>🎓 Дипломний проєкт</div>
          {player && <button
            onClick={() => { onLogout(); window.location.reload(); }}
            style={{
              padding: '6px 16px', borderRadius: 20,
              background: 'rgba(248,113,113,0.08)',
              border: '1px solid rgba(248,113,113,0.25)',
              color: '#f87171', fontSize: 12, fontWeight: 500,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(248,113,113,0.16)'; e.currentTarget.style.borderColor = 'rgba(248,113,113,0.5)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'rgba(248,113,113,0.08)'; e.currentTarget.style.borderColor = 'rgba(248,113,113,0.25)'; }}
          >🚪 Вийти з акаунту</button>}
        </div>
      </nav>

      <div style={{
        flex: 1, position: 'relative', zIndex: 10,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '40px 40px 20px',
        gap: 60,
        flexWrap: 'wrap',
      }}>

        <div style={{ maxWidth: 540, animation: 'fadeIn 0.6s ease' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            padding: '5px 14px', borderRadius: 20,
            background: 'rgba(79,158,255,0.08)',
            border: '1px solid rgba(79,158,255,0.2)',
            color: 'var(--accent)', fontSize: 12, fontWeight: 500,
            marginBottom: 24,
          }}>
            ✨ Інтерактивна платформа для вивчення програмування
          </div>

          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(40px, 5.5vw, 72px)',
            fontWeight: 900, lineHeight: 1.1,
            marginBottom: 16, letterSpacing: '-1.5px',
          }}>
            Програмуй{' '}
            <span style={{
              background: 'linear-gradient(135deg, #4f9eff 0%, #7b5cff 50%, #22d3a0 100%)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            }}>граючи</span>
          </h1>
          <p style={{
            fontSize: 'clamp(16px, 1.8vw, 20px)',
            color: 'var(--text2)', fontWeight: 300, lineHeight: 1.5,
            marginBottom: 22, letterSpacing: '-0.3px',
          }}>
            — без складного синтаксису
          </p>

          <p style={{
            fontSize: 'clamp(15px, 1.4vw, 17px)',
            color: 'var(--text2)', lineHeight: 1.85,
            marginBottom: 36, maxWidth: 460,
          }}>
            Керуй роботом за допомогою логічних блоків, вирішуй головоломки та дізнавайся як це виглядає у справжньому коді — одразу після перемоги.
          </p>

          <div style={{ display: 'flex', gap: 28, marginBottom: 36 }}>
            {stats.map((s, i) => (
              <div key={i}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 800, color: 'var(--accent)' }}>{s.value}</div>
                <div style={{ fontSize: 12, color: 'var(--text3)' }}>{s.label}</div>
              </div>
            ))}
          </div>

          <button
            onClick={onStart}
            style={{
              padding: '15px 44px', borderRadius: 14,
              background: 'linear-gradient(135deg, #4f9eff, #7b5cff)',
              color: '#fff', fontFamily: 'var(--font-display)',
              fontSize: 17, fontWeight: 700,
              boxShadow: '0 8px 32px rgba(79,158,255,0.35)',
              transition: 'all 0.2s ease',
              animation: 'pulse-glow 2.5s infinite',
              cursor: 'pointer',
            }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 12px 40px rgba(79,158,255,0.5)'; }}
            onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 8px 32px rgba(79,158,255,0.35)'; }}
          >
            🚀 Розпочати
          </button>
        </div>

        <div style={{
          background: 'var(--bg3)',
          border: '1px solid var(--border)',
          borderRadius: 20,
          padding: 24,
          width: 300,
          boxShadow: '0 20px 60px rgba(0,0,0,0.4)',
          animation: 'fadeIn 0.6s 0.2s ease both',
          flexShrink: 0,
        }}>
          <div style={{ fontSize: 12, color: 'var(--text3)', fontFamily: 'var(--font-mono)', marginBottom: 12 }}>// Приклад рівня</div>

          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)',
            gap: 3, marginBottom: 16,
          }}>
            {Array.from({ length: 15 }, (_, i) => {
              const x = i % 5, y = Math.floor(i / 5);
              const isRobot = x === robotX && y === robotY;
              const isGoal = x === 4 && y === 0;
              const isWall = x === 2 && y !== 2;
              return (
                <div key={i} style={{
                  aspectRatio: '1',
                  borderRadius: 5,
                  background: isWall ? 'rgba(248,113,113,0.15)' : isGoal ? 'rgba(251,191,36,0.1)' : 'var(--surface)',
                  border: `1px solid ${isWall ? 'rgba(248,113,113,0.3)' : isGoal ? 'rgba(251,191,36,0.3)' : 'var(--border)'}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 14,
                  transition: 'all 0.4s ease',
                }}>
                  {isRobot ? '🤖' : isGoal ? '⭐' : isWall ? '🧱' : ''}
                </div>
              );
            })}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            {[
              { color: '#22d3a0', label: '▶ Початок програми' },
              { color: '#4f9eff', label: '🚶 Рухатись вперед' },
              { color: '#22d3a0', label: '🧠 Якщо [ 🧱 стіна ]' },
              { color: '#7b5cff', label: '  ↪️ Повернути праворуч' },
            ].map((b, i) => (
              <div key={i} style={{
                padding: '5px 10px', borderRadius: 6,
                background: `${b.color}18`,
                border: `1px solid ${b.color}40`,
                fontSize: 11, fontFamily: 'var(--font-mono)',
                color: 'var(--text2)',
                marginLeft: b.label.startsWith(' ') ? 12 : 0,
              }}>{b.label.trim()}</div>
            ))}
          </div>
        </div>
      </div>

      <div style={{
        position: 'relative', zIndex: 10,
        padding: '40px 40px 60px',
        maxWidth: 1000, margin: '0 auto', width: '100%',
        animation: 'fadeIn 0.6s 0.3s ease both',
      }}>
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div style={{ fontSize: 12, color: 'var(--text3)', fontWeight: 600, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 8 }}>Як це працює</div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 700 }}>Три простих кроки</h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
          {steps.map((s, i) => (
            <div key={i} style={{
              padding: '24px 22px',
              borderRadius: 16,
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              position: 'relative', overflow: 'hidden',
              transition: 'border-color 0.2s, transform 0.2s',
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border2)'; e.currentTarget.style.transform = 'translateY(-3px)'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = ''; }}
            >
              <div style={{
                position: 'absolute', top: 16, right: 16,
                fontFamily: 'var(--font-mono)', fontSize: 11,
                color: 'var(--text3)', opacity: 0.5,
              }}>{s.num}</div>
              <div style={{ fontSize: 30, marginBottom: 12 }}>{s.icon}</div>
              <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 8, fontFamily: 'var(--font-display)' }}>{s.title}</div>
              <div style={{ color: 'var(--text2)', fontSize: 13, lineHeight: 1.6 }}>{s.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
