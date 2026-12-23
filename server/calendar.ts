interface CalendarEvent {
  summary?: string | null;
  location?: string;
}

export function isVisibleCalendarEvent(event: CalendarEvent): boolean {
  return event.location !== '[routine]' &&
    !(typeof event.summary === 'string' && /oof/i.test(event.summary));
}
