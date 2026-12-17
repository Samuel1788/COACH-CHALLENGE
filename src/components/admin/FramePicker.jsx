// Portrait frame: off = the whole video is shown (fits the phone width),
// on = the video fills the phone height and the admin picks which part
// stays visible (0 = left edge, 0.5 = centre, 1 = right edge).
const PRESETS = [
  ['Left', 0],
  ['Center', 0.5],
  ['Right', 1],
];

export default function FramePicker({ value, onChange }) {
  const on = value !== null;

  return (
    <div className="frame-picker">
      <span className="field-label">On the phone show</span>
      <div className="tabs">
        <button type="button" className={!on ? 'tab is-active' : 'tab'} onClick={() => onChange(null)}>Whole video</button>
        <button type="button" className={on ? 'tab is-active' : 'tab'} onClick={() => on || onChange(0.5)}>Portrait frame</button>
      </div>

      {on && (
        <>
          <input
            className="range"
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={value}
            onChange={(e) => onChange(Number(e.target.value))}
            aria-label="Frame position"
          />
          <div className="frame-presets">
            {PRESETS.map(([label, x]) => (
              <button key={label} type="button" className="ctrl" aria-pressed={value === x} onClick={() => onChange(x)}>
                {label}
              </button>
            ))}
          </div>
          <p className="field-note">The bright box on the video is what fans see on a phone.</p>
        </>
      )}
    </div>
  );
}
