/**
 * Utility function to format a date string in a consistent manner.
 * @param dateString - The date string to be formatted.
 * @param options - Optional formatting options.
 * @returns The formatted date string.
 */
export function formatDate(dateString: string, options?: Intl.DateTimeFormatOptions): string {
  const date = new Date(dateString);
  const formatter = new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    ...(options || {}),
  });
  return formatter.format(date);
}