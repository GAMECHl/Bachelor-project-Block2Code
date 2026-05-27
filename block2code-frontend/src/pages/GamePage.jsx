import React, { useRef, useState, useCallback, useEffect } from 'react';
import BlocklyEditor from '../components/BlocklyEditor';
import GameGrid from '../components/GameGrid';
import SuccessModal from '../components/SuccessModal';
import AIChat from '../components/AIChat';
import Leaderboard from '../components/Leaderboard';
import { runCode } from '../data/simulation';
import { saveScore, calcScore, fetchScores, buildGlobalLeaderboard, LB_BROADCAST_CHANNEL } from '../data/storage';

const STEP_DELAY = 200;
const STEP_DELAY_PUSH = 560;
const GLOBAL_RANK_POLL_MS = 12_000;

function isCurrentPlayerEntry(entry, player) {
  if (!player) return false;
  return entry.playerName === player.name;
}

function rankBadgeStyle(rank) {
  const base = {
    width: 22,
    height: 22,
    borderRadius: 999,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: 'var(--font-mono)',
    fontSize: 12,
    fontWeight: 800,
    lineHeight: 1,
    flexShrink: 0,
    border: '1px solid rgba(79,158,255,0.35)',
    background: 'rgba(79,158,255,0.14)',
    color: 'var(--accent)',
  };
  if (rank === 1) {
    return {
      ...base,
      border: '1px solid rgba(255, 215, 0, 0.75)',
      background: 'rgba(255, 215, 0, 0.14)',
      color: '#ffd84a',
      boxShadow: '0 0 10px rgba(255, 215, 0, 0.65), 0 0 22px rgba(255, 215, 0, 0.35)',
    };
  }
  if (rank === 2) {
    return {
      ...base,
      border: '1px solid rgba(160, 220, 255, 0.75)',
      background: 'rgba(160, 220, 255, 0.14)',
      color: '#aee6ff',
      boxShadow: '0 0 10px rgba(160, 220, 255, 0.65), 0 0 22px rgba(160, 220, 255, 0.35)',
    };
  }
  if (rank === 3) {
    return {
      ...base,
      border: '1px solid rgba(255, 145, 96, 0.75)',
      background: 'rgba(255, 145, 96, 0.14)',
      color: '#ffb089',
      boxShadow: '0 0 10px rgba(255, 145, 96, 0.65), 0 0 22px rgba(255, 145, 96, 0.35)',
    };
  }
  return base;
}

function buildRobotState(level) {
  const crates =
    level.crates && level.crates.length > 0
      ? level.crates.map(c => ({ ...c }))
      : level.crate
        ? [{ ...level.crate }]
        : [];
  return {
    ...level.robot,
    laserState: (level.lasers || []).map(l => ({ ...l, active: false })),
    cat: level.cat ? { ...level.cat } : null,
    crates,
    crate: crates.length === 1 ? crates[0] : null,
    gateOpen: false,
    lastSayText: null,
    isWaitingStep: false,
    transitionSlowPush: false,
  };
}

export default function GamePage({ level, levelIndex, totalLevels, player, onBack, onNextLevel, onPrevLevel }) {
  const editorRef = useRef(null);
  const blockCountInterval = useRef(null);
  const cancelRef = useRef(false);
  const timerRef = useRef(null);
  const startTimeRef = useRef(null);

  useEffect(() => {
    blockCountInterval.current = setInterval(() => {
      if (editorRef.current) setBlockCount(editorRef.current.getBlockCount());
    }, 300);
    return () => {
      clearInterval(blockCountInterval.current);
      clearInterval(timerRef.current);
    };
  }, []);

  const [robotState, setRobotState]   = useState(() => buildRobotState(level));
  const [running, setRunning]         = useState(false);
  const [finished, setFinished]       = useState(false);
  const [failed, setFailed]           = useState(false);
  const [failReason, setFailReason]   = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [stepCount, setStepCount]     = useState(0);
  const [log, setLog]                 = useState([]);
  const [blockCount, setBlockCount]   = useState(0);
  const [elapsed, setElapsed]         = useState(0);
  const [lastScore, setLastScore]     = useState(null);
  const [lbRefresh, setLbRefresh]     = useState(0);
  const [globalRank, setGlobalRank]   = useState(null);

  const sleep = (ms) => new Promise(res => setTimeout(res, ms));

  useEffect(() => {
    if (!player) {
      setGlobalRank(null);
      return undefined;
    }

    let disposed = false;
    async function recalcRank(force = false) {
      try {
        const all = await fetchScores(force);
        const global = buildGlobalLeaderboard(all);
        const idx = global.findIndex(e => isCurrentPlayerEntry(e, player));
        if (!disposed) setGlobalRank(idx >= 0 ? idx + 1 : null);
      } catch {
        if (!disposed) setGlobalRank(null);
      }
    }

    recalcRank(false);
    recalcRank(true);

    function onStorage(e) {
      if (e.key === 'block2code_lb_ping') recalcRank(true);
    }
    window.addEventListener('storage', onStorage);

    let bc;
    try {
      bc = new BroadcastChannel(LB_BROADCAST_CHANNEL);
      bc.onmessage = () => recalcRank(true);
    } catch {  }

    function onVisibility() {
      if (document.visibilityState === 'visible') recalcRank(true);
    }
    document.addEventListener('visibilitychange', onVisibility);

    const intervalId = window.setInterval(() => recalcRank(false), GLOBAL_RANK_POLL_MS);
    return () => {
      disposed = true;
      window.removeEventListener('storage', onStorage);
      document.removeEventListener('visibilitychange', onVisibility);
      if (bc) bc.close();
      window.clearInterval(intervalId);
    };
  }, [player, lbRefresh]);

  const onStep = useCallback(async (step) => {
    if (cancelRef.current) throw new Error('CANCELLED');
    const stepCrates =
      step.crates && step.crates.length > 0
        ? step.crates
        : step.crate
          ? [step.crate]
          : [];
    const slowPush = step.type === 'move' && !!step.pushedCrate;
    setRobotState({
      ...step.robot,
      laserState: step.laserState,
      cat: step.cat ?? null,
      crates: stepCrates,
      crate: stepCrates.length === 1 ? stepCrates[0] : null,
      gateOpen: step.gateOpen ?? false,
      lastSayText: step.type === 'say' ? (step.sayText ?? '') : null,
      isWaitingStep: step.type === 'wait',
      transitionSlowPush: slowPush,
    });
    setStepCount(c => c + 1);
    setLog(prev => [...prev, step]);
    const delay =
      step.waitDuration ??
      (slowPush ? STEP_DELAY_PUSH : STEP_DELAY);
    await sleep(delay);
    if (cancelRef.current) throw new Error('CANCELLED');
    if (step.type === 'wait') {
      setRobotState(prev => (prev ? { ...prev, isWaitingStep: false } : prev));
    }
    if (step.type === 'say') {
      setRobotState(prev => (prev ? { ...prev, lastSayText: null } : prev));
    }
  }, []);

  const handleRun = async () => {
    if (running) return;
    const code = editorRef.current?.getCode() || '';
    if (!code.trim()) {
      setFailReason('Немає блоків! Перетягни хоча б один блок у робочу область.');
      setFailed(true);
      return;
    }
    const usedBlocks = editorRef.current?.getBlockCount() || 0;
    if (level.maxBlocks && usedBlocks > level.maxBlocks) {
      setFailReason(`Забагато блоків! Використай не більше ${level.maxBlocks}. Зараз: ${usedBlocks}.`);
      setFailed(true);
      return;
    }

    cancelRef.current = false;
    setRobotState(buildRobotState(level));
    setRunning(true);
    setFailed(false);
    setFailReason('');
    setFinished(false);
    setStepCount(0);
    setLog([]);
    setElapsed(0);
    startTimeRef.current = Date.now();
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startTimeRef.current) / 1000));
    }, 1000);

    const result = await runCode(code, level, onStep, () => cancelRef.current);
    clearInterval(timerRef.current);
    const timeTaken = Math.floor((Date.now() - startTimeRef.current) / 1000);
    setRunning(false);

    if (result.error === 'CANCELLED') {
      setRobotState(buildRobotState(level));
      return;
    }
    if (result.error === 'LASER_HIT') {
      setTimeout(() => setRobotState(buildRobotState(level)), 800);
      setFailed(true);
      setFailReason('Лазер! Спробуй «Зачекати хід» або зміни порядок кроків.');
      return;
    }
    if (result.error === 'TOO_MANY_STEPS') {
      setTimeout(() => setRobotState(buildRobotState(level)), 800);
      setFailed(true);
      setFailReason('Забагато кроків! Можливо, робот ходить по колу.');
      return;
    }
    if (result.error === 'UNKNOWN_CHECKPOINT') {
      setTimeout(() => setRobotState(buildRobotState(level)), 800);
      setFailed(true);
      setFailReason(
        'Невідома контрольна точка: ім’я в «Відправитись на точку» має збігатися з ім’ям блоку «Контрольна точка» (наприклад обидва «1»).',
      );
      return;
    }

    const won = level.validate(result.finalRobot, level.goal, result);
    if (won) {
      const finalBlocks = editorRef.current?.getBlockCount() || 0;
      const finalSteps  = result.steps.length;
      const score = calcScore({ blocks: finalBlocks, steps: finalSteps, time: timeTaken, difficulty: level.difficulty });
      setLastScore({ score, blocks: finalBlocks, steps: finalSteps, time: timeTaken });
      if (player) {
        saveScore({
          playerName: player.name,
          levelId: String(level.id),
          score,
          blocks: finalBlocks,
          steps: finalSteps,
          time: timeTaken,
        });
        setLbRefresh(r => r + 1);
      }
      setFinished(true);
      setShowSuccess(true);
    } else {
      setTimeout(() => setRobotState(buildRobotState(level)), 800);
      setFailed(true);
      setFailReason('Робот не дістався до зірки. Спробуй інший шлях!');
    }
  };

  const handleStop = () => { cancelRef.current = true; clearInterval(timerRef.current); };

  const handleReset = () => {
    clearInterval(timerRef.current);
    setRobotState(buildRobotState(level));
    setRunning(false);
    setFinished(false);
    setFailed(false);
    setFailReason('');
    setStepCount(0);
    setLog([]);
    setElapsed(0);
    editorRef.current?.reset();
  };

  const fmtTime = (s) => `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
  const levelContext = [level.title, level.description].filter(Boolean).join('. ');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden', background: 'var(--bg)' }}>

      <div style={{
        display: 'flex', alignItems: 'center', gap: 16,
        padding: '10px 20px',
        borderBottom: '1px solid var(--border)',
        background: 'var(--bg2)', flexShrink: 0,
      }}>
        <button onClick={onBack} style={{
          padding: '6px 12px', borderRadius: 8,
          background: 'var(--surface)', border: '1px solid var(--border)',
          color: 'var(--text2)', fontSize: 13, fontFamily: 'var(--font-body)', cursor: 'pointer',
        }}>← Назад</button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
          <button
            onClick={onPrevLevel}
            disabled={!onPrevLevel || running}
            style={{
              width: 28, height: 28, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'var(--surface)', border: '1px solid var(--border)',
              color: 'var(--text2)', fontSize: 14, cursor: onPrevLevel && !running ? 'pointer' : 'not-allowed',
              opacity: onPrevLevel && !running ? 1 : 0.35,
            }}
          >‹</button>
          <div style={{
            padding: '3px 10px', borderRadius: 6,
            background: 'var(--bg)', border: '1px solid var(--border)',
            fontSize: 12, color: 'var(--text3)', fontFamily: 'var(--font-mono)',
            whiteSpace: 'nowrap',
          }}>
            {levelIndex + 1} / {totalLevels}
          </div>
          <button
            onClick={onNextLevel}
            disabled={running}
            style={{
              width: 28, height: 28, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'var(--surface)', border: '1px solid var(--border)',
              color: 'var(--text2)', fontSize: 14, cursor: !running ? 'pointer' : 'not-allowed',
              opacity: !running ? 1 : 0.35,
            }}
          >›</button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1 }}>
          <span style={{ fontSize: 22 }}>{level.emoji}</span>
          <div>
            <div style={{ fontWeight: 700, fontFamily: 'var(--font-display)', fontSize: 16 }}>
              Рівень {level.id}: {level.title}
            </div>
            <div style={{ fontSize: 14, color: 'var(--text2)', marginTop: 2 }}>{level.description}</div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {(running || elapsed > 0) && (
            <div style={{
              padding: '4px 10px', borderRadius: 6,
              background: 'var(--surface)', border: '1px solid var(--border)',
              fontSize: 12, color: running ? 'var(--accent)' : 'var(--text3)',
              fontFamily: 'var(--font-mono)', minWidth: 48, textAlign: 'center',
            }}>⏱ {fmtTime(elapsed)}</div>
          )}
          {stepCount > 0 && (
            <div style={{
              padding: '4px 10px', borderRadius: 6,
              background: 'var(--surface)', border: '1px solid var(--border)',
              fontSize: 12, color: 'var(--text3)', fontFamily: 'var(--font-mono)',
            }}>{stepCount} кроків</div>
          )}
          {player && (
            <div style={{
              padding: '4px 12px', borderRadius: 20,
              background: 'rgba(79,158,255,0.1)',
              border: '1px solid rgba(79,158,255,0.25)',
              color: 'var(--accent)', fontSize: 12, fontWeight: 600,
              display: 'inline-flex', alignItems: 'center', gap: 8,
            }}>
              {globalRank != null && (
                <span style={rankBadgeStyle(globalRank)}>{globalRank}</span>
              )}
              <span style={{ opacity: 0.95 }}>👤 {player.name}</span>
            </div>
          )}
          <span style={level.difficulty === 'Складний' ? {
            padding: '4px 12px', borderRadius: 6,
            background: 'rgba(248,113,113,0.1)',
            border: '1px solid rgba(248,113,113,0.4)',
            color: '#f87171', fontSize: 12, fontWeight: 500,
          } : level.difficulty === 'Середній' ? {
            padding: '4px 12px', borderRadius: 6,
            background: 'rgba(79,158,255,0.1)',
            border: '1px solid rgba(79,158,255,0.35)',
            color: 'var(--accent)', fontSize: 12, fontWeight: 500,
          } : {
            padding: '4px 12px', borderRadius: 6,
            background: 'rgba(34,211,160,0.1)',
            border: '1px solid rgba(34,211,160,0.3)',
            color: 'var(--green)', fontSize: 12, fontWeight: 500,
          }}>{level.difficulty}</span>
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', overflow: 'hidden', minHeight: 0 }}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, borderRight: '1px solid var(--border)' }}>
          <div style={{
            display: 'flex', gap: 10, padding: '10px 14px',
            borderBottom: '1px solid var(--border)',
            background: 'var(--bg2)', flexShrink: 0,
          }}>
            <div style={{ flex: 1, fontSize: 13, color: 'var(--text3)', display: 'flex', alignItems: 'center', gap: 6 }}>
              Перетягни блоки з панелі ліворуч
            </div>
            {level.maxBlocks && (
              <div style={{
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '5px 12px', borderRadius: 8,
                background: blockCount > level.maxBlocks ? 'rgba(248,113,113,0.1)' : 'var(--surface)',
                border: `1px solid ${blockCount > level.maxBlocks ? 'rgba(248,113,113,0.5)' : 'var(--border)'}`,
                transition: 'all 0.2s ease',
              }}>
                <span style={{
                  fontFamily: 'var(--font-mono)', fontSize: 13,
                  color: blockCount > level.maxBlocks ? 'var(--red)' : blockCount === level.maxBlocks ? 'var(--yellow)' : 'var(--text2)',
                  fontWeight: 600,
                }}>{blockCount} / {level.maxBlocks}</span>
                <span style={{ fontSize: 11, color: 'var(--text3)' }}>блоків</span>
              </div>
            )}
            <button onClick={handleReset} disabled={running} style={{
              padding: '7px 16px', borderRadius: 8,
              background: 'var(--surface)', border: '1px solid var(--border)',
              color: 'var(--text2)', fontSize: 13, fontWeight: 500,
              fontFamily: 'var(--font-body)',
              opacity: running ? 0.5 : 1, cursor: running ? 'not-allowed' : 'pointer',
            }}>Скинути</button>
            {running ? (
              <button onClick={handleStop} style={{
                padding: '7px 22px', borderRadius: 8,
                background: 'linear-gradient(135deg, #f87171, #fb923c)',
                color: '#fff', fontSize: 14, fontWeight: 700,
                fontFamily: 'var(--font-body)',
                boxShadow: '0 4px 16px rgba(248,113,113,0.35)', cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: 6,
              }}>
                <span style={{ display: 'inline-block', animation: 'spin 1s linear infinite' }}>⚙️</span>
                Зупинити
              </button>
            ) : (
              <button onClick={handleRun} style={{
                padding: '7px 22px', borderRadius: 8,
                background: 'linear-gradient(135deg, #22d3a0, #4f9eff)',
                color: '#fff', fontSize: 14, fontWeight: 700,
                fontFamily: 'var(--font-body)',
                boxShadow: '0 4px 16px rgba(34,211,160,0.3)', cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: 6,
              }}>▶ Запустити</button>
            )}
          </div>
          <BlocklyEditor ref={editorRef} disabled={running || showSuccess} workspaceLevelId={level.id} />
        </div>

        <div style={{
          width: 'min(50%, 560px)',
          display: 'flex', flexDirection: 'column',
          background: 'var(--bg2)', flexShrink: 0,
          overflow: 'hidden',
        }}>
          <div style={{ padding: '10px 14px', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
            <Leaderboard
              levelId={String(level.id)}
              currentPlayer={player?.name}
              
              refreshKey={lbRefresh}
            />
          </div>
          <div style={{
            flex: 1, display: 'flex',
            alignItems: 'center', justifyContent: 'center',
            padding: '16px 14px',
            minHeight: 0, overflow: 'hidden',
          }}>
            <GameGrid
              level={level} robotState={robotState}
              running={running} finished={finished} failed={failed}
            />
          </div>
          <div style={{
            padding: '10px 20px',
            borderTop: '1px solid var(--border)',
            minHeight: 50, flexShrink: 0,
          }}>
            {!running && !finished && !failed && (
              <div style={{ color: 'var(--text3)', fontSize: 13 }}>
                Натисни <strong style={{ color: 'var(--text2)' }}>▶ Запустити</strong>, щоб виконати програму
              </div>
            )}
            {running && (
              <div style={{ color: 'var(--accent)', fontSize: 13, display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ animation: 'spin 1s linear infinite', display: 'inline-block' }}>⚙️</span>
                Робот виконує програму… Натисни «Зупинити» щоб скасувати
              </div>
            )}
            {failed && !running && (
              <div style={{
                padding: '8px 14px', borderRadius: 8,
                background: 'rgba(248,113,113,0.1)',
                border: '1px solid rgba(248,113,113,0.3)',
                color: '#fca5a5', fontSize: 13,
              }}>❌ {failReason}</div>
            )}
            {finished && !showSuccess && (
              <div style={{
                padding: '8px 14px', borderRadius: 8,
                background: 'rgba(34,211,160,0.1)',
                border: '1px solid rgba(34,211,160,0.3)',
                color: 'var(--green)', fontSize: 13,
              }}>✅ Чудово! Робот дістався до зірки!</div>
            )}
          </div>
        </div>
      </div>

      {showSuccess && (
        <SuccessModal
          level={level}
          score={lastScore}
          onContinue={() => { setShowSuccess(false); onNextLevel(); }}
          onRetry={() => { setShowSuccess(false); handleReset(); }}
          onBackToEditor={() => {
            setShowSuccess(false);
            setFinished(false);
            setElapsed(0);
            setRobotState(buildRobotState(level));
            setStepCount(0);
            setLog([]);
          }}
        />
      )}

      <AIChat levelContext={levelContext} />
    </div>
  );
}
