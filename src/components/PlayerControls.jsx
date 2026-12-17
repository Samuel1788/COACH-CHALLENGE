// Fixed control row under the scrolling videos. It always controls the
// video currently on screen (its player passes `ctrl` up to the feed).
export default function PlayerControls({ ctrl }) {
  const ready = Boolean(ctrl?.ready);
  const canSlow = (r) => ready && ctrl.rates.includes(r);

  return (
    <div className="card-controls">
      <button type="button" className="ctrl" onClick={() => ctrl.togglePlay()} disabled={!ready}>
        {ctrl?.playing ? 'Pause' : 'Play'}
      </button>
      <button type="button" className="ctrl" onClick={() => ctrl.replay()} disabled={!ready}>Replay</button>
      <button type="button" className="ctrl" onClick={() => ctrl.setSpeed(0.5)} disabled={!canSlow(0.5)} aria-pressed={ctrl?.rate === 0.5}>
        0.5×
      </button>
      <button type="button" className="ctrl" onClick={() => ctrl.setSpeed(0.25)} disabled={!canSlow(0.25)} aria-pressed={ctrl?.rate === 0.25}>
        0.25×
      </button>
    </div>
  );
}
