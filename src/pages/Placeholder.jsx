import { Link } from 'react-router-dom';

// Temporary screen for routes that are built in later steps.
export default function Placeholder({ title }) {
  return (
    <section className="screen screen-center">
      <h1 className="h1">{title}</h1>
      <p className="muted">Coming soon.</p>
      <Link to="/" className="btn btn-blue">Back to feed</Link>
      <Link to="/profile" className="btn btn-ghost">Profile</Link>
    </section>
  );
}
