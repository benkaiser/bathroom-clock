const assert = require('node:assert/strict');
const test = require('node:test');
const ReactDOMServer = require('react-dom/server');
require('ts-node').register({ transpileOnly: true, compilerOptions: { jsx: 'react' } });
const { groupCalendarEvents, isAllDay } = require('./calendar.ts');
const Events = require('./events.tsx').default;

function date(day, hour = 0, minute = 0) {
  return new Date(2026, 11, day, hour, minute);
}

function event(id, summary, start, end, duration) {
  return { id, summary, startDate: start.toISOString(), endDate: end.toISOString(), duration };
}

function render(events) {
  const component = new Events({});
  component.state = { data: events };
  return ReactDOMServer.renderToStaticMarkup(component.render());
}

test('groups by local start day, including midnight and ongoing events', () => {
  const yesterday = event('yesterday', 'Yesterday', date(23, 23), date(24, 2));
  const today = event('today', 'Today', date(24, 23, 59), date(25, 0));
  const tomorrow = event('tomorrow', 'Tomorrow', date(25), date(25, 1));
  const next = event('next', 'Next', date(26), date(26, 1));

  assert.deepEqual(groupCalendarEvents([tomorrow, yesterday, today, next], date(24, 23, 30)), {
    today: [yesterday, today],
    tomorrow: [tomorrow, next],
  });
  assert.deepEqual(groupCalendarEvents([tomorrow], date(25)), { today: [tomorrow], tomorrow: [] });
});

test('recognizes all-day events by duration or their date span', () => {
  assert.equal(isAllDay(event('full', 'Full', date(24), date(25), 86400)), true);
  assert.equal(isAllDay(event('span', 'Span', date(24), date(25))), true);
  assert.equal(isAllDay(event('timed', 'Timed', date(24, 1), date(24, 23))), false);
});

test('renders the separator only when tomorrow has events and places it between both day groups', () => {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 12);
  const end = date => new Date(date.getTime() + 60 * 60 * 1000);
  const todayEvent = event('today', 'Today timed', today, end(today));
  const tomorrowEvent = event('tomorrow', 'Tomorrow timed', tomorrow, end(tomorrow));
  const tomorrowAllDay = event('tomorrow-all', 'Tomorrow all-day', tomorrow, new Date(tomorrow.getTime() + 24 * 60 * 60 * 1000), 86400);

  const markup = render([tomorrowEvent, todayEvent, tomorrowAllDay]);
  assert.equal((markup.match(/daySeparator/g) || []).length, 1);
  assert.ok(markup.indexOf('Today timed') < markup.indexOf('daySeparator'));
  assert.ok(markup.indexOf('daySeparator') < markup.indexOf('Tomorrow all-day'));
  assert.ok(markup.indexOf('Tomorrow all-day') < markup.indexOf('Tomorrow timed'));
  assert.equal(render([todayEvent]).includes('daySeparator'), false);
  assert.equal(render([]).includes('daySeparator'), false);
  assert.equal(render([tomorrowAllDay]).includes('daySeparator'), true);
});
