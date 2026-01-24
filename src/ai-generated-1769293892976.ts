/**
 * Utility function to format a date as a string.
 * @param date - The date to format.
 * @param format - The format string to use. Supports the following placeholders:
 *   - 'yyyy': 4-digit year
 *   - 'yy': 2-digit year
 *   - 'MM': 2-digit month
 *   - 'dd': 2-digit day
 *   - 'HH': 2-digit hour (24-hour format)
 *   - 'mm': 2-digit minute
 *   - 'ss': 2-digit second
 * @returns The formatted date string.
 */
export function formatDate(date: Date, format: string): string {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hour = date.getHours();
  const minute = date.getMinutes();
  const second = date.getSeconds();

  return format
    .replace('yyyy', year.toString())
    .replace('yy', (year % 100).toString().padStart(2, '0'))
    .replace('MM', month.toString().padStart(2, '0'))
    .replace('dd', day.toString().padStart(2, '0'))
    .replace('HH', hour.toString().padStart(2, '0'))
    .replace('mm', minute.toString().padStart(2, '0'))
    .replace('ss', second.toString().padStart(2, '0'));
}