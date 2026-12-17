import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../lib/AuthContext.jsx';
import AdminList from '../components/admin/AdminList.jsx';
import ClipEditor from '../components/admin/ClipEditor.jsx';

// Admin: list of clips <-> clip editor. Hiding this page is only comfort –
// the real protection is RLS in the database (only admins may write videos).
export default function Admin() {
  const { user, loading, isAdmin } = useAuth();
  const [editing, setEditing] = useState(undefined); // undefined = list, null = new clip, object = edit

  if (loading) return <section className="screen screen-center"><p className="muted">Loading…</p></section>;
  if (!user) return <Navigate to="/login" replace state={{ from: '/admin' }} />;
  if (!isAdmin) {
    return (
      <section className="screen screen-center">
        <h1 className="h1">Admins only</h1>
        <Link to="/" className="btn btn-blue">Back to feed</Link>
      </section>
    );
  }

  if (editing !== undefined) {
    return <ClipEditor key={editing?.id ?? 'new'} video={editing} onDone={() => setEditing(undefined)} />;
  }
  return <AdminList onNew={() => setEditing(null)} onEdit={setEditing} />;
}
