import React, { useState, useEffect } from 'react';
import HomePage from './pages/HomePage';
import GamePage from './pages/GamePage';
import PlayerModal from './components/PlayerModal';
import { levels } from './data/levels';
import { getPlayer, logoutPlayer } from './data/storage';

const NAV_SESSION_KEY = 'block2code_nav_v1';

function readStoredNav() {
  try {
    const raw = sessionStorage.getItem(NAV_SESSION_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (data.page === 'home') return { page: 'home', levelIndex: 0 };
    if (data.page !== 'game') return null;
    const idx = Number(data.levelIndex);
    if (!Number.isFinite(idx) || idx < 0 || idx >= levels.length) return null;
    if (!getPlayer()) return null;
    return { page: 'game', levelIndex: idx };
  } catch {
    return null;
  }
}

const initialNav = readStoredNav();

export default function App() {
  const [page, setPage]             = useState(() => initialNav?.page ?? 'home');
  const [levelIndex, setLevelIndex] = useState(() =>
    initialNav?.page === 'game' ? initialNav.levelIndex : 0,
  );
  const [player, setPlayer]         = useState(() => getPlayer());
  const [showPlayerModal, setShowPlayerModal] = useState(false);

  useEffect(() => {
    const saved = getPlayer();
    if (saved) setPlayer(saved);
  }, []);

  useEffect(() => {
    try {
      sessionStorage.setItem(NAV_SESSION_KEY, JSON.stringify({ page, levelIndex }));
    } catch {  }
  }, [page, levelIndex]);

  const startLevel = (idx) => {
    setLevelIndex(idx);
    setPage('game');
  };

  const handleStart = () => {
    if (!player) setShowPlayerModal(true);
    else startLevel(0);
  };

  const handleSavePlayer = (player) => {
    setPlayer(player);
    setShowPlayerModal(false);
    startLevel(0);
  };

  const goHome = () => setPage('home');

  const handleLogout = () => {
    logoutPlayer();
    setPlayer(null);
    goHome();
  };

  const goNextLevel = () => {
    const next = levelIndex + 1;
    if (next < levels.length) startLevel(next);
    else goHome();
  };

  const goPrevLevel = () => {
    const prev = levelIndex - 1;
    if (prev >= 0) startLevel(prev);
  };

  if (page === 'game') {
    return (
      <GamePage
        key={levelIndex}
        level={levels[levelIndex]}
        levelIndex={levelIndex}
        totalLevels={levels.length}
        player={player}
        onBack={goHome}
        onNextLevel={goNextLevel}
        onPrevLevel={levelIndex > 0 ? goPrevLevel : null}
      />
    );
  }

  return (
    <>
      <HomePage onStart={handleStart} onLogout={handleLogout} player={player} />
      {showPlayerModal && <PlayerModal onSave={handleSavePlayer} />}
    </>
  );
}
