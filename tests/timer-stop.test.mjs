import test from 'node:test';
import assert from 'node:assert/strict';

/** Mirrors app.js liveTimerSeconds / freezeLiveTimer stop ordering. */
function liveTimerSeconds(state, now = Date.now()) {
  const base = Math.max(0, Math.floor(state.timerSeconds || 0));
  if (!state.timerRunning || !state.timerRunStartedAt) return base;
  const extra = Math.max(0, Math.floor((now - state.timerRunStartedAt) / 1000));
  return base + extra;
}

function freezeLiveTimer(state, now = Date.now()) {
  state.timerSeconds = liveTimerSeconds(state, now);
  state.timerRunStartedAt = null;
}

function claimSecondsWrongStopOrder(state, now) {
  state.timerRunning = false;
  freezeLiveTimer(state, now);
  return state.timerSeconds;
}

function claimSecondsCorrectStopOrder(state, now) {
  freezeLiveTimer(state, now);
  state.timerRunning = false;
  return state.timerSeconds;
}

test('direct Stop must freeze elapsed time before clearing timerRunning', () => {
  const startedAt = 1_000_000;
  const now = startedAt + 22_000;
  const base = { timerSeconds: 0, timerRunning: true, timerRunStartedAt: startedAt };
  const wrong = claimSecondsWrongStopOrder({ ...base }, now);
  const right = claimSecondsCorrectStopOrder({ ...base }, now);
  assert.equal(wrong, 0);
  assert.equal(right, 22);
});