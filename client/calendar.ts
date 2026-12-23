interface CalendarEvent {
  startDate: string;
  endDate: string;
  duration?: number;
}

const ALL_DAY_SECONDS = 86400;

export function isAllDay(event: CalendarEvent): boolean {
  if (event.duration === ALL_DAY_SECONDS) return true;
  const start = new Date(event.startDate);
  const end = new Date(event.endDate);
  const hours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
  return hours >= 23;
}

export function groupCalendarEvents<T extends CalendarEvent>(events: T[], now = new Date()): { today: T[]; tomorrow: T[] } {
  const tomorrowStart = new Date(now);
  tomorrowStart.setHours(24, 0, 0, 0);
  const today: T[] = [];
  const tomorrow: T[] = [];

  for (const event of events) {
    if (new Date(event.startDate).getTime() >= tomorrowStart.getTime()) {
      tomorrow.push(event);
    } else {
      today.push(event);
    }
  }

  return { today, tomorrow };
}
