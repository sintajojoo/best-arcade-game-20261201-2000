// The game's rules and state, with no drawing and no browser in it: the wok, the
// pool of falling ingredients and burnt lumps, spawning, collisions, combo,
// score, lives and waves (one customer's order each). step() advances one fixed
// step and returns what happened as bit flags, so the caller can react without
// the world knowing about screens or sound. Nothing here allocates after
// createWorld returns.
import { COMBO, FALL, FIELD, LIVES, POINTS, WAJAN, WAVE } from './config.js';

export const KIND_TELUR = 0;
export const KIND_BAWANG = 1;
export const KIND_KECAP = 2;
export const KIND_CABAI = 3;
export const KIND_AYAM = 4;
export const KIND_UDANG = 5;
export const KIND_GOSONG = 6;

export const EVENT_CATCH = 1;
export const EVENT_SHRIMP = 2;
export const EVENT_HIT = 4;
export const EVENT_OVER = 8;
export const EVENT_MISS = 16;
export const EVENT_WAVE = 32;

const GOOD_KINDS = [KIND_TELUR, KIND_BAWANG, KIND_KECAP, KIND_CABAI, KIND_AYAM];
const GOOD_WEIGHTS = [26, 22, 18, 18, 16];
const SIZES = { 0: 48, 1: 46, 2: 44, 3: 46, 4: 54, 5: 48, 6: 50 };

function overlaps(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

export function createWorld(random) {
  const wajan = {
    x: (FIELD.width - WAJAN.width) / 2,
    y: WAJAN.y,
    width: WAJAN.width,
    height: WAJAN.height,
    invulnerable: 0,
    tilt: 0,
  };
  const items = [];
  for (let index = 0; index < 72; index += 1) {
    items.push({ active: false, kind: KIND_TELUR, x: 0, y: 0, width: 0, height: 0, speed: 0, spin: 0, spinSpeed: 0, wobble: 0 });
  }
  const particles = [];
  for (let index = 0; index < 96; index += 1) {
    particles.push({ active: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, maxLife: 1, size: 3, color: '#fff', kind: 0 });
  }
  const floaters = [];
  for (let index = 0; index < 16; index += 1) {
    floaters.push({ active: false, x: 0, y: 0, text: '', life: 0, maxLife: 1 });
  }
  const state = {
    wajan,
    items,
    particles,
    floaters,
    score: 0,
    combo: 0,
    multiplier: 1,
    lives: LIVES,
    wave: 1,
    quota: WAVE.quotaBase + WAVE.quotaPerWave,
    caughtThisWave: 0,
    phase: 'play',
    betweenTimer: 0,
    elapsed: 0,
    spawnTimer: 0.6,
    steamTimer: 0,
  };

  function reset() {
    wajan.x = (FIELD.width - WAJAN.width) / 2;
    wajan.invulnerable = 0;
    wajan.tilt = 0;
    for (const item of items) item.active = false;
    for (const particle of particles) particle.active = false;
    for (const floater of floaters) floater.active = false;
    state.score = 0;
    state.combo = 0;
    state.multiplier = 1;
    state.lives = LIVES;
    state.wave = 1;
    state.quota = WAVE.quotaBase + WAVE.quotaPerWave * 1;
    state.caughtThisWave = 0;
    state.phase = 'play';
    state.betweenTimer = 0;
    state.elapsed = 0;
    state.spawnTimer = 0.6;
    state.steamTimer = 0;
  }

  function freeItem() {
    for (let index = 0; index < items.length; index += 1) if (!items[index].active) return items[index];
    return null;
  }

  function freeParticle() {
    for (let index = 0; index < particles.length; index += 1) if (!particles[index].active) return particles[index];
    return null;
  }

  function freeFloater() {
    for (let index = 0; index < floaters.length; index += 1) if (!floaters[index].active) return floaters[index];
    return null;
  }

  function burst(x, y, color, count, speed) {
    for (let index = 0; index < count; index += 1) {
      const particle = freeParticle();
      if (particle === null) return;
      const angle = random() * Math.PI * 2;
      const power = speed * (0.4 + random() * 0.8);
      particle.active = true;
      particle.kind = 0;
      particle.x = x;
      particle.y = y;
      particle.vx = Math.cos(angle) * power;
      particle.vy = Math.sin(angle) * power - 60;
      particle.life = 0.45 + random() * 0.3;
      particle.maxLife = particle.life;
      particle.size = 3 + random() * 4;
      particle.color = color;
    }
  }

  function puff(x, y, color, count, speed, kind) {
    for (let index = 0; index < count; index += 1) {
      const particle = freeParticle();
      if (particle === null) return;
      particle.active = true;
      particle.kind = kind;
      particle.x = x + (random() - 0.5) * 24;
      particle.y = y + (random() - 0.5) * 8;
      particle.vx = (random() - 0.5) * speed;
      particle.vy = -30 - random() * 50;
      particle.life = 0.7 + random() * 0.6;
      particle.maxLife = particle.life;
      particle.size = 6 + random() * 8;
      particle.color = color;
    }
  }

  function floatText(x, y, text) {
    const floater = freeFloater();
    if (floater === null) return;
    floater.active = true;
    floater.x = x;
    floater.y = y;
    floater.text = text;
    floater.life = 0.9;
    floater.maxLife = 0.9;
  }

  function fallSpeed() {
    return FALL.baseSpeed + FALL.speedPerWave * (state.wave - 1) + random() * FALL.speedJitter;
  }

  function spawnInterval() {
    return Math.max(FALL.minInterval, FALL.interval * FALL.intervalScale ** (state.wave - 1));
  }

  function burntChance() {
    return Math.min(FALL.burntMax, FALL.burntBase + FALL.burntPerWave * (state.wave - 1));
  }

  function placeItem(item, kind, x) {
    item.active = true;
    item.kind = kind;
    item.width = SIZES[kind];
    item.height = SIZES[kind];
    item.x = Math.max(8, Math.min(FIELD.width - item.width - 8, x));
    item.y = -item.height - random() * 40;
    item.speed = fallSpeed();
    item.spin = random() * Math.PI * 2;
    item.spinSpeed = (random() - 0.5) * 3;
    item.wobble = random() * Math.PI * 2;
  }

  function pickGoodKind() {
    const roll = random() * 100;
    let acc = 0;
    for (let index = 0; index < GOOD_KINDS.length; index += 1) {
      acc += GOOD_WEIGHTS[index];
      if (roll < acc) return GOOD_KINDS[index];
    }
    return KIND_TELUR;
  }

  function spawnOne() {
    const item = freeItem();
    if (item === null) return;
    if (random() < burntChance()) {
      placeItem(item, KIND_GOSONG, random() * FIELD.width);
      return;
    }
    if (random() < FALL.udangChance) {
      // The golden shrimp pays for risk: it always drops beside a burnt lump.
      placeItem(item, KIND_UDANG, random() * FIELD.width);
      const shadow = freeItem();
      if (shadow !== null) placeItem(shadow, KIND_GOSONG, item.x + (random() < 0.5 ? -70 : 70));
      return;
    }
    placeItem(item, pickGoodKind(), random() * FIELD.width);
  }

  function multiplierFor(combo) {
    return Math.min(COMBO.maxMultiplier, 1 + Math.floor(combo / COMBO.perStep));
  }

  function catchItem(item) {
    item.active = false;
    state.combo += 1;
    state.multiplier = multiplierFor(state.combo);
    const base = POINTS[['telur', 'bawang', 'kecap', 'cabai', 'ayam', 'udang'][item.kind]];
    const gained = base * state.multiplier;
    state.score += gained;
    state.caughtThisWave += 1;
    const cx = item.x + item.width / 2;
    const cy = item.y + item.height / 2;
    const colors = ['#fff8ea', '#b388d9', '#f2e3c6', '#e63946', '#f4a259', '#ffd23f'];
    burst(cx, cy, colors[item.kind], item.kind === KIND_UDANG ? 18 : 10, 170);
    floatText(cx, cy - 10, `+${gained}`);
    return item.kind === KIND_UDANG ? EVENT_CATCH | EVENT_SHRIMP : EVENT_CATCH;
  }

  /**
   * One fixed step. `direction` is -1, 0 or 1 (left, still, right); `targetX`
   * is a pointer target in logical pixels, or null. With `harmless` set (the
   * title screen's backdrop) things fall but nothing touches the wok and
   * nothing scores.
   */
  function step(dt, direction, targetX, harmless) {
    let events = 0;
    state.elapsed += dt;

    // Move the wok: keys steer at full speed, a pointer drag pulls it toward the finger.
    const before = wajan.x;
    if (targetX !== null && targetX !== undefined) {
      const centre = wajan.x + wajan.width / 2;
      const delta = targetX - centre;
      const move = Math.max(-WAJAN.speed * 1.6 * dt, Math.min(WAJAN.speed * 1.6 * dt, delta));
      wajan.x += move;
    } else {
      wajan.x += direction * WAJAN.speed * dt;
    }
    wajan.x = Math.min(FIELD.width - wajan.width, Math.max(0, wajan.x));
    const moved = wajan.x - before;
    wajan.tilt += (Math.max(-1, Math.min(1, moved / (WAJAN.speed * dt || 1))) * 0.12 - wajan.tilt) * 0.35;
    if (wajan.invulnerable > 0) wajan.invulnerable = Math.max(0, wajan.invulnerable - dt);

    // Steam rising off the wok, always — the pan is hot.
    state.steamTimer -= dt;
    if (state.steamTimer <= 0) {
      const steam = freeParticle();
      if (steam !== null) {
        steam.active = true;
        steam.kind = 2;
        steam.x = wajan.x + 20 + random() * (wajan.width - 40);
        steam.y = wajan.y - 4;
        steam.vx = (random() - 0.5) * 12;
        steam.vy = -46 - random() * 26;
        steam.life = 0.9 + random() * 0.5;
        steam.maxLife = steam.life;
        steam.size = 7 + random() * 7;
        steam.color = '#ffffff';
      }
      state.steamTimer = 0.16;
    }

    if (state.phase === 'between') {
      state.betweenTimer -= dt;
      if (state.betweenTimer <= 0) {
        state.wave = Math.min(WAVE.max, state.wave + 1);
        state.quota = WAVE.quotaBase + WAVE.quotaPerWave * state.wave;
        state.caughtThisWave = 0;
        state.phase = 'play';
        state.spawnTimer = 0.3;
      }
    } else if (!harmless) {
      state.spawnTimer -= dt;
      if (state.spawnTimer <= 0) {
        spawnOne();
        // Waves get busier: from wave 2 a second ingredient often drops with the
        // first, and from wave 5 sometimes a third.
        if (state.wave >= 2 && random() < 0.4) spawnOne();
        if (state.wave >= 5 && random() < 0.25) spawnOne();
        state.spawnTimer += spawnInterval();
      }
    } else {
      // Title backdrop: gentle good ingredients only, no burnt lumps, no quota.
      state.spawnTimer -= dt;
      if (state.spawnTimer <= 0) {
        const item = freeItem();
        if (item !== null) placeItem(item, pickGoodKind(), random() * FIELD.width);
        state.spawnTimer += 1.1;
      }
    }

    for (let index = 0; index < items.length; index += 1) {
      const item = items[index];
      if (!item.active) continue;
      item.y += item.speed * dt;
      item.spin += item.spinSpeed * dt;
      item.wobble += dt * 2;
      if (item.kind === KIND_GOSONG && random() < 0.05) {
        const smoke = freeParticle();
        if (smoke !== null) {
          smoke.active = true;
          smoke.kind = 1;
          smoke.x = item.x + item.width / 2;
          smoke.y = item.y;
          smoke.vx = (random() - 0.5) * 14;
          smoke.vy = -34 - random() * 20;
          smoke.life = 0.8;
          smoke.maxLife = 0.8;
          smoke.size = 6 + random() * 6;
          smoke.color = '#8a8a8a';
        }
      }
      if (item.y > FIELD.counterY) {
        item.active = false;
        if (item.kind !== KIND_GOSONG && !harmless) {
          // A good ingredient hit the floor: the combo dies.
          if (state.combo > 0) {
            state.combo = 0;
            state.multiplier = 1;
            events |= EVENT_MISS;
          }
        }
        continue;
      }
      if (harmless || !overlaps(item, wajan)) continue;
      if (item.kind === KIND_GOSONG) {
        if (wajan.invulnerable === 0) {
          item.active = false;
          state.lives -= 1;
          state.combo = 0;
          state.multiplier = 1;
          wajan.invulnerable = WAJAN.invulnerable;
          puff(wajan.x + wajan.width / 2, wajan.y, '#5a5a5a', 14, 90, 1);
          events |= EVENT_HIT;
          if (state.lives === 0) {
            events |= EVENT_OVER;
            break;
          }
        } else {
          item.active = false;
        }
      } else {
        events |= catchItem(item);
      }
    }

    // Order finished: bonus, banner, breather — but only while actually playing.
    if (!harmless && state.phase === 'play' && state.caughtThisWave >= state.quota) {
      const bonus = WAVE.bonusPerWave * state.wave;
      state.score += bonus;
      state.phase = 'between';
      state.betweenTimer = WAVE.betweenSeconds;
      floatText(FIELD.width / 2, 300, `BONUS PESANAN +${bonus}`);
      events |= EVENT_WAVE;
    }

    for (let index = 0; index < particles.length; index += 1) {
      const particle = particles[index];
      if (!particle.active) continue;
      particle.life -= dt;
      if (particle.life <= 0) {
        particle.active = false;
        continue;
      }
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      if (particle.kind === 0) particle.vy += 320 * dt;
      particle.vx *= 0.985;
    }
    for (let index = 0; index < floaters.length; index += 1) {
      const floater = floaters[index];
      if (!floater.active) continue;
      floater.life -= dt;
      if (floater.life <= 0) floater.active = false;
      else floater.y -= 42 * dt;
    }
    return events;
  }

  reset();
  return { state, reset, step };
}
