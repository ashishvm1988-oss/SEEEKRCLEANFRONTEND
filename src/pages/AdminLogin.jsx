import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminApi, setAdminToken, getAdminToken } from '../api/client';
import { ErrorBanner } from '../components/Feedback';

// Deliberately simple and separate from the regular Login page — this is
// an internal, unlinked route (no nav link anywhere) just for Ashish to
// check basic site stats. Not meant to be polished yet.
export default function AdminLogin() {
  const navigate = useNavigate();
  const [userName, setUserName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (getAdminToken()) {
    navigate('/admin', { replace: true });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await adminApi.login(userName.trim(), password);
      setAdminToken(res.token);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app-shell">
      <div className="screen" style={{ justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--accent)' }}>Seeekr admin</div>
          <p style={{ color: 'var(--text-muted)', fontSize: 14, marginTop: 6 }}>
            Internal use only
          </p>
        </div>

        <ErrorBanner message={error} />

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="user_name">Username</label>
            <input
              id="user_name"
              type="text"
              autoComplete="username"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button className="btn btn-primary btn-block" type="submit" disabled={loading}>
            {loading ? 'Logging in…' : 'Log in'}
          </button>
        </form>
      </div>
    </div>
  );
}
