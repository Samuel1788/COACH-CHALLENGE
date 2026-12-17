import { useNavigate } from 'react-router-dom';
import Popup from './Popup.jsx';

// Shown when a signed-out user taps FOUL / NO FOUL.
export default function LoginPrompt({ onClose }) {
  const navigate = useNavigate();
  const go = (mode) => navigate('/login', { state: { from: '/', mode } });

  return (
    <Popup title="Sign in to vote" tone="blue" onClose={onClose}>
      <p className="popup-text">Your call counts in the Fans or Referees stats.</p>
      <div className="btn-row">
        <button type="button" className="btn btn-ghost" onClick={() => go('signup')}>Create account</button>
        <button type="button" className="btn btn-blue" onClick={() => go('signin')}>Sign in</button>
      </div>
    </Popup>
  );
}
