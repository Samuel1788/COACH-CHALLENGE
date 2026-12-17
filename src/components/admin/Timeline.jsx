import { useRef } from 'react';

// Touch timeline of the whole video: the clip (START–END) is highlighted,
// the white line is the current time. Tap or drag on it = jump there.
export default function Timeline({ duration, time, start, end, onSeek }) {
  const barRef = useRef(null);
  const pct = (t) => (duration ? `${Math.min(100, Math.max(0, (t / duration) * 100))}%` : '0%');

  function seekFromPointer(e) {
    if (!duration) return;
    const box = barRef.current.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - box.left) / box.width));
    onSeek(ratio * duration);
  }

  return (
    <div
      ref={barRef}
      className="timeline"
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); seekFromPointer(e); }}
      onPointerMove={(e) => { if (e.buttons) seekFromPointer(e); }}
      role="slider"
      aria-label="Video position"
      aria-valuemin={0}
      aria-valuemax={Math.round(duration)}
      aria-valuenow={Math.round(time)}
    >
      <div className="timeline-clip" style={{ left: pct(start), width: `calc(${pct(end)} - ${pct(start)})` }} />
      <div className="timeline-head" style={{ left: pct(time) }} />
    </div>
  );
}
