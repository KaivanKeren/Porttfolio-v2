/**
 * Read a CSS duration token as milliseconds.
 *
 * The CSS minifier rewrites `2400ms` to `2.4s` in the build, so a bare
 * parseFloat would return 2.4 and a confirmation would reset after two and a
 * half MILLISECONDS. The unit is therefore part of the parse, not optional.
 */
export function readCssMs(token: string, fallback: number): number {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(token).trim();
  const value = Number.parseFloat(raw);
  if (!Number.isFinite(value)) return fallback;
  if (raw.endsWith('ms')) return value;
  if (raw.endsWith('s')) return value * 1000;
  return fallback;
}
