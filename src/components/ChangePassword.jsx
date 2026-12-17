import { useState } from 'react';
import { supabase } from '../lib/supabase.js';
import Popup from './Popup.jsx';

// "Change password" pop-up used on the profile screen.
export default function ChangePassword({ onClose }) {
  const [password, setPassword] = useState('');
  const [repeat, setRepeat] = useState('');
  const [status, setStatus] = useState(''); // '', 'saving', 'saved', or an error text

  async function save(e) {
    e.preventDefault();
    if (password !== repeat) {
      setStatus('Passwords do not match.');
      return;
    }
    setStatus('saving');
    const { error } = await supabase.auth.updateUser({ password });
    setStatus(error ? error.message : 'saved');
  }

  if (status === 'saved') {
    return (
      <Popup title="Password changed" tone="blue" onClose={onClose}>
        <p className="popup-text">Use the new password next time you sign in.</p>
        <button type="button" className="btn btn-blue" onClick={onClose}>OK</button>
      </Popup>
    );
  }

  return (
    <Popup title="Change password" tone="blue" onClose={onClose}>
      <form className="form" onSubmit={save}>
        <input className="input" type="password" autoComplete="new-password" required minLength={6}
          placeholder="New password (min. 6)" value={password} onChange={(e) => setPassword(e.target.value)} />
        <input className="input" type="password" autoComplete="new-password" required minLength={6}
          placeholder="Repeat new password" value={repeat} onChange={(e) => setRepeat(e.target.value)} />
        {status && status !== 'saving' && <p className="form-error" role="alert">{status}</p>}
        <div className="btn-row">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-blue" disabled={status === 'saving'}>
            {status === 'saving' ? 'Saving…' : 'Save'}
          </button>
        </div>
      </form>
    </Popup>
  );
}
