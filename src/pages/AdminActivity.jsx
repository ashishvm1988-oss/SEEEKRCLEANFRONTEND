import { useEffect, useMemo, useState } from 'react';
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
  // Clicking a stat tile that corresponds to an event type (bookings,
  // messages, signups) filters the feed below to just that type, so
  // "what have people booked" is one click away instead of scrolling
  // through everything. No backend change needed — the feed already
  // carries full event details, this just filters client-side.
  const [filter, setFilter] = useState(null);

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

  // Tile clicks only ever narrow the feed to that type — they never clear
  // the filter on a second click. Clicking "Messages" again while already
  // filtered to messages used to reset to the combined feed (signups +
  // messages + bookings), which reads as "the messages filter is now
  // showing signups" since whichever type has the most recent entries
  // dominates the top of that list. "Show all" is the one and only way
  // back to the combined view now, so there's no ambiguity.
  function applyFilter(type) {
    setFilter(type);
  }

  const visibleEvents = useMemo(() => {
    if (!data) return [];
    return filter ? data.events.filter(e => e.type === filter) : data.events;
  }, [data, filter]);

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
              <StatTile
                label="Signups today"
                value={data.counts.signups_today}
                active={filter === 'signup'}
                onClick={() => applyFilter('signup')}
              />
              <StatTile label="Active today" value={data.counts.active_today} />
              <StatTile label="Returning users" value={data.counts.returning_users} />
              <StatTile
                label="Messages"
                value={data.counts.total_messages}
                active={filter === 'message'}
                onClick={() => applyFilter('message')}
              />
              <StatTile
                label="Messages today"
                value={data.counts.messages_today}
                active={filter === 'message'}
                onClick={() => applyFilter('message')}
              />
              <StatTile
                label="Bookings"
                value={data.counts.total_bookings}
                active={filter === 'booking'}
                onClick={() => applyFilter('booking')}
              />
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 8,
              }}
            >
              <div style={{ fontWeight: 700 }}>
                {filter ? `Recent activity — ${TYPE_LABEL[filter].toLowerCase()}s only` : 'Recent activity'}
              </div>
              {filter && (
                <button
                  className="btn"
                  onClick={() => setFilter(null)}
                  style={{ fontSize: 12, padding: '4px 10px' }}
                >
                  Show all
                </button>
              )}
            </div>

            {visibleEvents.length === 0 && (
              <EmptyState
                glyph="📭"
                title={filter ? `No ${filter}s yet` : 'No activity yet'}
                subtitle="Signups, messages and bookings will show up here."
              />
            )}

            {visibleEvents.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {visibleEvents.map((e, i) => (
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

function StatTile({ label, value, onClick, active }) {
  const clickable = typeof onClick === 'function';
  return (
    <div
      onClick={onClick}
      style={{
        padding: '14px 12px',
        borderRadius: 12,
        background: active ? 'var(--accent-soft)' : 'var(--surface)',
        border: active ? '1px solid var(--accent)' : '1px solid transparent',
        textAlign: 'center',
        cursor: clickable ? 'pointer' : 'default',
      }}
    >
      <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--accent)' }}>{value ?? 0}</div>
      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{label}</div>
    </div>
  );
}
