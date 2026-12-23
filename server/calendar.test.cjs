const assert = require('node:assert/strict');
const test = require('node:test');
const IcalExpander = require('ical-expander');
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

test('filters Outlook OOF status without hiding ordinary private appointments', () => {
  const events = new IcalExpander({ ics: [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'BEGIN:VEVENT',
    'UID:out-of-office',
    'DTSTART:20261224T010000Z',
    'DTEND:20261224T230000Z',
    'SUMMARY:Private Appointment',
    'X-MICROSOFT-CDO-BUSYSTATUS:OOF',
    'END:VEVENT',
    'BEGIN:VEVENT',
    'UID:busy',
    'DTSTART:20261224T010000Z',
    'DTEND:20261224T020000Z',
    'SUMMARY:Private Appointment',
    'X-MICROSOFT-CDO-BUSYSTATUS:BUSY',
    'END:VEVENT',
    'BEGIN:VEVENT',
    'UID:recurring-out-of-office',
    'DTSTART:20261224T050000Z',
    'DTEND:20261224T060000Z',
    'RRULE:FREQ=DAILY;COUNT=2',
    'SUMMARY:Private Appointment',
    'X-MICROSOFT-CDO-BUSYSTATUS:OOF',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n'), maxIterations: 100 }).between(new Date('2026-12-24T00:00:00Z'), new Date('2026-12-26T00:00:00Z'));

  assert.deepEqual(events.events.filter(isVisibleCalendarEvent).map(event => event.uid), ['busy']);
  assert.equal(events.occurrences.length, 2);
  assert.equal(events.occurrences.filter(occurrence => isVisibleCalendarEvent(occurrence.item)).length, 0);
});
