import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Clock, CheckCircle, XCircle, Search, ArrowRight } from 'lucide-react';
import Navbar from '../components/Navbar';

const DEMO = [
  { id: 1, medicineName: 'Paracetamol', createdAt: new Date(Date.now() - 3600000),    responses: [{ status: 'available' }, { status: 'not_available' }] },
  { id: 2, medicineName: 'Amoxicillin',  createdAt: new Date(Date.now() - 86400000),  responses: [{ status: 'available' }] },
  { id: 3, medicineName: 'Dolo 650',    createdAt: new Date(Date.now() - 172800000), responses: [] },
];

const timeAgo = (d) => {
  const diff = Date.now() - d;
  if (diff < 3600000) return `${Math.round(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.round(diff / 3600000)}h ago`;
  return `${Math.round(diff / 86400000)}d ago`;
};

export default function UserDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const avail = DEMO.filter(r => r.responses.some(x => x.status === 'available')).length;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar />
      <div style={{ maxWidth: 680, margin: '0 auto', padding: '40px 24px' }}>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32, flexWrap: 'wrap', gap: 14 }}>
          <div>
            <h1 style={{ fontSize: 20, fontWeight: 700, letterSpacing: '-0.02em', color: 'var(--text)', marginBottom: 4 }}>
              {user?.name?.split(' ')[0] ?? 'Your'}'s history
            </h1>
            <p className="t-small t-muted">Your recent medicine searches</p>
          </div>
          <button className="btn btn-primary btn-sm" onClick={() => navigate('/search')}>
            <Search size={13} /> New search
          </button>
        </div>

        {/* Summary row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 1, background: 'var(--border)', border: '1px solid var(--border)', borderRadius: 14, overflow: 'hidden', marginBottom: 24 }}>
          {[
            { label: 'Searches', value: DEMO.length },
            { label: 'Found',    value: avail, color: 'var(--green-dark)' },
            { label: 'Avg. time', value: '32s' },
          ].map((s, i) => (
            <div key={i} style={{ background: 'var(--surface)', padding: '20px 16px', textAlign: 'center' }}>
              <div className="stat-num" style={{ fontSize: 24, color: s.color || 'var(--text)', marginBottom: 4 }}>{s.value}</div>
              <div className="t-label t-muted">{s.label}</div>
            </div>
          ))}
        </div>

        {/* History list */}
        <div style={{ marginBottom: 8 }}>
          <p className="t-label t-muted" style={{ marginBottom: 12 }}>Recent searches</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {DEMO.map((r, i) => {
              const a = r.responses.filter(x => x.status === 'available').length;
              const n = r.responses.filter(x => x.status === 'not_available').length;
              return (
                <motion.div
                  key={r.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.07, duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
                  className="card card-hover"
                  style={{ padding: '14px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}
                >
                  <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    <div style={{ width: 34, height: 34, borderRadius: 8, background: 'var(--navy-100)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <span style={{ fontSize: 15 }}>💊</span>
                    </div>
                    <div>
                      <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)', letterSpacing: '-0.01em', marginBottom: 2 }}>{r.medicineName}</p>
                      <p className="t-xs t-muted" style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                        <Clock size={10} /> {timeAgo(r.createdAt)}
                      </p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    {a > 0 && <span className="badge badge-green"><CheckCircle size={9} /> {a}</span>}
                    {n > 0 && <span className="badge badge-muted"><XCircle size={9} /> {n}</span>}
                    {r.responses.length === 0 && <span className="badge badge-muted">—</span>}
                    <ArrowRight size={13} color="var(--text-4)" />
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* CTA */}
        <div className="card" style={{ marginTop: 20, padding: '20px 22px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          <div>
            <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)', marginBottom: 2 }}>Need a medicine?</p>
            <p className="t-small t-muted">Search pharmacies near you in seconds.</p>
          </div>
          <button className="btn btn-primary btn-sm" onClick={() => navigate('/search')}>
            Search <ArrowRight size={12} />
          </button>
        </div>
      </div>
    </div>
  );
}
