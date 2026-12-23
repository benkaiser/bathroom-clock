const assert = require('node:assert/strict');
const test = require('node:test');
const { isVisibleCalendarEvent } = require('./calendar.ts');

test('excludes OOF from timed and all-day event titles regardless of case', () => {
  for (const duration of [3600, 86400]) {
    for (const summary of ['OOF', 'Meeting - OOF', 'oof: appointment', 'Away (OoF)']) {
      assert.equal(isVisibleCalendarEvent({ summary, duration }), false);
    }
  }
});

test('keeps other events and still filters routine locations', () => {
  assert.equal(isVisibleCalendarEvent({ summary: 'Team meeting', duration: 3600 }), true);
  assert.equal(isVisibleCalendarEvent({ summary: 'Holiday', duration: 86400 }), true);
  assert.equal(isVisibleCalendarEvent({ summary: 'Out of office', location: 'Office' }), true);
  assert.equal(isVisibleCalendarEvent({ summary: 'Routine', location: '[routine]' }), false);
  assert.equal(isVisibleCalendarEvent({ summary: 'Meeting', location: 'OOF room' }), true);
});

test('does not fail on an event without a title', () => {
  assert.equal(isVisibleCalendarEvent({}), true);
  assert.equal(isVisibleCalendarEvent({ summary: null }), true);
});
