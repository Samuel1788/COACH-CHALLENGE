import { Link } from 'react-router-dom';
import { useAuth } from '../lib/AuthContext.jsx';
import { isRefereeType, useViewerTypes } from '../lib/viewerTypes.js';
import { UserIcon, WhistleIcon } from './icons.jsx';

// Full-blue top bar: logo + name on the left, account button on the right.
// The account icon shows who is signed in:
//   admin          -> red "A"   (opens the admin area)
//   referee        -> whistle   (opens the profile)
//   fan            -> person    (opens the profile)
//   signed out     -> person    (opens sign in)
export default function TopBar() {
  const { user, profile, isAdmin } = useAuth();
  const types = useViewerTypes();

  let to = '/login';
  let label = 'Sign in';
  let icon = <UserIcon />;

  if (user) {
    to = '/profile';
    label = 'Profile';
    if (isAdmin) {
      to = '/admin';
      label = 'Admin';
      icon = <span className="icon-letter">A</span>;
    } else if (profile && isRefereeType(types, profile.viewer_type)) {
      icon = <WhistleIcon />;
    }
  }

  return (
    <header className="topbar">
      <Link to="/" className="topbar-brand" aria-label="Coach Challenge – home">
        <img src="./logo.png" alt="" className="topbar-logo" />
        <span className="topbar-name">Coach Challenge</span>
      </Link>
      <Link to={to} className={`icon-btn${isAdmin ? ' icon-btn-admin' : ''}`} aria-label={label}>
        {icon}
      </Link>
    </header>
  );
}
