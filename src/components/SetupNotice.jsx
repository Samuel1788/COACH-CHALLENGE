import { useState } from 'react';
import { isSupabaseConfigured } from '../lib/supabase.js';
import Popup from './Popup.jsx';

// Shown to everyone when the app has no database connection
// (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY were not set at build time).
// Users get a plain message; the technical hint appears only in `npm run dev`.
export default function SetupNotice() {
  const [open, setOpen] = useState(true);
  if (isSupabaseConfigured || !open) return null;

  const close = () => setOpen(false);
  return (
    <Popup title="Database not connected" onClose={close}>
      <p className="popup-text">
        Voting is not available right now. Please try again later.
      </p>
      {import.meta.env.DEV && (
        <p className="popup-hint">
          Dev: copy <code>.env.example</code> to <code>.env.local</code> and fill in the Supabase keys.
        </p>
      )}
      <button type="button" className="btn btn-blue" onClick={close}>OK</button>
    </Popup>
  );
}
