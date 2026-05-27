const API = import.meta.env.VITE_API_URL || 'http://localhost:3001';
const PLAYER_KEY   = 'block2code_player';
const TOKEN_KEY    = 'block2code_token';
const CACHE_KEY    = 'block2code_scores_cache';
const CACHE_TS_KEY = 'block2code_scores_ts';
const CACHE_TTL    = 30_000; // 30s

export const LB_BROADCAST_CHANNEL = 'block2code_leaderboard_refresh';

function getToken() {
  try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
}

function saveToken(token) {
  try { localStorage.setItem(TOKEN_KEY, token); } catch {}
}

function authHeaders() {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export function getPlayer() {
  try {
    const raw = localStorage.getItem(PLAYER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

function persistPlayer(player, token) {
  localStorage.setItem(PLAYER_KEY, JSON.stringify(player));
  if (token) saveToken(token);
  return player;
}

export function logoutPlayer() {
  localStorage.removeItem(PLAYER_KEY);
  localStorage.removeItem(TOKEN_KEY);
}

export async function registerPlayer(name, password) {
  try {
    const res = await fetch(`${API}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: name.trim(), password }),
    });
    const data = await res.json();
    if (!res.ok) return { ok: false, error: data.error || 'network' };
    return { ok: true, player: persistPlayer(data.player, data.token) };
  } catch {
    return { ok: false, error: 'network' };
  }
}

export async function loginPlayer(name, password) {
  try {
    const res = await fetch(`${API}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: name.trim(), password }),
    });
    const data = await res.json();
    if (!res.ok) return { ok: false, error: data.error || 'network' };
    return { ok: true, player: persistPlayer(data.player, data.token) };
  } catch {
    return { ok: false, error: 'network' };
  }
}

export function invalidateScoresCache() {
  try { localStorage.removeItem(CACHE_TS_KEY); } catch {}
}

export function notifyLeaderboardsRefresh() {
  try {
    localStorage.setItem('block2code_lb_ping', String(Date.now()));
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(LB_BROADCAST_CHANNEL);
      ch.postMessage({ type: 'scores' });
      ch.close();
    }
  } catch {}
}

export function profileKey(entry) {
  return `name:${String(entry.playerName || '').trim()}`;
}

export function sameScoreProfile(a, b) {
  return String(a.playerName).trim() === String(b.playerName).trim();
}

export function compactScores(scores) {
  if (!Array.isArray(scores) || scores.length === 0) return [];
  const best = new Map();
  for (const s of scores) {
    if (s == null || s.levelId == null) continue;
    const k = `${profileKey(s)}|${s.levelId}`;
    const prev = best.get(k);
    if (!prev || Number(s.score) > Number(prev.score)) best.set(k, s);
  }
  return Array.from(best.values());
}

export async function fetchScores(force = false) {
  if (!force) {
    const ts = Number(localStorage.getItem(CACHE_TS_KEY) || 0);
    if (Date.now() - ts < CACHE_TTL) {
      try {
        const raw = localStorage.getItem(CACHE_KEY);
        if (raw) return compactScores(JSON.parse(raw));
      } catch {}
    }
  }

  try {
    const res = await fetch(`${API}/api/scores`);
    if (!res.ok) throw new Error('fetch failed');
    const data = await res.json();
    const scores = compactScores(data);
    localStorage.setItem(CACHE_KEY, JSON.stringify(scores));
    localStorage.setItem(CACHE_TS_KEY, String(Date.now()));
    return scores;
  } catch {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      return raw ? compactScores(JSON.parse(raw)) : [];
    } catch { return []; }
  }
}

export async function saveScore({ playerName, levelId, score, blocks, steps, time }) {
  try {
    const res = await fetch(`${API}/api/scores`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders(),
      },
      body: JSON.stringify({ playerName, levelId: String(levelId), score, blocks, steps, time }),
    });
    if (!res.ok) throw new Error('save failed');
    const entry = await res.json();
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      const prev = raw ? JSON.parse(raw) : [];
      const levelIdStr = String(levelId);
      const filtered = prev.filter(s => !(s.levelId === levelIdStr && sameScoreProfile(s, entry)));
      filtered.push(entry);
      localStorage.setItem(CACHE_KEY, JSON.stringify(compactScores(filtered)));
      localStorage.setItem(CACHE_TS_KEY, String(Date.now()));
    } catch {}

    notifyLeaderboardsRefresh();
    return entry;
  } catch {
    return { playerName, levelId: String(levelId), score, blocks, steps, time };
  }
}

export function buildLeaderboard(scores, levelId, limit = null) {
  const filtered = scores.filter(s => s.levelId === String(levelId));
  const best = {};
  filtered.forEach(s => {
    const k = profileKey(s);
    if (!best[k] || Number(s.score) > Number(best[k].score)) best[k] = s;
  });
  const sorted = Object.values(best).sort((a, b) => b.score - a.score);
  return limit ? sorted.slice(0, limit) : sorted;
}

export function buildGlobalLeaderboard(scores, limit = null) {
  const compact = compactScores(scores);
  const byProfile = new Map();
  for (const s of compact) {
    const k = profileKey(s);
    if (!byProfile.has(k)) {
      byProfile.set(k, { playerName: s.playerName, entries: [] });
    }
    byProfile.get(k).entries.push(s);
  }
  const rows = [];
  for (const [, v] of byProfile) {
    let totalScore = 0, totalBlocks = 0, totalSteps = 0;
    for (const it of v.entries) {
      totalScore  += Number(it.score);
      totalBlocks += Number(it.blocks);
      totalSteps  += Number(it.steps);
    }
    const dates = v.entries.map(e => e.date).filter(Boolean).sort();
    rows.push({
      playerName:   v.playerName,
      score:        totalScore,
      blocks:       totalBlocks,
      steps:        totalSteps,
      levelsPlayed: v.entries.length,
      date: dates[dates.length - 1] || '—',
    });
  }
  rows.sort((a, b) => b.score - a.score);
  return limit ? rows.slice(0, limit) : rows;
}

const DIFFICULTY_MULTIPLIER = {
  'Початківець': 1,
  'Середній':    1.5,
  'Складний':    2,
};

export function calcScore({ blocks, steps, time, difficulty }) {
  const base         = 1000;
  const blockPenalty = blocks * 30;
  const stepPenalty  = steps * 5;
  const timeBonus    = Math.max(0, 300 - time * 5);
  const raw          = Math.max(50, base - blockPenalty - stepPenalty + timeBonus);
  const multiplier   = DIFFICULTY_MULTIPLIER[difficulty] ?? 1;
  return Math.round(raw * multiplier);
}
