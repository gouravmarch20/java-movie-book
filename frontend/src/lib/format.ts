// Local-time formatting helpers. The backend returns naive local datetimes
// like "2026-12-13T20:55:00", so we slice the ISO string instead of using
// Date parsing, which would shift the time by the browser timezone.

export function showTime(iso: string): string {
  return iso.slice(11, 16);
}

export function showDate(iso: string): string {
  return iso.slice(0, 10);
}

export function localDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function nextDates(count: number): Date[] {
  const today = new Date();
  return Array.from({ length: count }, (_, i) =>
    new Date(today.getFullYear(), today.getMonth(), today.getDate() + i)
  );
}

export function rupeeFormat(value: number): string {
  return `₹${value.toLocaleString('en-IN')}`;
}
