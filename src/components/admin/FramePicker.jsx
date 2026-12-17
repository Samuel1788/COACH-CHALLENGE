// Portrait frame: off = the whole video is shown (fits the phone width),
// on = the video fills the phone height; the admin drags the bright box
// on the video to choose which part stays visible
// (crop_x: 0 = left edge, 0.5 = centre, 1 = right edge).

// Share of the video width a phone shows (feed card ~0.6 : 1 inside 16:9).
export const FRAME_W = 0.3375;

export default function FramePicker({ value, onChange }) {
  const on = value !== null;
  return (
    <div className="tabs tabs-small">
      <button type="button" className={!on ? 'tab is-active' : 'tab'} onClick={() => onChange(null)}>Whole video</button>
      <button type="button" className={on ? 'tab is-active' : 'tab'} onClick={() => on || onChange(0.5)}>Portrait frame</button>
    </div>
  );
}
