const DIRS = ['right', 'down', 'left', 'up'];
const DELTA = {
  right: { dx: 1, dy: 0 },
  left:  { dx: -1, dy: 0 },
  up:    { dx: 0, dy: -1 },
  down:  { dx: 0, dy: 1 },
};

export function createSimulation(level, onStep) {
  let robot = { ...level.robot };
  const wallSet = new Set((level.walls || []).map(w => `${w.x},${w.y}`));
  const gateWallSet = new Set((level.gateWalls || []).map(w => `${w.x},${w.y}`));
  const buttons =
    level.buttons && level.buttons.length > 0
      ? level.buttons.map(b => ({ ...b }))
      : level.button
        ? [{ ...level.button }]
        : [];
  let crates =
    level.crates && level.crates.length > 0
      ? level.crates.map(c => ({ ...c }))
      : level.crate
        ? [{ ...level.crate }]
        : [];
  let gateUnlocked = false;
  const stickyGate = !!level.stickyGate;
  const gatePassword =
    level.gatePassword !== undefined && level.gatePassword !== null
      ? String(level.gatePassword)
      : null;
  const passwordPad = level.passwordPad || null;

  const steps = [];
  let stepCount = 0;
  let actionCount = 0;
  const MAX_STEPS = 1000;

  let cat = level.cat ? { ...level.cat } : null;

  function moveCat() {
    if (!cat) return;
    const dirs = [
      { dir: 'right', dx: 1,  dy: 0  },
      { dir: 'left',  dx: -1, dy: 0  },
      { dir: 'down',  dx: 0,  dy: 1  },
      { dir: 'up',    dx: 0,  dy: -1 },
    ];
    const valid = dirs.filter(d => {
      const nx = cat.x + d.dx, ny = cat.y + d.dy;
      return !isBlocked(nx, ny) && !(nx === robot.x && ny === robot.y) && !isCrateAt(nx, ny);
    });
    if (valid.length === 0) return;
    const best = valid.reduce((a, b) => {
      const da = Math.abs((cat.x + a.dx) - robot.x) + Math.abs((cat.y + a.dy) - robot.y);
      const db = Math.abs((cat.x + b.dx) - robot.x) + Math.abs((cat.y + b.dy) - robot.y);
      return da >= db ? a : b;
    });
    cat = { x: cat.x + best.dx, y: cat.y + best.dy };
  }

  const lasers = level.lasers || [];

  function isOutOfBounds(x, y) {
    return x < 0 || x >= level.gridW || y < 0 || y >= level.gridH;
  }
  function isWallBlock(x, y) { return wallSet.has(`${x},${y}`); }
  function allButtonsHaveCrates() {
    if (buttons.length === 0) return true;
    return buttons.every(b => crates.some(c => c.x === b.x && c.y === b.y));
  }
  function gateOpen() {
    if (gatePassword != null) return gateUnlocked;
    if (buttons.length === 0) {
      if (stickyGate) return gateUnlocked;
      return true;
    }
    if (stickyGate) return gateUnlocked;
    return allButtonsHaveCrates();
  }
  function syncGateFromCrates() {
    if (stickyGate && allButtonsHaveCrates()) gateUnlocked = true;
  }
  function isSolidCell(x, y) {
    if (isOutOfBounds(x, y)) return true;
    const k = `${x},${y}`;
    if (wallSet.has(k)) return true;
    if (gateWallSet.has(k) && !gateOpen()) return true;
    return false;
  }
  function isCrateAt(x, y) {
    return crates.some(c => c.x === x && c.y === y);
  }
  function crateIndexAt(x, y) {
    return crates.findIndex(c => c.x === x && c.y === y);
  }
  function isBlocked(x, y) { return isSolidCell(x, y); }
  function getFront() {
    const d = DELTA[robot.dir];
    return { x: robot.x + d.dx, y: robot.y + d.dy };
  }
  function tryPushCrateTrain(fx, fy, dx, dy, maxChain = 2) {
    if (!isCrateAt(fx, fy)) return { ok: true, pushed: false, newRobot: { ...robot, x: fx, y: fy }, newCrates: crates };

    const chain = [];
    let cx = fx;
    let cy = fy;
    while (true) {
      const ci = crateIndexAt(cx, cy);
      if (ci < 0) break;
      chain.push({ idx: ci, x: cx, y: cy });
      if (chain.length > maxChain) return { ok: false };
      cx += dx;
      cy += dy;
      if (!isCrateAt(cx, cy)) break;
    }

    if (isSolidCell(cx, cy) || (cat && cat.x === cx && cat.y === cy)) {
      return { ok: false };
    }

    const nextCrates = crates.map(c => ({ ...c }));
    for (let i = chain.length - 1; i >= 0; i--) {
      const cur = chain[i];
      nextCrates[cur.idx] = { x: cur.x + dx, y: cur.y + dy };
    }

    return {
      ok: true,
      pushed: true,
      newRobot: { ...robot, x: fx, y: fy },
      newCrates: nextCrates,
    };
  }

  function getActiveLaserCells(ac = actionCount) {
    const cells = new Set();
    lasers.forEach(laser => {
      const period = laser.period || 2;
      const offset = laser.offset ?? 1;
      const active = (ac % period) === (offset % period);
      if (!active) return;
      const step = laser.dir === 'h' ? { dx: 1, dy: 0 } : { dx: 0, dy: 1 };
      for (const sign of [1, -1]) {
        let cx = laser.x, cy = laser.y;
        while (!isOutOfBounds(cx, cy) && !isSolidCell(cx, cy)) {
          cells.add(`${cx},${cy}`);
          cx += step.dx * sign;
          cy += step.dy * sign;
        }
      }
    });
    return cells;
  }

  function getLaserState() {
    return lasers.map(laser => ({
      ...laser,
      active: (actionCount % (laser.period || 2)) === ((laser.offset ?? 1) % (laser.period || 2)),
    }));
  }

  function stepPayload(extra = {}) {
    const cr = crates.map(c => ({ ...c }));
    return {
      robot: { ...robot },
      laserState: getLaserState(),
      cat: cat ? { ...cat } : null,
      crates: cr,
      crate: cr.length === 1 ? cr[0] : null,
      gateOpen: gateOpen(),
      ...extra,
    };
  }

  const api = {
    __move: async () => {
      stepCount++;
      if (stepCount > MAX_STEPS) throw new Error('TOO_MANY_STEPS');
      const d = DELTA[robot.dir];
      const fx = robot.x + d.dx;
      const fy = robot.y + d.dy;
      let blocked = false;
      let pushedCrate = false;

      if (isCrateAt(fx, fy)) {
        const res = tryPushCrateTrain(fx, fy, d.dx, d.dy);
        if (!res.ok) {
          blocked = true;
        } else if (res.pushed) {
          robot = res.newRobot;
          crates = res.newCrates;
          pushedCrate = true;
          syncGateFromCrates();
        } else {
          robot = res.newRobot;
        }
      } else if (isSolidCell(fx, fy)) {
        blocked = true;
      } else {
        robot = { ...robot, x: fx, y: fy };
      }

      actionCount++;
      const laserCells = getActiveLaserCells();
      const hit = laserCells.has(`${robot.x},${robot.y}`);
      const landedOnCat = !!(cat && robot.x === cat.x && robot.y === cat.y);
      moveCat();
      const caught = landedOnCat || !!(cat && robot.x === cat.x && robot.y === cat.y);
      const base = stepPayload({ blocked, laserHit: hit, caught, pushedCrate });
      steps.push({ type: 'move', ...base });
      await onStep({ type: 'move', ...base });
      if (hit) throw new Error('LASER_HIT');
      if (caught) throw new Error('CAT_CAUGHT');
    },
    __moveBackwards: async () => {
      stepCount++;
      if (stepCount > MAX_STEPS) throw new Error('TOO_MANY_STEPS');
      const d = DELTA[robot.dir];
      const fx = robot.x - d.dx;
      const fy = robot.y - d.dy;
      let blocked = false;
      let pushedCrate = false;

      if (isCrateAt(fx, fy)) {
        const res = tryPushCrateTrain(fx, fy, -d.dx, -d.dy);
        if (!res.ok) {
          blocked = true;
        } else if (res.pushed) {
          robot = res.newRobot;
          crates = res.newCrates;
          pushedCrate = true;
          syncGateFromCrates();
        } else {
          robot = res.newRobot;
        }
      } else if (isSolidCell(fx, fy)) {
        blocked = true;
      } else {
        robot = { ...robot, x: fx, y: fy };
      }

      actionCount++;
      const laserCells = getActiveLaserCells();
      const hit = laserCells.has(`${robot.x},${robot.y}`);
      const landedOnCat = !!(cat && robot.x === cat.x && robot.y === cat.y);
      moveCat();
      const caught = landedOnCat || !!(cat && robot.x === cat.x && robot.y === cat.y);
      const base = stepPayload({ blocked, laserHit: hit, caught, pushedCrate });
      steps.push({ type: 'move', ...base });
      await onStep({ type: 'move', ...base });
      if (hit) throw new Error('LASER_HIT');
      if (caught) throw new Error('CAT_CAUGHT');
    },
    __turn: async (direction) => {
      stepCount++;
      if (stepCount > MAX_STEPS) throw new Error('TOO_MANY_STEPS');
      const idx = DIRS.indexOf(robot.dir);
      robot = { ...robot, dir: direction === 'left' ? DIRS[(idx+3)%4] : DIRS[(idx+1)%4] };
      const base = stepPayload();
      steps.push({ type: 'turn', ...base });
      await onStep({ type: 'turn', ...base });
    },
    __wait: async () => {
      stepCount++;
      if (stepCount > MAX_STEPS) throw new Error('TOO_MANY_STEPS');
      actionCount++;
      const laserCells = getActiveLaserCells();
      const hit = laserCells.has(`${robot.x},${robot.y}`);
      moveCat();
      const caught = cat && robot.x === cat.x && robot.y === cat.y;
      const base = stepPayload({ laserHit: hit, caught });
      steps.push({ type: 'wait', ...base, waitDuration: 1000 });
      await onStep({ type: 'wait', ...base, waitDuration: 1000 });
      if (hit) throw new Error('LASER_HIT');
      if (caught) throw new Error('CAT_CAUGHT');
    },
    __isWallAhead: async () => {
      const front = getFront();
      if (isOutOfBounds(front.x, front.y)) return false;
      const k = `${front.x},${front.y}`;
      if (wallSet.has(k)) return true;
      if (gateWallSet.has(k) && !gateOpen()) return true;
      return false;
    },
    __isEdgeAhead: async () => {
      const front = getFront();
      return isOutOfBounds(front.x, front.y);
    },
    __isFreeAhead: async () => {
      const front = getFront();
      if (isOutOfBounds(front.x, front.y)) return false;
      if (isSolidCell(front.x, front.y)) return false;
      if (isCrateAt(front.x, front.y)) {
        const d = DELTA[robot.dir];
        let cx = front.x;
        let cy = front.y;
        while (isCrateAt(cx, cy)) {
          cx += d.dx;
          cy += d.dy;
          if (isOutOfBounds(cx, cy)) return false;
        }
        if (isSolidCell(cx, cy)) return false;
        if (cat && cat.x === cx && cat.y === cy) return false;
      }
      return true;
    },
    __isLaserAhead: async () => {
      if (lasers.length === 0) return false;
      const front = getFront();
      if (isOutOfBounds(front.x, front.y) || isSolidCell(front.x, front.y)) return false;
      return getActiveLaserCells(actionCount + 1).has(`${front.x},${front.y}`);
    },
    __isLaserActive: async () => {
      return getActiveLaserCells().has(`${robot.x},${robot.y}`);
    },
    __say: async (text) => {
      stepCount++;
      if (stepCount > MAX_STEPS) throw new Error('TOO_MANY_STEPS');
      const trimmed = String(text ?? '').trim();
      if (
        gatePassword != null &&
        passwordPad &&
        robot.x === passwordPad.x &&
        robot.y === passwordPad.y &&
        trimmed === gatePassword
      ) {
        gateUnlocked = true;
      }
      const base = stepPayload({ sayText: trimmed });
      const sayStep = { type: 'say', ...base, waitDuration: 1000 };
      steps.push(sayStep);
      await onStep(sayStep);
    },
    getInitialLaserState: () => getLaserState(),
  };

  return {
    api,
    getSteps: () => steps,
    getFinalRobot: () => robot,
    getInitialCat: () => cat ? { ...cat } : null,
    getInitialLaserState: () => getLaserState(),
  };
}

function wrapSandboxWithCancel(inner, shouldCancel) {
  const chk = () => {
    if (shouldCancel?.()) throw new Error('CANCELLED');
  };
  return {
    __move: async () => { chk(); return inner.__move(); },
    __moveBackwards: async () => { chk(); return inner.__moveBackwards(); },
    __turn: async (d) => { chk(); return inner.__turn(d); },
    __wait: async () => { chk(); return inner.__wait(); },
    __say: async (t) => { chk(); return inner.__say(t); },
    __isWallAhead: async () => { chk(); return inner.__isWallAhead(); },
    __isEdgeAhead: async () => { chk(); return inner.__isEdgeAhead(); },
    __isFreeAhead: async () => { chk(); return inner.__isFreeAhead(); },
    __isLaserAhead: async () => { chk(); return inner.__isLaserAhead(); },
    __isLaserActive: async () => { chk(); return inner.__isLaserActive(); },
  };
}
export async function runCode(jsCode, level, onStep, shouldCancel) {
  const sim = createSimulation(level, onStep);

  const sandbox = wrapSandboxWithCancel({
    __move:          sim.api.__move,
    __moveBackwards: sim.api.__moveBackwards,
    __turn:          sim.api.__turn,
    __wait:          sim.api.__wait,
    __say:           sim.api.__say,
    __isWallAhead:   sim.api.__isWallAhead,
    __isEdgeAhead:   sim.api.__isEdgeAhead,
    __isFreeAhead:   sim.api.__isFreeAhead,
    __isLaserAhead:  sim.api.__isLaserAhead,
    __isLaserActive: sim.api.__isLaserActive,
  }, shouldCancel);

  const AsyncFunction = Object.getPrototypeOf(async function(){}).constructor;
  try {
    const fn = new AsyncFunction('__sandbox', `
      const __move          = __sandbox.__move;
      const __moveBackwards = __sandbox.__moveBackwards;
      const __turn          = __sandbox.__turn;
      const __wait          = __sandbox.__wait;
      const __say           = __sandbox.__say;
      const __isWallAhead   = __sandbox.__isWallAhead;
      const __isEdgeAhead   = __sandbox.__isEdgeAhead;
      const __isFreeAhead   = __sandbox.__isFreeAhead;
      const __isLaserAhead  = __sandbox.__isLaserAhead;
      const __isLaserActive = __sandbox.__isLaserActive;
      ${jsCode}
    `);
    await fn(sandbox);
    return { success: true, finalRobot: sim.getFinalRobot(), steps: sim.getSteps() };
  } catch (err) {
    if (err.message === 'CAT_CAUGHT') {
      return { success: true, catCaught: true, finalRobot: sim.getFinalRobot(), steps: sim.getSteps() };
    }
    return { success: false, error: err.message, finalRobot: sim.getFinalRobot(), steps: sim.getSteps() };
  }
}
