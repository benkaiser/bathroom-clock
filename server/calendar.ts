interface CalendarEvent {
  summary?: string | null;
  location?: string | null;
  component?: {
    getFirstPropertyValue(name: string): unknown;
  };
}

export function isVisibleCalendarEvent(event: CalendarEvent): boolean {
  const busyStatus = event.component?.getFirstPropertyValue('x-microsoft-cdo-busystatus');
  return event.location !== '[routine]' &&
    !(typeof event.summary === 'string' && /oof/i.test(event.summary)) &&
    !(typeof busyStatus === 'string' && busyStatus.trim().toUpperCase() === 'OOF');
}
