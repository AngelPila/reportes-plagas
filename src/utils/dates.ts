/**
 * Las fechas de servicio se guardan como AAAA-MM-DD. new Date('2026-12-02')
 * las lee como medianoche UTC, que en Ecuador (UTC−5) todavía es el día
 * anterior. Se leen al mediodía local para que no cambie el día.
 */
export const parseServiceDate = (value?: string): Date | null => {
  if (!value) return null;
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T12:00:00`) : new Date(value);
  return isNaN(date.getTime()) ? null : date;
};

export const formatServiceDate = (
  value?: string,
  options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: 'numeric' }
): string => parseServiceDate(value)?.toLocaleDateString('es-EC', options) ?? '—';
