import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import TopBar from './components/TopBar.jsx';
import SetupNotice from './components/SetupNotice.jsx';
import Feed from './pages/Feed.jsx';
import Login from './pages/Login.jsx';
import Profile from './pages/Profile.jsx';

// The admin area is downloaded only when someone opens it,
// so fans load a smaller app.
const Admin = lazy(() => import('./pages/Admin.jsx'));

export default function App() {
  return (
    <div className="app">
      <TopBar />
      <SetupNotice />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Feed />} />
          <Route path="/login" element={<Login />} />
          <Route path="/profile" element={<Profile />} />
          <Route
            path="/admin"
            element={
              <Suspense fallback={<section className="screen screen-center"><p className="muted">Loading…</p></section>}>
                <Admin />
              </Suspense>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}
