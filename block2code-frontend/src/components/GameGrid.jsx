import React, { useRef, useState, useEffect } from 'react';

const MAX_CELL = 64;
const MIN_CELL = 36;
const DIR_DEG = { right: 0, down: 90, left: 180, up: 270 };

function shortestRotation(from, to) {
  let diff = to - from;
  while (diff > 180) diff -= 360;
  while (diff < -180) diff += 360;
  return from + diff;
}

function laserColors(laser, active) {
  const isGreen = laser.period === 3;
  if (isGreen) {
    return {
      bgActive:   'rgba(34,197,94,0.25)',
      bgInactive: 'rgba(34,197,94,0.06)',
      lineActive:   'rgba(74,222,128,0.9)',
      lineInactive: 'rgba(34,197,94,0.2)',
      filterActive: 'drop-shadow(0 0 6px rgba(74,222,128,0.8))',
    };
  }
  return {
    bgActive:   'rgba(168,85,247,0.25)',
    bgInactive: 'rgba(168,85,247,0.06)',
    lineActive:   'rgba(168,85,247,0.9)',
    lineInactive: 'rgba(168,85,247,0.2)',
    filterActive: 'drop-shadow(0 0 6px rgba(168,85,247,0.8))',
  };
}

export default function GameGrid({ level, robotState, running, finished, failed }) {
  const { gridW, gridH, walls, goal } = level;
  const lasers = level.lasers || [];
  const gateWalls = level.gateWalls || [];
  const buttons =
    level.buttons && level.buttons.length > 0
      ? level.buttons
      : level.button
        ? [level.button]
        : [];
  const passwordPad = level.passwordPad || null;
  const containerRef = useRef(null);
  const [cell, setCell] = useState(MAX_CELL);
  useEffect(() => {
    if (!containerRef.current) return;
    const calc = () => {
      const el = containerRef.current;
      if (!el) return;
      const availW = el.clientWidth  - 4;
      const availH = el.clientHeight - 4;
      const byW = Math.floor(availW / gridW);
      const byH = Math.floor(availH / gridH);
      const computed = Math.min(byW, byH, MAX_CELL);
      setCell(Math.max(computed, MIN_CELL));
    };
    calc();
    const ro = new ResizeObserver(calc);
    ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, [gridW, gridH]);

  const CELL = cell;
  const W = gridW * CELL;
  const H = gridH * CELL;
  const laserState = robotState.laserState || lasers.map(l => ({ ...l, active: false }));
  const cat = robotState.cat || null;
  const crates =
    robotState.crates && robotState.crates.length > 0
      ? robotState.crates
      : robotState.crate
        ? [robotState.crate]
        : [];
  const gateOpen = !!robotState.gateOpen;
  const pushMove = !!robotState.transitionSlowPush;
  const robotMoveCss = pushMove
    ? 'left 0.38s cubic-bezier(0.33, 0.72, 0.36, 1), top 0.38s cubic-bezier(0.33, 0.72, 0.36, 1)'
    : 'left 0.2s ease, top 0.2s ease';
  const crateMoveCss = pushMove
    ? 'left 0.52s cubic-bezier(0.22, 1, 0.36, 1), top 0.52s cubic-bezier(0.22, 1, 0.36, 1)'
    : 'left 0.2s ease, top 0.2s ease';

  const staticWallSet = new Set((walls || []).map(w => `${w.x},${w.y}`));
  const gateSet = new Set(gateWalls.map(w => `${w.x},${w.y}`));
  function isBeamBlocked(x, y) {
    if (staticWallSet.has(`${x},${y}`)) return true;
    if (gateSet.has(`${x},${y}`) && !gateOpen) return true;
    return false;
  }
  function beamCells(laser) {
    const cells = [];
    const stepX = laser.dir === 'h' ? 1 : 0;
    const stepY = laser.dir === 'v' ? 1 : 0;
    for (const sign of [1, -1]) {
      let cx = laser.x, cy = laser.y;
      while (cx >= 0 && cx < gridW && cy >= 0 && cy < gridH && !isBeamBlocked(cx, cy)) {
        if (sign === 1 || !(cx === laser.x && cy === laser.y)) cells.push({ x: cx, y: cy });
        cx += stepX * sign;
        cy += stepY * sign;
      }
    }
    return cells;
  }

  return (
    <div ref={containerRef} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, width: '100%', height: '100%' }}>
      <div style={{
        position: 'relative', width: W, height: H,
        borderRadius: 16, overflow: 'hidden',
        border: '2px solid var(--border)',
        boxShadow: finished ? 'var(--glow-green)' : failed ? '0 0 30px rgba(248,113,113,0.3)' : 'var(--shadow)',
        transition: 'box-shadow 0.4s ease',
      }}>
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
          <defs>
            <pattern id="grid-pat" width={CELL} height={CELL} patternUnits="userSpaceOnUse">
              <path d={`M ${CELL} 0 L 0 0 0 ${CELL}`} fill="none" stroke="rgba(42,53,96,0.6)" strokeWidth="1"/>
            </pattern>
          </defs>
          <rect width={W} height={H} fill="var(--bg2)" />
          <rect width={W} height={H} fill="url(#grid-pat)" />

          {laserState.map((laser, li) => {
            const cells = beamCells(laser);
            const colors = laserColors(laser, laser.active);
            return cells.map(({ x, y }) => (
              <rect key={`lbeam-${li}-${x}-${y}`}
                x={x * CELL} y={y * CELL} width={CELL} height={CELL}
                fill={laser.active ? colors.bgActive : colors.bgInactive}
                style={{ transition: 'fill 0.15s ease' }}
              />
            ));
          })}

          {laserState.map((laser, li) => {
            const cells = beamCells(laser);
            if (cells.length === 0) return null;
            const colors = laserColors(laser, laser.active);
            const isH = laser.dir === 'h';
            const xs = cells.map(c => c.x), ys = cells.map(c => c.y);
            const x1 = Math.min(...xs) * CELL + (isH ? 0 : CELL/2);
            const y1 = Math.min(...ys) * CELL + (isH ? CELL/2 : 0);
            const x2 = (Math.max(...xs) + 1) * CELL - (isH ? 0 : CELL/2);
            const y2 = (Math.max(...ys) + 1) * CELL - (isH ? CELL/2 : 0);
            return (
              <line key={`lline-${li}`}
                x1={x1} y1={y1} x2={x2} y2={y2}
                stroke={laser.active ? colors.lineActive : colors.lineInactive}
                strokeWidth={laser.active ? 3 : 1.5}
                strokeDasharray={laser.active ? '0' : '4 3'}
                style={{ transition: 'all 0.15s ease', filter: laser.active ? colors.filterActive : 'none' }}
              />
            );
          })}

          {walls.map(w => (
            <rect key={`wall-${w.x}-${w.y}`}
              x={w.x * CELL + 2} y={w.y * CELL + 2}
              width={CELL - 4} height={CELL - 4}
              rx={8}
              fill="rgba(248,113,113,0.15)"
              stroke="rgba(248,113,113,0.5)"
              strokeWidth="1.5"
            />
          ))}
          {!gateOpen && gateWalls.map(w => (
            <rect key={`gate-${w.x}-${w.y}`}
              x={w.x * CELL + 2} y={w.y * CELL + 2}
              width={CELL - 4} height={CELL - 4}
              rx={8}
              fill="rgba(34,211,160,0.38)"
              stroke="rgba(22,163,74,0.9)"
              strokeWidth="2"
            />
          ))}
          {gateOpen && gateWalls.map(w => (
            <rect key={`gate-open-${w.x}-${w.y}`}
              x={w.x * CELL + 6} y={w.y * CELL + 6}
              width={CELL - 12} height={CELL - 12}
              rx={6}
              fill="rgba(34,211,160,0.12)"
              stroke="rgba(52,211,153,0.55)"
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />
          ))}
          {passwordPad && (
            <g key="password-pad">
              <rect
                x={passwordPad.x * CELL + 8}
                y={passwordPad.y * CELL + 8}
                width={CELL - 16}
                height={CELL - 16}
                rx={10}
                fill="rgba(56,189,248,0.1)"
                stroke="rgba(56,189,248,0.7)"
                strokeWidth="2"
                strokeDasharray="6 4"
              />
              <text
                x={passwordPad.x * CELL + CELL / 2}
                y={passwordPad.y * CELL + CELL / 2 + 7}
                textAnchor="middle"
                fontSize="26"
                style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.35))' }}
              >🔊</text>
            </g>
          )}

          {buttons.map((button, bi) => {
            const pressed = crates.some(c => c.x === button.x && c.y === button.y);
            return (
              <g key={`button-${bi}-${button.x}-${button.y}`}>
                <circle
                  cx={button.x * CELL + CELL / 2}
                  cy={button.y * CELL + CELL / 2}
                  r={CELL * 0.22}
                  fill={pressed ? 'rgba(34,211,160,0.45)' : 'rgba(251,191,36,0.25)'}
                  stroke={pressed ? 'rgba(34,211,160,0.9)' : 'rgba(251,191,36,0.7)'}
                  strokeWidth="2"
                />
                <circle
                  cx={button.x * CELL + CELL / 2}
                  cy={button.y * CELL + CELL / 2}
                  r={5}
                  fill="rgba(251,191,36,0.9)"
                />
              </g>
            );
          })}
          {goal && <>
            <rect
              x={goal.x * CELL + 4} y={goal.y * CELL + 4}
              width={CELL - 8} height={CELL - 8} rx={10}
              fill={finished ? 'rgba(34,211,160,0.2)' : 'rgba(251,191,36,0.1)'}
              stroke={finished ? 'rgba(34,211,160,0.7)' : 'rgba(251,191,36,0.5)'}
              strokeWidth="2" strokeDasharray={finished ? '0' : '4 2'}
            >
              {!finished && <animate attributeName="stroke-dashoffset" values="0;12" dur="1s" repeatCount="indefinite"/>}
            </rect>
            <text x={goal.x * CELL + CELL/2} y={goal.y * CELL + CELL/2 + 8}
              textAnchor="middle" fontSize="30"
              style={{ filter: finished ? 'drop-shadow(0 0 8px gold)' : 'none' }}>⭐</text>
          </>}
        </svg>

        {cat && (
          <div style={{
            position: 'absolute',
            left: cat.x * CELL, top: cat.y * CELL,
            width: CELL, height: CELL,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'left 0.18s ease, top 0.18s ease',
            zIndex: 8,
            fontSize: 30,
            filter: 'drop-shadow(0 2px 6px rgba(249,115,22,0.5))',
          }}>🐱</div>
        )}
        {crates.map((crate, ci) => (
          <div
            key={`crate-slot-${ci}`}
            style={{
              position: 'absolute',
              left: crate.x * CELL, top: crate.y * CELL,
              width: CELL, height: CELL,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: crateMoveCss,
              zIndex: 7,
              fontSize: 34,
              filter: 'drop-shadow(0 3px 8px rgba(0,0,0,0.45))',
            }}
          >📦</div>
        ))}
        {typeof robotState.lastSayText === 'string' && robotState.lastSayText !== '' && (
          <div style={{
            position: 'absolute',
            left: robotState.x * CELL + CELL / 2,
            top: robotState.y * CELL - 4,
            transform: 'translate(-50%, -100%)',
            zIndex: 11,
            maxWidth: 200,
            padding: '6px 10px',
            borderRadius: 10,
            background: 'rgba(15,22,40,0.92)',
            border: '1px solid rgba(56,189,248,0.45)',
            color: '#e0f2fe',
            fontSize: 13,
            fontFamily: 'var(--font-mono), monospace',
            boxShadow: '0 6px 20px rgba(0,0,0,0.35)',
            pointerEvents: 'none',
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-all',
          }}>{robotState.lastSayText}</div>
        )}
        <RobotSprite
          robot={robotState}
          cell={CELL}
          running={running}
          finished={finished}
          waiting={!!robotState.isWaitingStep}
          positionTransition={robotMoveCss}
        />
      </div>

      <div style={{
        display: 'flex', gap: 10, alignItems: 'center',
        padding: '6px 12px', borderRadius: 10,
        background: 'var(--surface)', border: '1px solid var(--border)',
        fontSize: 12, color: 'var(--text2)', flexWrap: 'wrap',
        maxWidth: W, justifyContent: 'center',
      }}>
        <LegendItem color="linear-gradient(135deg,#4f9eff,#7b5cff)" label="Робот" />
        {walls.length > 0 && <><Sep/><LegendItem color="rgba(248,113,113,0.4)" border="rgba(248,113,113,0.5)" label="Стіна" /></>}
        <Sep/>
        <LegendItem color="rgba(251,191,36,0.15)" border="rgba(251,191,36,0.5)" label="Фінал" />
        {lasers.some(l => l.period !== 3) && <><Sep/><LegendItem color="rgba(168,85,247,0.2)" border="rgba(168,85,247,0.6)" label="Лазер (×2)" /></>}
        {lasers.some(l => l.period === 3) && <><Sep/><LegendItem color="rgba(34,197,94,0.2)" border="rgba(74,222,128,0.7)" label="Лазер (×3)" /></>}
        {level.cat && <><Sep/><LegendItem color="rgba(249,115,22,0.15)" border="rgba(249,115,22,0.5)" label="Кішка" /></>}
        {buttons.length > 0 && <><Sep/><LegendButtonRow label={buttons.length > 1 ? 'Кнопки' : 'Кнопка'} /></>}
        {(level.crates?.length > 0 || level.crate) && <><Sep/><LegendCrateRow label={(level.crates?.length || 0) > 1 ? 'Ящики' : 'Ящик'} /></>}
        {gateWalls.length > 0 && <><Sep/><LegendItem color="rgba(34,211,160,0.35)" border="rgba(22,163,74,0.85)" label="Ворота" /></>}
        {passwordPad && <><Sep/><LegendPasswordPadRow label="Панель пароля" /></>}
      </div>
    </div>
  );
}

function Sep() {
  return <div style={{ width: 1, height: 14, background: 'var(--border)' }}/>;
}

function LegendItem({ color, border, label }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
      <div style={{ width: 18, height: 18, borderRadius: 5, background: color, border: border ? `1.5px solid ${border}` : 'none', flexShrink: 0 }}/>
      <span>{label}</span>
    </div>
  );
}

function LegendButtonRow({ label }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
      <svg width={20} height={20} viewBox="0 0 20 20" style={{ flexShrink: 0 }}>
        <circle cx={10} cy={10} r={6.5} fill="rgba(251,191,36,0.25)" stroke="rgba(251,191,36,0.7)" strokeWidth="1.8" />
        <circle cx={10} cy={10} r={2.2} fill="rgba(251,191,36,0.9)" />
      </svg>
      <span>{label}</span>
    </div>
  );
}

function LegendCrateRow({ label }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
      <div style={{
        width: 22, height: 22, flexShrink: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 18, lineHeight: 1,
        filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.35))',
      }}>📦</div>
      <span>{label}</span>
    </div>
  );
}

function LegendPasswordPadRow({ label }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <div style={{
        width: 20, height: 20, flexShrink: 0, borderRadius: 5,
        border: '1.5px dashed rgba(56,189,248,0.75)',
        background: 'rgba(56,189,248,0.12)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 11,
      }}>🔊</div>
      <span>{label}</span>
    </div>
  );
}

function RobotSprite({ robot, cell, running, finished, waiting, positionTransition }) {
  const degRef = useRef(DIR_DEG[robot.dir]);
  const targetDeg = DIR_DEG[robot.dir];
  const smoothDeg = shortestRotation(degRef.current, targetDeg);
  degRef.current = smoothDeg;

  const movePulse = running && !waiting;
  const waitGlow = running && waiting;
  const moveTrans = positionTransition || 'left 0.2s ease, top 0.2s ease';

  return (
    <div style={{
      position: 'absolute',
      left: robot.x * cell, top: robot.y * cell,
      width: cell, height: cell,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      transition: moveTrans, zIndex: 10,
    }}>
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{
          width: cell - 12, height: cell - 12, borderRadius: 12,
          background: finished
            ? 'linear-gradient(135deg, #22d3a0, #4f9eff)'
            : waiting
              ? 'linear-gradient(135deg, #64748b, #4f9eff)'
              : 'linear-gradient(135deg, #4f9eff, #7b5cff)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26,
          boxShadow: finished
            ? '0 0 20px rgba(34,211,160,0.6)'
            : waiting
              ? '0 0 18px rgba(251,191,36,0.35)'
              : running
                ? '0 0 15px rgba(79,158,255,0.6)'
                : '0 4px 12px rgba(0,0,0,0.4)',
          transform: `rotate(${smoothDeg}deg)`,
          transition: 'transform 0.25s ease, background 0.3s ease, box-shadow 0.3s ease',
          animation: movePulse ? 'pulse-glow 0.6s infinite' : waitGlow ? 'robot-wait-idle 1s ease-in-out infinite' : 'none',
        }}>🤖</div>
        {waiting && (
          <div style={{
            position: 'absolute',
            top: -2,
            right: -4,
            fontSize: 16,
            lineHeight: 1,
            filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.5))',
            pointerEvents: 'none',
          }}>⏳</div>
        )}
      </div>
    </div>
  );
}
