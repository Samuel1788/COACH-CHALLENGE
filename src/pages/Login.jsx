import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase.js';
import { useAuth } from '../lib/AuthContext.jsx';
import { useViewerTypes } from '../lib/viewerTypes.js';
import TypePicker from '../components/TypePicker.jsx';
import Popup from '../components/Popup.jsx';

// One screen for both "Sign in" and "Create account" (tabs on top).
export default function Login() {
  const { user } = useAuth();
  const types = useViewerTypes();
  const navigate = useNavigate();
  const location = useLocation();
  const backTo = location.state?.from ?? '/';

  const [mode, setMode] = useState(location.state?.mode ?? 'signin'); // 'signin' | 'signup'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [viewerType, setViewerType] = useState('fan');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [checkEmail, setCheckEmail] = useState(false);

  if (user && !checkEmail) return <Navigate to={backTo} replace />;

  const isSignup = mode === 'signup';

  async function handleSubmit(e) {
    e.preventDefault();
    if (!supabase) {
      setError('The app is not connected to the database.');
      return;
    }
    setBusy(true);
    setError('');

    const result = isSignup
      ? await supabase.auth.signUp({
          email,
          password,
          options: {
            // Read by the database trigger that creates the profile.
            data: { display_name: name.trim(), viewer_type: viewerType },
            emailRedirectTo: window.location.origin + window.location.pathname,
          },
        })
      : await supabase.auth.signInWithPassword({ email, password });

    setBusy(false);

    if (result.error) {
      setError(friendlyError(result.error.message));
      return;
    }
    // Sign-up with "Confirm email" turned on returns no session yet.
    if (isSignup && !result.data.session) {
      setCheckEmail(true);
      return;
    }
    navigate(backTo, { replace: true });
  }

  function switchMode(next) {
    setMode(next);
    setError('');
  }

  return (
    <section className="screen screen-form">
      <div className="tabs" role="tablist">
        <button type="button" role="tab" aria-selected={!isSignup} className={`tab${!isSignup ? ' is-active' : ''}`} onClick={() => switchMode('signin')}>
          Sign in
        </button>
        <button type="button" role="tab" aria-selected={isSignup} className={`tab${isSignup ? ' is-active' : ''}`} onClick={() => switchMode('signup')}>
          Create account
        </button>
      </div>

      <form className="form" onSubmit={handleSubmit}>
        {isSignup && (
          <>
            <span className="field-label">I am a</span>
            <TypePicker types={types} value={viewerType} onChange={setViewerType} />

            <label className="field">
              <span className="field-label">Name</span>
              <input className="input" type="text" autoComplete="nickname" maxLength={40} value={name} onChange={(e) => setName(e.target.value)} placeholder="Optional" />
            </label>
          </>
        )}

        <label className="field">
          <span className="field-label">E-mail</span>
          <input className="input" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>

        <label className="field">
          <span className="field-label">Password</span>
          <input
            className="input"
            type="password"
            autoComplete={isSignup ? 'new-password' : 'current-password'}
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={isSignup ? 'At least 6 characters' : ''}
          />
        </label>

        {error && <p className="form-error" role="alert">{error}</p>}

        <button type="submit" className="btn btn-blue btn-block" disabled={busy}>
          {busy ? 'Please wait…' : isSignup ? 'Create account' : 'Sign in'}
        </button>
      </form>

      {checkEmail && (
        <Popup title="Check your e-mail" tone="blue" onClose={() => setCheckEmail(false)}>
          <p className="popup-text">
            We sent a confirmation link to <strong>{email}</strong>. Open it, then sign in.
          </p>
          <button type="button" className="btn btn-blue" onClick={() => { setCheckEmail(false); switchMode('signin'); }}>
            OK
          </button>
        </Popup>
      )}
    </section>
  );
}

// Turn Supabase error texts into short, clear messages.
function friendlyError(message) {
  const m = message.toLowerCase();
  if (m.includes('invalid login credentials')) return 'Wrong e-mail or password.';
  if (m.includes('already registered')) return 'This e-mail already has an account. Sign in instead.';
  if (m.includes('email not confirmed')) return 'Please confirm your e-mail first (check your inbox).';
  if (m.includes('password')) return message;
  if (m.includes('rate limit')) return 'Too many attempts. Please wait a minute and try again.';
  return message;
}
