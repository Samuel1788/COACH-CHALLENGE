import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { supabase } from '../lib/supabase.js';
import { useAuth } from '../lib/AuthContext.jsx';
import { useViewerTypes } from '../lib/viewerTypes.js';
import TypePicker from '../components/TypePicker.jsx';
import ChangePassword from '../components/ChangePassword.jsx';

// Profile: name, account type (Fan / Referee), number of votes,
// change password, sign out.
export default function Profile() {
  const { user, profile, loading, isAdmin, refreshProfile, signOut } = useAuth();
  const types = useViewerTypes();

  const [name, setName] = useState('');
  const [viewerType, setViewerType] = useState('fan');
  const [voted, setVoted] = useState(null);
  const [status, setStatus] = useState(''); // '', 'saving', 'saved', or an error text
  const [pwOpen, setPwOpen] = useState(false);

  // Fill the form when the profile arrives.
  useEffect(() => {
    if (profile) {
      setName(profile.display_name ?? '');
      setViewerType(profile.viewer_type);
    }
  }, [profile]);

  useEffect(() => {
    if (!supabase || !user) return;
    supabase.rpc('my_stats').then(({ data }) => setVoted(data?.voted ?? 0));
  }, [user]);

  if (loading) return <section className="screen screen-center"><p className="muted">Loading…</p></section>;
  if (!user) return <Navigate to="/login" replace state={{ from: '/profile' }} />;

  const changed = profile && (name.trim() !== (profile.display_name ?? '') || viewerType !== profile.viewer_type);

  async function save(e) {
    e.preventDefault();
    setStatus('saving');
    const { error } = await supabase
      .from('profiles')
      .update({ display_name: name.trim() || null, viewer_type: viewerType })
      .eq('id', user.id);
    if (error) {
      setStatus(error.message);
      return;
    }
    await refreshProfile();
    setStatus('saved');
  }

  return (
    <section className="screen screen-form">
      <div className="profile-head">
        <h1 className="h1">Profile</h1>
        <div className="stat-box">
          <span className="stat-number">{voted ?? '–'}</span>
          <span className="stat-label">Videos voted</span>
        </div>
      </div>
      <p className="muted profile-email">{user.email}</p>

      <form className="form" onSubmit={save}>
        <span className="field-label">I am a</span>
        <TypePicker types={types} value={viewerType} onChange={(v) => { setViewerType(v); setStatus(''); }} />
        <p className="field-note">Changing the type affects only your future votes.</p>

        <label className="field">
          <span className="field-label">Name</span>
          <input className="input" type="text" maxLength={40} value={name} onChange={(e) => { setName(e.target.value); setStatus(''); }} />
        </label>

        {status && status !== 'saving' && (
          <p className={status === 'saved' ? 'form-ok' : 'form-error'} role="status">
            {status === 'saved' ? 'Saved.' : status}
          </p>
        )}

        <button type="submit" className="btn btn-blue btn-block" disabled={!changed || status === 'saving'}>
          {status === 'saving' ? 'Saving…' : 'Save'}
        </button>
      </form>

      <div className="form-footer">
        {isAdmin && <Link to="/admin" className="btn btn-red btn-block">Admin</Link>}
        <div className="btn-row">
          <button type="button" className="btn btn-ghost" onClick={() => setPwOpen(true)}>Password</button>
          <button type="button" className="btn btn-ghost" onClick={signOut}>Sign out</button>
        </div>
      </div>

      {pwOpen && <ChangePassword onClose={() => setPwOpen(false)} />}
    </section>
  );
}
