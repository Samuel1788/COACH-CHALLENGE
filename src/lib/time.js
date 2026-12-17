// 72.4 -> "1:12.4" (minutes:seconds.tenths), used by the admin editor.
export function formatTime(seconds) {
  const s = Math.max(0, Number(seconds) || 0);
  const m = Math.floor(s / 60);
  const rest = (s - m * 60).toFixed(1).padStart(4, '0');
  return `${m}:${rest}`;
}

// Round to tenths of a second – the precision the editor works with.
export function round1(seconds) {
  return Math.round(seconds * 10) / 10;
}
