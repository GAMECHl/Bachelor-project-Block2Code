import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  fetchScores,
  buildLeaderboard,
  buildGlobalLeaderboard,
  profileKey,
  LB_BROADCAST_CHANNEL,
} from '../data/storage';
import { useLeaderboardMePin } from '../hooks/useLeaderboardMePin';

const MEDALS = ['🥇', '🥈', '🥉'];
const POLL_MS = 9000;

function isCurrentPlayerEntry(entry, currentPlayer) {

  return entry.playerName === currentPlayer;
}

export default function Leaderboard({ levelId, currentPlayer, refreshKey }) {
  const gameMode = levelId != null;

  const [showModal, setShowModal] = useState(false);
  const [modalTab, setModalTab] = useState('level');
  const [scores, setScores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [meRowEl, setMeRowEl] = useState(null);
  const scrollRef = useRef(null);

  const tabKey = gameMode ? modalTab : 'global';

  const { showPinnedBar } = useLeaderboardMePin({
    open: showModal,
    meRowElement: meRowEl,
    scrollContainerRef: scrollRef,
    resetKey: tabKey,
  });

  useEffect(() => {
    if (!showModal) setMeRowEl(null);
  }, [showModal]);

  useEffect(() => {
    setMeRowEl(null);
  }, [modalTab]);

  const load = useCallback(async (forceRefresh = false, opts = {}) => {
    const silent = !!opts.silent;
    try {
      if (!silent) setLoading(true);
      const all = await fetchScores(forceRefresh);
      setScores(all);
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(false);
    load(true, { silent: true });
  }, [load, refreshKey]);

  useEffect(() => {
    const pull = (force = false) => load(force, { silent: true });
    function onStorage(e) {
      if (e.key === 'block2code_lb_ping') pull(true);
    }
    window.addEventListener('storage', onStorage);
    let bc;
    try {
      bc = new BroadcastChannel(LB_BROADCAST_CHANNEL);
      bc.onmessage = () => pull(true);
    } catch { }
    function onVisibility() {
      if (document.visibilityState === 'visible') pull(true);
    }
    document.addEventListener('visibilitychange', onVisibility);
    const intervalId = window.setInterval(() => pull(false), POLL_MS);
    return () => {
      window.removeEventListener('storage', onStorage);
      document.removeEventListener('visibilitychange', onVisibility);
      if (bc) bc.close();
      window.clearInterval(intervalId);
    };
  }, [load]);

  const topCompact = gameMode
    ? buildLeaderboard(scores, levelId, 5)
    : buildGlobalLeaderboard(scores, 5);

  const levelAll = gameMode ? buildLeaderboard(scores, levelId) : [];
  const globalAll = buildGlobalLeaderboard(scores);

  const modalShowsGlobal = !gameMode || modalTab === 'global';
  const activeAll = modalShowsGlobal ? globalAll : levelAll;

  const meIndex = currentPlayer
    ? activeAll.findIndex(e => isCurrentPlayerEntry(e, currentPlayer))
    : -1;
  const pinEntry = meIndex >= 0 ? activeAll[meIndex] : null;

  const openModal = () => {
    setModalTab(gameMode ? 'level' : 'global');
    setShowModal(true);
  };

  const compactTitle = gameMode ? '🏆 Топ цього рівня:' : '🌍 Загальний топ:';

  return (
    <>
      <div style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 12,
        padding: '10px 14px',
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        flexWrap: 'wrap',
        minHeight: 44,
      }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text2)', flexShrink: 0 }}>
          {compactTitle}
        </span>

        {loading && (
          <span style={{ fontSize: 12, color: 'var(--text3)', animation: 'pulse-glow 1s infinite' }}>
            Завантаження…
          </span>
        )}

        {!loading && topCompact.length === 0 && (
          <span style={{ fontSize: 12, color: 'var(--text3)' }}>
            {gameMode ? 'Поки що ніхто не проходив — будь першим!' : 'Ще немає даних — пройди рівні!'}
          </span>
        )}

        {!loading && topCompact.map((entry, i) => {
          const isMe = isCurrentPlayerEntry(entry, currentPlayer);
          const rowKey = gameMode
            ? `${profileKey(entry)}-${levelId}`
            : `g-${profileKey(entry)}`;
          return (
            <div key={rowKey} style={{
              display: 'flex', alignItems: 'center', gap: 5,
              padding: '3px 10px', borderRadius: 20,
              background: isMe ? 'rgba(79,158,255,0.12)' : 'var(--bg2)',
              border: `1px solid ${isMe ? 'rgba(79,158,255,0.3)' : 'var(--border)'}`,
              fontSize: 12,
            }}>
              <span>{MEDALS[i] || `${i + 1}.`}</span>
              <span style={{ fontWeight: isMe ? 700 : 400, color: isMe ? 'var(--accent)' : 'var(--text)' }}>
                {entry.playerName}
              </span>
              <span style={{ color: 'var(--yellow)', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>
                {entry.score}
              </span>
            </div>
          );
        })}

        <button
          type="button"
          onClick={openModal}
          style={{
            marginLeft: 'auto', padding: '4px 14px', borderRadius: 20,
            background: 'rgba(79,158,255,0.12)', border: '1px solid rgba(79,158,255,0.35)',
            color: 'var(--accent)', fontSize: 12, fontWeight: 600, cursor: 'pointer', flexShrink: 0,
          }}
        >Таблиця лідерів →</button>
      </div>

      {showModal && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 9600,
          background: 'rgba(10,14,26,0.88)',
          backdropFilter: 'blur(8px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: 20,
        }}>
          <div style={{
            background: 'var(--bg3)',
            border: '1px solid var(--border)',
            borderRadius: 20,
            width: '100%', maxWidth: 560,
            maxHeight: '80vh',
            display: 'flex', flexDirection: 'column',
            boxShadow: '0 20px 60px rgba(0,0,0,0.6)',
            animation: 'bounce-in 0.3s ease',
            overflow: 'hidden',
          }}>
            <div style={{
              padding: '18px 22px 14px',
              borderBottom: '1px solid var(--border)',
              flexShrink: 0,
              background: 'linear-gradient(180deg, rgba(79,158,255,0.07) 0%, transparent 100%)',
            }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                <span style={{ fontSize: 26 }}>🏆</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700 }}>
                    Таблиця лідерів
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 4 }}>
                    {modalShowsGlobal
                      ? `Загальний залік · ${globalAll.length} гравців`
                      : `Рівень ${levelId} · ${levelAll.length} гравців`}
                  </div>
                  {gameMode && (
                    <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                      <button
                        type="button"
                        onClick={() => setModalTab('level')}
                        style={{
                          padding: '6px 14px', borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: 'pointer',
                          border: modalTab === 'level'
                            ? '1px solid rgba(79,158,255,0.55)'
                            : '1px solid var(--border)',
                          background: modalTab === 'level' ? 'rgba(79,158,255,0.18)' : 'var(--surface)',
                          color: modalTab === 'level' ? 'var(--accent)' : 'var(--text2)',
                        }}
                      >Цей рівень</button>
                      <button
                        type="button"
                        onClick={() => setModalTab('global')}
                        style={{
                          padding: '6px 14px', borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: 'pointer',
                          border: modalTab === 'global'
                            ? '1px solid rgba(79,158,255,0.55)'
                            : '1px solid var(--border)',
                          background: modalTab === 'global' ? 'rgba(79,158,255,0.18)' : 'var(--surface)',
                          color: modalTab === 'global' ? 'var(--accent)' : 'var(--text2)',
                        }}
                      >Загальний топ</button>
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  style={{
                    background: 'none',
                    color: 'var(--text3)', fontSize: 22, cursor: 'pointer',
                    padding: '2px 8px', borderRadius: 6,
                  }}
                >×</button>
              </div>
            </div>

            {modalShowsGlobal ? (
              <>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '40px 1fr 72px 52px 56px 56px',
                  padding: '8px 20px',
                  fontSize: 11, color: 'var(--text3)',
                  fontWeight: 600, letterSpacing: 0.5, textTransform: 'uppercase',
                  borderBottom: '1px solid var(--border)',
                  flexShrink: 0,
                }}>
                  <span>#</span><span>Гравець</span>
                  <span style={{ textAlign: 'right' }}>Очки</span>
                  <span style={{ textAlign: 'right' }}>Рівні</span>
                  <span style={{ textAlign: 'right' }}>Блоки</span>
                  <span style={{ textAlign: 'right' }}>Кроки</span>
                </div>
                {showPinnedBar && pinEntry && meIndex >= 0 && (
                  <>
                    <div style={{
                      flexShrink: 0,
                      padding: '8px 12px',
                      borderBottom: '2px solid rgba(79,158,255,0.45)',
                      background: 'rgba(79,158,255,0.1)',
                      fontSize: 11, color: 'var(--accent)',
                      fontWeight: 600,
                    }}>
                      Твоє місце в рейтингу (рядок нижче не в області прокрутки):
                    </div>
                    <div style={{ flexShrink: 0, borderBottom: '1px solid var(--border)' }}>
                      <GlobalRowPinned entry={pinEntry} rank={meIndex} />
                    </div>
                  </>
                )}
                <div key="scroll-global" ref={scrollRef} style={{ overflowY: 'auto', flex: 1 }}>
                  {loading && (
                    <div style={{ padding: '32px', textAlign: 'center', color: 'var(--text3)', fontSize: 14 }}>
                      Завантаження…
                    </div>
                  )}
                  {!loading && globalAll.length === 0 && (
                    <div style={{ padding: '32px', textAlign: 'center', color: 'var(--text3)', fontSize: 14 }}>
                      Ще немає результатів.
                    </div>
                  )}
                  {!loading && globalAll.map((entry, i) => (
                    <GlobalRow
                      key={`global-${profileKey(entry)}`}
                      entry={entry}
                      i={i}
                      currentPlayer={currentPlayer}
                      
                      setMeRowEl={setMeRowEl}
                    />
                  ))}
                </div>
              </>
            ) : (
              <>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '40px 1fr 80px 60px 60px',
                  padding: '8px 20px',
                  fontSize: 11, color: 'var(--text3)',
                  fontWeight: 600, letterSpacing: 0.5, textTransform: 'uppercase',
                  borderBottom: '1px solid var(--border)',
                  flexShrink: 0,
                }}>
                  <span>#</span><span>Гравець</span>
                  <span style={{ textAlign: 'right' }}>Очки</span>
                  <span style={{ textAlign: 'right' }}>Блоки</span>
                  <span style={{ textAlign: 'right' }}>Кроки</span>
                </div>
                {showPinnedBar && pinEntry && meIndex >= 0 && (
                  <>
                    <div style={{
                      flexShrink: 0,
                      padding: '8px 12px',
                      borderBottom: '2px solid rgba(79,158,255,0.45)',
                      background: 'rgba(79,158,255,0.1)',
                      fontSize: 11, color: 'var(--accent)',
                      fontWeight: 600,
                    }}>
                      Твоє місце в рейтингу (рядок нижче не в області прокрутки):
                    </div>
                    <div style={{ flexShrink: 0, borderBottom: '1px solid var(--border)' }}>
                      <LevelRowPinned entry={pinEntry} rank={meIndex} />
                    </div>
                  </>
                )}
                <div key="scroll-level" ref={scrollRef} style={{ overflowY: 'auto', flex: 1 }}>
                  {loading && (
                    <div style={{ padding: '32px', textAlign: 'center', color: 'var(--text3)', fontSize: 14 }}>
                      Завантаження…
                    </div>
                  )}
                  {!loading && levelAll.length === 0 && (
                    <div style={{ padding: '32px', textAlign: 'center', color: 'var(--text3)', fontSize: 14 }}>
                      Поки що ніхто не грав на цьому рівні.
                    </div>
                  )}
                  {!loading && levelAll.map((entry, i) => (
                    <LevelRow
                      key={`${profileKey(entry)}-${levelId}`}
                      entry={entry}
                      i={i}
                      currentPlayer={currentPlayer}
                      
                      setMeRowEl={setMeRowEl}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}

function LevelRow({ entry, i, currentPlayer, setMeRowEl }) {
  const isMe = isCurrentPlayerEntry(entry, currentPlayer);
  return (
    <div
      ref={(el) => { if (isMe) setMeRowEl(el); }}
      style={{
        display: 'grid',
        gridTemplateColumns: '40px 1fr 80px 60px 60px',
        padding: '12px 20px',
        borderBottom: '1px solid rgba(42,53,96,0.4)',
        background: isMe ? 'rgba(79,158,255,0.06)' : 'transparent',
        alignItems: 'center',
      }}
    >
      <span style={{ fontSize: 16 }}>
        {i < 3 ? MEDALS[i] : (
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text3)' }}>{i + 1}</span>
        )}
      </span>
      <div>
        <div style={{ fontWeight: isMe ? 700 : 400, color: isMe ? 'var(--accent)' : 'var(--text)', fontSize: 14 }}>
          {entry.playerName} {isMe && <span style={{ fontSize: 11, color: 'var(--text3)' }}>(ти)</span>}
        </div>
        <div style={{ fontSize: 11, color: 'var(--text3)' }}>{entry.date}</div>
      </div>
      <div style={{
        textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: 700,
        color: i === 0 ? 'var(--yellow)' : i === 1 ? 'var(--text2)' : i === 2 ? '#cd7f32' : 'var(--text)',
        fontSize: 15,
      }}>{entry.score}</div>
      <div style={{ textAlign: 'right', fontSize: 12, color: 'var(--text3)', fontFamily: 'var(--font-mono)' }}>{entry.blocks}</div>
      <div style={{ textAlign: 'right', fontSize: 12, color: 'var(--text3)', fontFamily: 'var(--font-mono)' }}>{entry.steps}</div>
    </div>
  );
}

function LevelRowPinned({ entry, rank, levelId }) {
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: '40px 1fr 80px 60px 60px',
      padding: '12px 20px',
      borderBottom: '1px solid rgba(42,53,96,0.4)',
      background: 'rgba(79,158,255,0.06)',
      alignItems: 'center',
    }}>
      <span style={{ fontSize: 16 }}>
        {rank < 3 ? MEDALS[rank] : (
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text3)' }}>{rank + 1}</span>
        )}
      </span>
      <div>
        <div style={{ fontWeight: 700, color: 'var(--accent)', fontSize: 14 }}>
          {entry.playerName} <span style={{ fontSize: 11, color: 'var(--text3)' }}>(ти)</span>
        </div>
        <div style={{ fontSize: 11, color: 'var(--text3)' }}>{entry.date}</div>
      </div>
      <div style={{
        textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: 700,
        color: rank === 0 ? 'var(--yellow)' : rank === 1 ? 'var(--text2)' : rank === 2 ? '#cd7f32' : 'var(--text)',
        fontSize: 15,
      }}>{entry.score}</div>
      <div style={{ textAlign: 'right', fontSize: 12, color: 'var(--text3)', fontFamily: 'var(--font-mono)' }}>{entry.blocks}</div>
      <div style={{ textAlign: 'right', fontSize: 12, color: 'var(--text3)', fontFamily: 'var(--font-mono)' }}>{entry.steps}</div>
    </div>
  );
}

function GlobalRow({ entry, i, currentPlayer, setMeRowEl }) {
  const isMe = isCurrentPlayerEntry(entry, currentPlayer);
  return (
    <div
      ref={(el) => { if (isMe) setMeRowEl(el); }}
      style={{
        display: 'grid',
        gridTemplateColumns: '40px 1fr 72px 52px 56px 56px',
        padding: '12px 20px',
        borderBottom: '1px solid rgba(42,53,96,0.4)',
        background: isMe ? 'rgba(79,158,255,0.06)' : 'transparent',
        alignItems: 'center',
      }}
    >
      <span style={{ fontSize: 16 }}>
        {i < 3 ? MEDALS[i] : (
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text3)' }}>{i + 1}</span>
        )}
      </span>
      <div>
        <div style={{ fontWeight: isMe ? 700 : 400, color: isMe ? 'var(--accent)' : 'var(--text)', fontSize: 14 }}>
          {entry.playerName} {isMe && <span style={{ fontSize: 11, color: 'var(--text3)' }}>(ти)</span>}
        </div>
        <div style={{ fontSize: 11, color: 'var(--text3)' }}>{entry.date}</div>
      </div>
      <div style={{
        textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: 700,
        color: i === 0 ? 'var(--yellow)' : i === 1 ? 'var(--text2)' : i === 2 ? '#cd7f32' : 'var(--text)',
        fontSize: 15,
      }}>{entry.score}</div>
      <div style={{ textAlign: 'right', fontSize: 12, color: 'var(--text3)', fontFamily: 'var(--font-mono)' }}>{entry.levelsPlayed}</div>
      <div style={{ textAlign: 'right', fontSize: 12, color: 'var(--text3)', fontFamily: 'var(--font-mono)' }}>{entry.blocks}</div>
      <div style={{ textAlign: 'right', fontSize: 12, color: 'var(--text3)', fontFamily: 'var(--font-mono)' }}>{entry.steps}</div>
    </div>
  );
}

function GlobalRowPinned({ entry, rank }) {
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: '40px 1fr 72px 52px 56px 56px',
      padding: '12px 20px',
      borderBottom: '1px solid rgba(42,53,96,0.4)',
      background: 'rgba(79,158,255,0.06)',
      alignItems: 'center',
    }}>
      <span style={{ fontSize: 16 }}>
        {rank < 3 ? MEDALS[rank] : (
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text3)' }}>{rank + 1}</span>
        )}
      </span>
      <div>
        <div style={{ fontWeight: 700, color: 'var(--accent)', fontSize: 14 }}>
          {entry.playerName} <span style={{ fontSize: 11, color: 'var(--text3)' }}>(ти)</span>
        </div>
        <div style={{ fontSize: 11, color: 'var(--text3)' }}>{entry.date}</div>
      </div>
      <div style={{
        textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: 700,
        color: rank === 0 ? 'var(--yellow)' : rank === 1 ? 'var(--text2)' : rank === 2 ? '#cd7f32' : 'var(--text)',
        fontSize: 15,
      }}>{entry.score}</div>
      <div style={{ textAlign: 'right', fontSize: 12, color: 'var(--text3)', fontFamily: 'var(--font-mono)' }}>{entry.levelsPlayed}</div>
      <div style={{ textAlign: 'right', fontSize: 12, color: 'var(--text3)', fontFamily: 'var(--font-mono)' }}>{entry.blocks}</div>
      <div style={{ textAlign: 'right', fontSize: 12, color: 'var(--text3)', fontFamily: 'var(--font-mono)' }}>{entry.steps}</div>
    </div>
  );
}
