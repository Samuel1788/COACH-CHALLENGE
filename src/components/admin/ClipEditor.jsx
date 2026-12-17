import { useEffect, useRef, useState } from 'react';
import { supabase } from '../../lib/supabase.js';
import { parseYouTubeId } from '../../lib/youtube.js';
import { formatTime, round1 } from '../../lib/time.js';
import { useEditorPlayer } from '../../lib/useEditorPlayer.js';
import Timeline from './Timeline.jsx';
import FramePicker, { FRAME_W } from './FramePicker.jsx';

const MIN_CLIP = 0.5; // seconds
const NUDGES = [-1, -0.1, 0.1, 1];

// Add / edit one clip on ONE screen (no scrolling):
// YouTube link -> drag the red START / END on the bar (fine tune with the
// buttons) -> optional portrait frame (drag it on the video) -> title,
// status -> Save. `video` = the clip being edited, or null for a new one.
export default function ClipEditor({ video, onDone }) {
  const [link, setLink] = useState(video ? `https://youtu.be/${video.youtube_id}` : '');
  const youtubeId = parseYouTubeId(link);

  const [start, setStart] = useState(video ? Number(video.start_seconds) : 0);
  const [end, setEnd] = useState(video ? Number(video.end_seconds) : null); // null = end of the video
  const [cropX, setCropX] = useState(video?.crop_x == null ? null : Number(video.crop_x));
  const [title, setTitle] = useState(video?.title ?? '');
  const [status, setStatus] = useState(video?.status ?? 'published');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const tapRef = useRef(null); // finger on the video: tap = play/pause, drag = move frame

  const player = useEditorPlayer(youtubeId, start);
  const { duration, time } = player;
  const clipEnd = end ?? (duration || start + 10);

  // New clip: START at the beginning, END at the end of the video.
  useEffect(() => {
    if (end === null && duration) setEnd(round1(duration));
  }, [end, duration]);

  // A different video = start over with the times.
  function changeLink(value) {
    setLink(value);
    setError('');
    if (parseYouTubeId(value) !== youtubeId) {
      setStart(0);
      setEnd(null);
    }
  }

  // how: 'drag' (finger moving), 'drop' (finger lifted), 'tap' (a button)
  function moveEdge(which, value, how = 'tap') {
    const v = which === 'start'
      ? round1(Math.min(Math.max(0, value), clipEnd - MIN_CLIP))
      : round1(Math.max(Math.min(duration || Infinity, value), start + MIN_CLIP));
    if (which === 'start') setStart(v);
    else setEnd(v);
    if (how === 'drag') player.scrub(v);
    else if (how === 'drop') player.endScrub(v);
    else player.seek(v);
  }

  // Finger on the video: a tap plays / pauses; with the portrait frame on,
  // a sideways drag moves the frame under the finger.
  function videoDown(e) {
    tapRef.current = { x: e.clientX, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function videoMove(e) {
    const tap = tapRef.current;
    if (!tap || cropX === null) return;
    if (Math.abs(e.clientX - tap.x) > 6) tap.moved = true;
    if (!tap.moved) return;
    const box = e.currentTarget.getBoundingClientRect();
    const centre = (e.clientX - box.left) / box.width;
    const x = (centre - FRAME_W / 2) / (1 - FRAME_W);
    setCropX(Math.round(Math.min(1, Math.max(0, x)) * 100) / 100);
  }

  function videoUp() {
    const tap = tapRef.current;
    tapRef.current = null;
    if (tap && !tap.moved) player.toggle();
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

  return (
    <form className="admin-editor" onSubmit={save}>
      <div className="editor-top">
        <button type="button" className="ctrl" onClick={onDone}>← Clips</button>
        <input
          className="input input-small"
          type="url"
          inputMode="url"
          placeholder="Paste YouTube link"
          aria-label="YouTube link"
          value={link}
          onChange={(e) => changeLink(e.target.value)}
        />
      </div>

      <div className="editor-video">
        {youtubeId ? (
          <>
            <div ref={player.hostRef} className="yt-host" />
            {cropX !== null && (
              <div className="crop-frame" style={{ '--crop-x': cropX }}>
                <span className="crop-hint">⟷</span>
              </div>
            )}
            <button
              type="button"
              className={cropX !== null ? 'video-tap is-frame' : 'video-tap'}
              onPointerDown={videoDown}
              onPointerMove={videoMove}
              onPointerUp={videoUp}
              onPointerCancel={() => { tapRef.current = null; }}
              aria-label={player.playing ? 'Pause' : 'Play'}
            />
          </>
        ) : (
          <p className="editor-empty">{link ? 'This is not a YouTube video link.' : 'Paste a YouTube link above.'}</p>
        )}
      </div>

      <div className="editor-time">
        <span>{formatTime(time)}</span>
        <span className="muted">{formatTime(duration)}</span>
      </div>
      <Timeline
        duration={duration}
        time={time}
        start={start}
        end={clipEnd}
        onScrub={player.scrub}
        onScrubEnd={player.endScrub}
        onEdge={(which, t) => moveEdge(which, t, 'drag')}
        onEdgeEnd={(which, t) => moveEdge(which, t, 'drop')}
      />

      {['start', 'end'].map((which) => {
        const value = which === 'start' ? start : clipEnd;
        return (
          <div key={which} className="edge-row">
            {NUDGES.slice(0, 2).map((n) => (
              <button key={n} type="button" className="ctrl" onClick={() => moveEdge(which, value + n)} disabled={!player.ready}>{n}s</button>
            ))}
            <button type="button" className="edge-value" onClick={() => player.seek(value)} disabled={!player.ready}>
              <small>{which}</small> {formatTime(value)}
            </button>
            {NUDGES.slice(2).map((n) => (
              <button key={n} type="button" className="ctrl" onClick={() => moveEdge(which, value + n)} disabled={!player.ready}>+{n}s</button>
            ))}
          </div>
        );
      })}

      <div className="editor-controls">
        <button type="button" className="ctrl" onClick={player.toggle} disabled={!player.ready}>
          {player.playing ? 'Pause' : 'Play'}
        </button>
        <button type="button" className="ctrl" onClick={() => player.setSpeed(0.5)} aria-pressed={player.rate === 0.5}
          disabled={!player.rates.includes(0.5)}>0.5×</button>
        <button type="button" className="ctrl" onClick={player.toggleMute} disabled={!player.ready}>
          {player.muted ? 'Sound' : 'Mute'}
        </button>
        <span className="clip-length" title="Clip length">
          {clipEnd - start < 60 ? `${(clipEnd - start).toFixed(1)} s` : formatTime(clipEnd - start)}
        </span>
      </div>

      <FramePicker value={cropX} onChange={setCropX} />

      <div className="editor-title">
        <input
          className="input input-small"
          type="text"
          maxLength={80}
          placeholder="Title (only admins see it)"
          aria-label="Title"
          value={title}
          onChange={(e) => { setTitle(e.target.value); setError(''); }}
        />
        <button
          type="button"
          className={status === 'published' ? 'ctrl status-btn is-published' : 'ctrl status-btn'}
          onClick={() => setStatus(status === 'published' ? 'draft' : 'published')}
          aria-label="Status – tap to change"
        >
          {status}
        </button>
      </div>

      {error && <p className="form-error" role="alert">{error}</p>}

      <button type="submit" className="btn btn-red btn-block btn-save" disabled={saving}>
        {saving ? 'Saving…' : 'Save clip'}
      </button>
    </form>
  );
}
