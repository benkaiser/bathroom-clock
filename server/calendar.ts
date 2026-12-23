type CalendarDate = Date | { toJSDate(): Date };
type CalendarDuration = number | { toSeconds(): number } | null;

interface CalendarEvent {
  summary?: string | null;
  location?: string | null;
  duration?: CalendarDuration;
  startDate?: CalendarDate;
  endDate?: CalendarDate;
  component?: {
    getFirstPropertyValue(name: string): unknown;
  };
}

const PRIVATE_APPOINTMENT_MAX_SECONDS = 8 * 60 * 60;

function durationInSeconds(event: CalendarEvent): number | undefined {
  if (typeof event.duration === 'number') return event.duration;
  if (event.duration) return event.duration.toSeconds();
  if (event.startDate && event.endDate) {
    const start = event.startDate instanceof Date ? event.startDate : event.startDate.toJSDate();
    const end = event.endDate instanceof Date ? event.endDate : event.endDate.toJSDate();
    return (end.getTime() - start.getTime()) / 1000;
  }
}

export function isVisibleCalendarEvent(event: CalendarEvent): boolean {
  const busyStatus = event.component?.getFirstPropertyValue('x-microsoft-cdo-busystatus');
  const isPrivateAppointment = typeof event.summary === 'string' &&
    event.summary.trim().toLowerCase() === 'private appointment';
  const duration = isPrivateAppointment ? durationInSeconds(event) : undefined;
  return event.location !== '[routine]' &&
    !(typeof event.summary === 'string' && /oof/i.test(event.summary)) &&
    !(typeof busyStatus === 'string' && busyStatus.trim().toUpperCase() === 'OOF') &&
    !(isPrivateAppointment && duration !== undefined && duration > PRIVATE_APPOINTMENT_MAX_SECONDS);
}
