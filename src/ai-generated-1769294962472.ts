// src/utils/date.ts
import { format, parseISO } from 'date-fns';

/**
 * Formats a date string in the specified format.
 * @param dateString - The date string to format.
 * @param formatString - The format string to use (e.g. 'yyyy-MM-dd').
 * @returns The formatted date string.
 */
export function formatDate(dateString: string, formatString: string): string {
  const date = parseISO(dateString);
  return format(date, formatString);
}

/**
 * Parses a date string and returns a Date object.
 * @param dateString - The date string to parse.
 * @returns The parsed Date object.
 */
export function parseDate(dateString: string): Date {
  return parseISO(dateString);
}