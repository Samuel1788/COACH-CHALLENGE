import { Routes, Route, Navigate } from 'react-router-dom';
import TopBar from './components/TopBar.jsx';
import SetupNotice from './components/SetupNotice.jsx';
import Feed from './pages/Feed.jsx';
import Placeholder from './pages/Placeholder.jsx';
import Login from './pages/Login.jsx';
import Profile from './pages/Profile.jsx';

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
          {/* Built in step 7 */}
          <Route path="/admin" element={<Placeholder title="Admin" />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}
