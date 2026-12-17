import { useRef } from 'react';

// One bar = the whole video. Red handles START and END are dragged
// directly; tap or drag anywhere else moves the white time line.
export default function Timeline({ duration, time, start, end, onScrub, onScrubEnd, onEdge, onEdgeEnd }) {
  const barRef = useRef(null);
  const dragRef = useRef(null); // 'start' | 'end' | 'time' | null
  const pct = (t) => (duration ? `${Math.min(100, Math.max(0, (t / duration) * 100))}%` : '0%');

  function timeAt(e) {
    const box = barRef.current.getBoundingClientRect();
    return Math.min(1, Math.max(0, (e.clientX - box.left) / box.width)) * duration;
  }

  function down(e, what) {
    if (!duration) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = what;
    move(e);
  }

  function move(e) {
    const what = dragRef.current;
    if (!what) return;
    if (what === 'time') onScrub(timeAt(e));
    else onEdge(what, timeAt(e));
  }

  function up(e) {
    const what = dragRef.current;
    if (!what) return;
    dragRef.current = null;
    if (what === 'time') onScrubEnd(timeAt(e));
    else onEdgeEnd(what, timeAt(e));
  }

  const drag = { onPointerMove: move, onPointerUp: up, onPointerCancel: up };

  return (
    <div ref={barRef} className="timeline" onPointerDown={(e) => down(e, 'time')} {...drag}>
      <div className="timeline-clip" style={{ left: pct(start), width: `calc(${pct(end)} - ${pct(start)})` }} />
      <div className="timeline-head" style={{ left: pct(time) }} />
      <div className="handle handle-start" style={{ left: pct(start) }} onPointerDown={(e) => down(e, 'start')} {...drag}>
        <span className="handle-grip">Start</span>
      </div>
      <div className="handle handle-end" style={{ left: pct(end) }} onPointerDown={(e) => down(e, 'end')} {...drag}>
        <span className="handle-grip">End</span>
      </div>
    </div>
  );
}
