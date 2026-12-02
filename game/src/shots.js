// The screenshot scenes behind ?shot=title|play|wave|over. Each one plays the
// real rules forward from a fresh world for a fixed number of steps, steered by
// a simple autopilot, so the frame is what a short game really looks like and
// the same seed always gives the same frame.
import { FIELD, STEP, WAJAN } from './config.js';
import { EVENT_OVER, KIND_GOSONG } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const TITLE_SECONDS = 5;
const PLAY_SECONDS = 24;
const WAVE_SECONDS = 75;
const OVER_LIMIT_SECONDS = 600;
const SAMPLE = 1 / 30;
/** How far ahead, in seconds, the autopilot checks each way it could move. */
const HORIZON_PLAY = 0.7;
const HORIZON_OVER = 0.25;
const DIRECTIONS = [0, -1, 1];
/** Extra room, each side, it keeps between the wok and a burnt lump. */
const MARGIN = 12;

/** Seconds until moving in `direction` (-1, 0, 1) runs the wok into a burnt lump; Infinity when it never does. */
function timeToHit(state, direction, horizon) {
  const wajan = state.wajan;
  for (let t = SAMPLE; t <= horizon; t += SAMPLE) {
    const x = Math.min(FIELD.width - wajan.width, Math.max(0, wajan.x + direction * WAJAN.speed * t));
    for (let index = 0; index < state.items.length; index += 1) {
      const item = state.items[index];
      if (!item.active || item.kind !== KIND_GOSONG) continue;
      const y = item.y + item.speed * t;
      if (y + item.height > wajan.y && y < wajan.y + wajan.height && item.x < x + wajan.width + MARGIN && item.x + item.width > x - MARGIN) return t;
    }
  }
  return Infinity;
}

/** Of the safe ways to move, the one toward the lowest good ingredient (or the centre); else the one hit last. */
function autopilot(state, horizon) {
  const wajan = state.wajan;
  let target = null;
  for (let index = 0; index < state.items.length; index += 1) {
    const item = state.items[index];
    if (item.active && item.kind !== KIND_GOSONG && (target === null || item.y > target.y)) target = item;
  }
  const aim = target === null ? FIELD.width / 2 : target.x + target.width / 2;
  const centre = wajan.x + wajan.width / 2;
  const wanted = aim > centre + 10 ? 1 : aim < centre - 10 ? -1 : 0;
  let best = wanted;
  let bestTime = timeToHit(state, wanted, horizon);
  for (let index = 0; index < DIRECTIONS.length && bestTime !== Infinity; index += 1) {
    const time = timeToHit(state, DIRECTIONS[index], horizon);
    if (time > bestTime) {
      bestTime = time;
      best = DIRECTIONS[index];
    }
  }
  return best;
}

/** A reckless pilot that chases burnt lumps: it loses its three lives fast, as a hurried player does. */
function recklessPilot(state) {
  const wajan = state.wajan;
  let target = null;
  for (let index = 0; index < state.items.length; index += 1) {
    const item = state.items[index];
    if (item.active && item.kind === KIND_GOSONG && (target === null || item.y > target.y)) target = item;
  }
  if (target === null) return 0;
  const aim = target.x + target.width / 2;
  const centre = wajan.x + wajan.width / 2;
  return aim > centre + 10 ? 1 : aim < centre - 10 ? -1 : 0;
}

/** Keep stepping with the good pilot until the frame is crowded and a combo is
 * live (or 3 seconds pass): a staged frame must look like a busy game, not a
 * quiet moment between drops. */
function topUpDense(world, seconds) {
  const steps = Math.round(seconds / STEP);
  for (let index = 0; index < steps; index += 1) {
    if (world.step(STEP, autopilot(world.state, HORIZON_PLAY), null, false) & EVENT_OVER) break;
    const active = world.state.items.filter((item) => item.active).length;
    if (active >= 9 && world.state.combo >= 4) break;
  }
}

/**
 * Set `world` to the named scene (title, play, wave or over; any other name is
 * title) and return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'wave' && name !== 'over') {
    for (let index = 0; index < TITLE_SECONDS / STEP; index += 1) world.step(STEP, 0, null, true);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'over') {
    // Play well first, so the final score is a real game, then get careless.
    for (let index = 0; index < 15 / STEP; index += 1) {
      if (world.step(STEP, autopilot(world.state, HORIZON_PLAY), null, false) & EVENT_OVER) break;
      if (world.state.score >= 200) break;
    }
    for (let index = 0; index < OVER_LIMIT_SECONDS / STEP; index += 1) {
      if (world.step(STEP, recklessPilot(world.state), null, false) & EVENT_OVER) break;
    }
    return { screen: SCREEN_OVER, best: world.state.score };
  }
  if (name === 'wave') {
    for (let index = 0; index < WAVE_SECONDS / STEP; index += 1) {
      if (world.step(STEP, autopilot(world.state, HORIZON_PLAY), null, false) & EVENT_OVER) break;
      if (world.state.wave >= 5) break;
    }
    // A few more seconds at the high wave so the frame is crowded.
    for (let index = 0; index < 4 / STEP; index += 1) {
      if (world.step(STEP, autopilot(world.state, HORIZON_PLAY), null, false) & EVENT_OVER) break;
    }
    topUpDense(world, 3);
    return { screen: SCREEN_PLAY, best: world.state.score };
  }
  for (let index = 0; index < PLAY_SECONDS / STEP; index += 1) {
    if (world.step(STEP, autopilot(world.state, HORIZON_PLAY), null, false) & EVENT_OVER) break;
  }
  topUpDense(world, 3);
  return { screen: SCREEN_PLAY, best: world.state.score };
}
