import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminApi, getAdminToken, setAdminToken } from '../api/client';
import { ErrorBanner, Spinner, EmptyState } from '../components/Feedback';

const TYPE_LABEL = {
  signup: 'Signup',
  message: 'Message',
  booking: 'Booking',
};

// Deliberately simple — basic counts + a flat recent-activity feed, no
// charts or real-time updates yet. Can be polished later once the data
// shape is proven out.
export default function AdminActivity() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!getAdminToken()) {
      navigate('/admin/login', { replace: true });
      return;
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function load() {
    setError('');
    setLoading(true);
    try {
      const res = await adminApi.getActivity();
      setData(res);
    } catch (err) {
      if (err.status === 401) {
        setAdminToken(null);
        navigate('/admin/login', { replace: true });
        return;
      }
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleLogout() {
    setAdminToken(null);
    navigate('/admin/login', { replace: true });
  }

  return (
    <div className="app-shell">
      <div className="screen">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--accent)' }}>Seeekr admin</div>
          <button className="btn" onClick={handleLogout} style={{ fontSize: 13 }}>
            Log out
          </button>
        </div>

        <ErrorBanner message={error} />

        {loading && <Spinner />}

        {!loading && data && (
          <>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
                gap: 12,
                marginBottom: 24,
              }}
            >
              <StatTile label="Total users" value={data.counts.total_users} />
              <StatTile label="Customers" value={data.counts.total_customers} />
              <StatTile label="Providers" value={data.counts.total_providers} />
              <StatTile label="Signups today" value={data.counts.signups_today} />
              <StatTile label="Active today" value={data.counts.active_today} />
              <StatTile label="Returning users" value={data.counts.returning_users} />
              <StatTile label="Messages" value={data.counts.total_messages} />
              <StatTile label="Messages today" value={data.counts.messages_today} />
              <StatTile label="Bookings" value={data.counts.total_bookings} />
            </div>

            <div style={{ fontWeight: 700, marginBottom: 8 }}>Recent activity</div>

            {data.events.length === 0 && (
              <EmptyState glyph="📭" title="No activity yet" subtitle="Signups and messages will show up here." />
            )}

            {data.events.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {data.events.map((e, i) => (
                  <div
                    key={i}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: 12,
                      padding: '10px 12px',
                      borderRadius: 10,
                      background: 'var(--surface)',
                    }}
                  >
                    <div style={{ fontSize: 13 }}>
                      <span style={{ color: 'var(--text-muted)', marginRight: 8 }}>
                        {TYPE_LABEL[e.type] || e.type}
                      </span>
                      {e.summary}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                      {e.at ? new Date(e.at).toLocaleString() : ''}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function StatTile({ label, value }) {
  return (
    <div
      style={{
        padding: '14px 12px',
        borderRadius: 12,
        background: 'var(--surface)',
        textAlign: 'center',
      }}
    >
      <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--accent)' }}>{value ?? 0}</div>
      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{label}</div>
    </div>
  );
}
