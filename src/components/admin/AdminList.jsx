import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase.js';
import { formatTime } from '../../lib/time.js';
import { percents } from '../../lib/percents.js';
import { thumbnailUrl } from '../../lib/youtube.js';
import { useAuth } from '../../lib/AuthContext.jsx';
import Popup from '../Popup.jsx';

// All clips (drafts too) with their votes: edit, publish / hide, delete.
export default function AdminList({ onNew, onEdit }) {
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const [videos, setVideos] = useState(null);
  const [stats, setStats] = useState({});
  const [error, setError] = useState('');
  const [toDelete, setToDelete] = useState(null);

  const load = useCallback(async () => {
    const [list, counts] = await Promise.all([
      supabase.from('videos').select('*').order('created_at', { ascending: false }),
      supabase.rpc('admin_video_stats'),
    ]);
    if (list.error || counts.error) setError((list.error ?? counts.error).message);
    setVideos(list.data ?? []);
    setStats(Object.fromEntries((counts.data ?? []).map((s) => [s.video_id, s])));
  }, []);

  useEffect(() => { load(); }, [load]);

  async function toggleStatus(video) {
    const status = video.status === 'published' ? 'draft' : 'published';
    const { error: err } = await supabase.from('videos').update({ status }).eq('id', video.id);
    if (err) setError(err.message);
    load();
  }

  async function remove() {
    const { error: err } = await supabase.from('videos').delete().eq('id', toDelete.id);
    if (err) setError(err.message);
    setToDelete(null);
    load();
  }

  return (
    <section className="screen admin-list">
      <div className="admin-head">
        <Link to="/" className="btn btn-ghost btn-small">← Feed</Link>
        <h1 className="h2">Clips</h1>
        <button type="button" className="btn btn-red btn-small" onClick={onNew}>+ New</button>
      </div>

      {error && <p className="form-error" role="alert">{error}</p>}
      {videos === null && <p className="muted">Loading…</p>}
      {videos?.length === 0 && <p className="muted">No clips yet. Add the first one.</p>}

      <ul className="clip-list">
        {videos?.map((video) => (
          <li key={video.id} className="clip-item">
            <img className="clip-thumb" src={thumbnailUrl(video.youtube_id, 'mq')} alt="" loading="lazy" />
            <div className="clip-info">
              <strong className="clip-title">{video.title}</strong>
              <span className="clip-meta">
                <span className={video.status === 'published' ? 'tag tag-blue' : 'tag'}>{video.status}</span>
                {formatTime(video.start_seconds)}–{formatTime(video.end_seconds)}
                {video.crop_x !== null && ' · frame'}
              </span>
              <span className="clip-meta">{votesText(stats[video.id])}</span>
            </div>
            <div className="clip-actions">
              <button type="button" className="ctrl" onClick={() => onEdit(video)}>Edit</button>
              <button type="button" className="ctrl" onClick={() => toggleStatus(video)}>
                {video.status === 'published' ? 'Hide' : 'Publish'}
              </button>
              <button type="button" className="ctrl ctrl-danger" onClick={() => setToDelete(video)}>Delete</button>
            </div>
          </li>
        ))}
      </ul>

      {/* The A icon leads here, so the admin signs out here (or in Profile). */}
      <div className="admin-footer">
        <Link to="/profile" className="btn btn-ghost btn-small">Profile</Link>
        <button type="button" className="btn btn-ghost btn-small" onClick={() => { navigate('/'); signOut(); }}>Sign out</button>
      </div>

      {toDelete && (
        <Popup title="Delete clip?" tone="red" onClose={() => setToDelete(null)}>
          <p className="popup-text">“{toDelete.title}” and all its votes will be deleted for good.</p>
          <div className="btn-row">
            <button type="button" className="btn btn-ghost" onClick={() => setToDelete(null)}>Cancel</button>
            <button type="button" className="btn btn-red" onClick={remove}>Delete</button>
          </div>
        </Popup>
      )}
    </section>
  );
}

function votesText(s) {
  const total = Number(s?.total ?? 0);
  if (!total) return 'No votes yet';
  const p = percents(s);
  return `${total} ${total === 1 ? 'vote' : 'votes'} · Foul ${p.foul}% · No foul ${p.noFoul}%`;
}
