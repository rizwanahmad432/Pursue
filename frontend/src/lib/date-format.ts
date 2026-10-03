/**
 * Formats an ISO date string or YYYY-MM / YYYY-MM-DD string to "MMM YYYY" (e.g., "Sep 2023").
 * Returns "Present" if date is null, undefined, or empty.
 */
export function formatDate(date: string | null | undefined): string {
  if (!date || date.trim() === '') return 'Present';
  if (date.toLowerCase() === 'present') return 'Present';

  // Handle YYYY-MM or YYYY-MM-DD using UTC to avoid timezone shift
  const match = String(date).match(/^(\d{4})-(\d{2})/);
  if (match) {
    const year = parseInt(match[1], 10);
    const month = parseInt(match[2], 10) - 1;
    const d = new Date(Date.UTC(year, month, 1));
    return d.toLocaleDateString('en-US', {
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    });
  }

  const d = new Date(date);
  if (isNaN(d.getTime())) return String(date);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

/**
 * Formats a start and end date range (e.g., "Sep 2023 – Present" or "Jun 2024 – Aug 2024").
 */
export function formatDateRange(start: string, end?: string | null): string {
  const formattedStart = formatDate(start);
  const formattedEnd = end ? formatDate(end) : 'Present';
  return `${formattedStart} – ${formattedEnd}`;
}
