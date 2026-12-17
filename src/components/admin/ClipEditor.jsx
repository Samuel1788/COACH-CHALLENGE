import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase.js';
import { parseYouTubeId } from '../../lib/youtube.js';
import { formatTime, round1 } from '../../lib/time.js';
import { useEditorPlayer } from '../../lib/useEditorPlayer.js';
import Timeline from './Timeline.jsx';
import FramePicker from './FramePicker.jsx';

const MIN_CLIP = 0.5; // seconds
const NUDGES = [-1, -0.1, 0.1, 1];

// Add / edit one clip: YouTube link -> pick START and END on the timeline
// -> optional portrait frame -> title + status -> Save clip.
// `video` = the clip being edited, or null for a new one.
export default function ClipEditor({ video, onDone }) {
  const [link, setLink] = useState(video ? `https://youtu.be/${video.youtube_id}` : '');
  const youtubeId = parseYouTubeId(link);

  const [start, setStart] = useState(video ? Number(video.start_seconds) : 0);
  const [end, setEnd] = useState(video ? Number(video.end_seconds) : null); // null = not set yet
  const [edge, setEdge] = useState('start'); // which end the buttons move
  const [previewing, setPreviewing] = useState(false);
  const [cropX, setCropX] = useState(video?.crop_x == null ? null : Number(video.crop_x));
  const [title, setTitle] = useState(video?.title ?? '');
  const [status, setStatus] = useState(video?.status ?? 'published');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const clipEnd = end ?? start + 10;
  const player = useEditorPlayer(youtubeId, start, previewing ? { start, end: clipEnd } : null);
  const { duration, time } = player;

  // New clip: once the video length is known, propose the first 10 s.
  useEffect(() => {
    if (end === null && duration) setEnd(round1(Math.min(start + 10, duration)));
  }, [end, duration, start]);

  // A different video = start over with the times.
  function changeLink(value) {
    setLink(value);
    setError('');
    if (parseYouTubeId(value) !== youtubeId) {
      setStart(0);
      setEnd(null);
      setPreviewing(false);
    }
  }

  // Move START or END, keeping START < END and both inside the video.
  function moveEdge(which, value) {
    const max = duration || Infinity;
    if (which === 'start') {
      const v = round1(Math.min(Math.max(0, value), clipEnd - MIN_CLIP));
      setStart(v);
      player.seek(v);
    } else {
      const v = round1(Math.max(Math.min(max, value), start + MIN_CLIP));
      setEnd(v);
      player.seek(Math.max(start, v - 1)); // show the last second before END
    }
  }

  function selectEdge(which) {
    setEdge(which);
    setPreviewing(false);
    player.seek(which === 'start' ? start : clipEnd);
  }

  function togglePreview() {
    if (previewing) {
      setPreviewing(false);
      return;
    }
    setPreviewing(true);
    player.seek(start);
    player.play();
  }

  async function save(e) {
    e.preventDefault();
    if (!youtubeId) return setError('Paste a valid YouTube link.');
    if (!title.trim()) return setError('Give the clip a title.');
    if (!(clipEnd - start >= MIN_CLIP)) return setError('END must be after START.');

    setSaving(true);
    const row = {
      title: title.trim(),
      source: 'youtube',
      youtube_id: youtubeId,
      start_seconds: start,
      end_seconds: clipEnd,
      crop_x: cropX,
      status,
    };
    const { error: err } = video
      ? await supabase.from('videos').update(row).eq('id', video.id)
      : await supabase.from('videos').insert(row);
    setSaving(false);
    if (err) return setError(err.message);
    onDone();
  }

  const value = edge === 'start' ? start : clipEnd;

  return (
    <form className="screen admin-editor" onSubmit={save}>
      <div className="admin-head">
        <button type="button" className="btn btn-ghost btn-small" onClick={onDone}>← Clips</button>
        <h1 className="h2">{video ? 'Edit clip' : 'New clip'}</h1>
      </div>

      <label className="field">
        <span className="field-label">YouTube link</span>
        <input
          className="input"
          type="url"
          inputMode="url"
          placeholder="https://youtube.com/watch?v=…"
          value={link}
          onChange={(e) => changeLink(e.target.value)}
        />
      </label>
      {link && !youtubeId && <p className="form-error">This is not a YouTube video link.</p>}

      {youtubeId && (
        <>
          {/* Video + timeline stay stuck at the top while the admin scrolls to the buttons */}
          <div className="editor-sticky">
          <div className="editor-video">
            <div ref={player.hostRef} className="yt-host" />
            <button type="button" className="video-tap" onClick={player.toggle} aria-label={player.playing ? 'Pause' : 'Play'} />
            {cropX !== null && <div className="crop-frame" style={{ '--crop-x': cropX }} />}
          </div>

          <div className="editor-time">
            <span>{formatTime(time)}</span>
            <span className="muted">{formatTime(duration)}</span>
          </div>
          <Timeline duration={duration} time={time} start={start} end={clipEnd} onSeek={(t) => { setPreviewing(false); player.seek(t); }} />
          </div>

          <div className="editor-controls">
            <button type="button" className="ctrl" onClick={player.toggle} disabled={!player.ready}>
              {player.playing ? 'Pause' : 'Play'}
            </button>
            <button type="button" className="ctrl" onClick={() => player.setSpeed(0.5)} aria-pressed={player.rate === 0.5}
              disabled={!player.rates.includes(0.5)}>0.5×</button>
            <button type="button" className="ctrl" onClick={player.toggleMute} disabled={!player.ready}>
              {player.muted ? 'Sound' : 'Mute'}
            </button>
            <button type="button" className="ctrl ctrl-wide" onClick={togglePreview} aria-pressed={previewing} disabled={!player.ready}>
              {previewing ? 'Stop preview' : 'Preview clip'}
            </button>
          </div>

          <div className="edge-tabs" role="tablist">
            {['start', 'end'].map((which) => (
              <button
                key={which}
                type="button"
                role="tab"
                aria-selected={edge === which}
                className={edge === which ? 'edge-tab is-active' : 'edge-tab'}
                onClick={() => selectEdge(which)}
              >
                <span className="edge-label">{which}</span>
                <span className="edge-value">{formatTime(which === 'start' ? start : clipEnd)}</span>
              </button>
            ))}
          </div>

          <input
            className="range"
            type="range"
            min={0}
            max={duration || clipEnd}
            step={0.1}
            value={value}
            onChange={(e) => moveEdge(edge, Number(e.target.value))}
            aria-label={`${edge} time`}
          />

          <div className="nudges">
            {NUDGES.slice(0, 2).map((n) => (
              <button key={n} type="button" className="ctrl" onClick={() => moveEdge(edge, value + n)}>{n}s</button>
            ))}
            <button type="button" className="ctrl ctrl-set" onClick={() => moveEdge(edge, time)} disabled={!player.ready}>
              Set = now
            </button>
            {NUDGES.slice(2).map((n) => (
              <button key={n} type="button" className="ctrl" onClick={() => moveEdge(edge, value + n)}>+{n}s</button>
            ))}
          </div>
          <p className="field-note">Clip length: {(clipEnd - start).toFixed(1)} s</p>

          <FramePicker value={cropX} onChange={setCropX} />
        </>
      )}

      <label className="field">
        <span className="field-label">Title (only admins see it)</span>
        <input className="input" type="text" maxLength={80} value={title} onChange={(e) => { setTitle(e.target.value); setError(''); }} />
      </label>

      <div>
        <span className="field-label">Status</span>
        <div className="tabs">
          <button type="button" className={status === 'published' ? 'tab is-active' : 'tab'} onClick={() => setStatus('published')}>Published</button>
          <button type="button" className={status === 'draft' ? 'tab is-active' : 'tab'} onClick={() => setStatus('draft')}>Draft</button>
        </div>
      </div>

      {error && <p className="form-error" role="alert">{error}</p>}

      <button type="submit" className="btn btn-red btn-block" disabled={saving}>
        {saving ? 'Saving…' : 'Save clip'}
      </button>
    </form>
  );
}
