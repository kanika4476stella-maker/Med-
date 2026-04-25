import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, MapPin, Zap, ArrowRight, Shield, 
  Users, Activity, Store, CheckCircle2, 
  Package, TrendingUp, Clock, MousePointer2,
  Navigation, ChevronRight
} from 'lucide-react';

// ── Components ──────────────────────────────────────────────

const MockUIPreview = () => {
  return (
    <div className="mock-ui-container" style={{ position: 'relative', width: '100%', height: 480, overflow: 'visible' }}>
      {/* Background Map Placeholder */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1 }}
        style={{ 
          width: '100%', height: '100%', 
          background: 'url("https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?auto=format&fit=crop&q=80&w=1000") center/cover',
          borderRadius: 24, boxShadow: 'var(--shadow-xl)', overflow: 'hidden', filter: 'grayscale(0.2) contrast(1.1)'
        }}
      >
        <div style={{ position: 'absolute', inset: 0, background: 'rgba(59, 130, 246, 0.1)' }} />
      </motion.div>

      {/* Floating Pharmacy Pins */}
      {[
        { top: '30%', left: '40%' },
        { top: '60%', left: '25%' },
        { top: '45%', left: '70%' },
      ].map((pos, i) => (
        <motion.div
          key={i}
          initial={{ y: 0 }}
          animate={{ y: [-5, 5, -5] }}
          transition={{ duration: 3, repeat: Infinity, delay: i * 0.5 }}
          style={{ position: 'absolute', ...pos, zIndex: 10 }}
        >
          <div style={{ padding: 8, background: 'var(--blue)', borderRadius: '50%', border: '3px solid #fff', boxShadow: 'var(--shadow-lg)' }}>
            <Navigation size={18} color="#fff" fill="#fff" />
          </div>
        </motion.div>
      ))}

      {/* Result Card 1 */}
      <motion.div 
        initial={{ x: 50, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ delay: 0.4, duration: 0.6 }}
        className="glass"
        style={{ 
          position: 'absolute', top: 40, right: -40, width: 220, padding: 16, 
          borderRadius: 18, zIndex: 20
        }}
      >
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 12 }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--green-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <CheckCircle2 size={18} className="t-green" />
          </div>
          <div>
            <div className="t-xs t-muted">In Stock</div>
            <div className="t-xs font-bold">Apollo Pharmacy</div>
          </div>
        </div>
        <div className="t-xs t-muted" style={{ marginBottom: 4 }}>Paracetamol 650mg</div>
        <div className="badge badge-green">High Availability</div>
      </motion.div>

      {/* Result Card 2 */}
      <motion.div 
        initial={{ x: -50, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ delay: 0.6, duration: 0.6 }}
        className="glass"
        style={{ 
          position: 'absolute', bottom: 40, left: -40, width: 220, padding: 16, 
          borderRadius: 18, zIndex: 20
        }}
      >
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 12 }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--amber-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Clock size={18} style={{ color: '#92400E' }} />
          </div>
          <div>
            <div className="t-xs t-muted">Low Stock</div>
            <div className="t-xs font-bold">MedPlus Health</div>
          </div>
        </div>
        <div className="t-xs t-muted" style={{ marginBottom: 4 }}>Insulin Glargine</div>
        <div className="badge badge-amber">2 Units Left</div>
      </motion.div>
    </div>
  );
};

const HeroSearchBar = () => {
  const [text, setText] = useState('');
  const navigate = useNavigate();
  const placeholders = ['Paracetamol...', 'Insulin...', 'Metformin...', 'Amoxicillin...'];
  const [placeholderIdx, setPlaceholderIdx] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setPlaceholderIdx((prev) => (prev + 1) % placeholders.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const onSearch = (e) => {
    e.preventDefault();
    if (text.trim()) {
      navigate(`/search?q=${encodeURIComponent(text.trim())}`);
    } else {
      navigate('/search');
    }
  };

  return (
    <form onSubmit={onSearch} className="search-wrap" style={{ padding: '8px 8px 8px 16px', maxWidth: 480, border: '1px solid var(--border-dark)', background: '#fff' }}>
      <Search size={20} className="t-muted" style={{ marginRight: 12 }} />
      <input 
        type="text" 
        id="hero-search-input"
        placeholder={`Search like ${placeholders[placeholderIdx]}`}
        value={text}
        onChange={(e) => setText(e.target.value)}
        style={{ fontSize: 16 }}
      />
      <button type="submit" className="btn btn-primary" style={{ padding: '10px 16px' }}>
        Search
      </button>
    </form>
  );
};


// ── Main Page ────────────────────────────────────────────────

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="bg-mesh" style={{ minHeight: '100vh' }}>
      {/* Blur Blobs */}
      <div className="blur-blob" style={{ top: '-100px', left: '-100px' }} />
      <div className="blur-blob" style={{ bottom: '-100px', right: '-100px', background: 'radial-gradient(circle, rgba(167, 139, 250, 0.1) 0%, transparent 70%)' }} />

      {/* Top Nav */}
      <nav className="navbar">
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="logo-mark"><Activity size={18} color="#fff" /></div>
            <span style={{ fontSize: 18, fontWeight: 800, letterSpacing: '-0.02em' }}>Medखोज</span>
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            <button className="btn btn-ghost" onClick={() => navigate('/auth?type=user')}>Log in</button>
            <button className="btn btn-primary" onClick={() => navigate('/auth?type=user')}>Join as Patient</button>
          </div>
        </div>
      </nav>

      {/* 1. Hero Section */}
      <section className="section" style={{ paddingTop: 80 }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 60, alignItems: 'center' }} className="hero-grid">
            
            {/* Left Col */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div style={{ marginBottom: 24 }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '5px 14px', background: 'rgba(34, 197, 94, 0.1)', border: '1px solid rgba(34, 197, 94, 0.2)', borderRadius: 20 }}>
                  <span className="dot dot-green" style={{ width: 8, height: 8, animation: 'pulse 2s infinite' }} />
                  <span className="t-xs t-green font-bold uppercase tracking-wider">Live Availability Tracking</span>
                </div>
              </div>

              <h1 className="t-hero" style={{ marginBottom: 24 }}>
                Sehat, <br />
                <span style={{ 
                  background: 'linear-gradient(90deg, var(--blue), #a78bfa)', 
                  WebkitBackgroundClip: 'text', 
                  WebkitTextFillColor: 'transparent',
                  display: 'inline-block'
                }}>bina delay ke.</span>
              </h1>

              <p className="t-body t-muted" style={{ fontSize: 18, marginBottom: 40, maxWidth: 480 }}>
                Stop calling dozens of pharmacies. Medखोज scans real-time inventory across all nearby stores to get you the medicine you need, when you need it.
              </p>

              <div style={{ marginBottom: 48 }}>
                <HeroSearchBar />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
                <button 
                  className="btn btn-primary btn-lg" 
                  style={{ gap: 10, boxShadow: '0 10px 20px -10px var(--navy)' }}
                  onClick={() => document.getElementById('hero-search-input')?.focus()}
                >
                  Search Medicine Free <ArrowRight size={18} />
                </button>
                <button 
                  className="btn btn-outline btn-lg" 
                  style={{ border: 'none', background: 'transparent', padding: 0 }}
                  onClick={() => navigate('/auth?type=store')}
                >
                  Register Pharmacy <ChevronRight size={18} />
                </button>
              </div>

            </motion.div>

            {/* Right Col - Mock UI */}
            <div style={{ position: 'relative' }}>
              <MockUIPreview />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Trust Section */}
      <section className="section-sm" style={{ borderTop: '1px solid var(--border)', background: 'rgba(255,255,255,0.3)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 40 }}>
            <p className="t-label t-muted" style={{ marginBottom: 20 }}>Trusted by 50,000+ patients & 200+ healthcare providers</p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 40, opacity: 0.5, filter: 'grayscale(1)' }}>
              {/* Mock logos */}
              {['HealthFirst', 'MedCore', 'Vitas', 'OmniCare', 'RedCross'].map(name => (
                <span key={name} style={{ fontWeight: 800, fontSize: 18 }}>{name}</span>
              ))}
            </div>
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24 }}>
            <div className="card glass" style={{ padding: 24 }}>
              <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
                <img src="https://i.pravatar.cc/150?u=1" alt="User" style={{ width: 48, height: 48, borderRadius: '50%' }} />
                <div>
                  <div className="font-bold">Sarah Jenkins</div>
                  <div className="t-xs t-muted">Verified Patient</div>
                </div>
              </div>
              <p className="t-small t-muted">"I needed insulin urgently late at night. Medखोज helped me find a 24/7 store 2km away in under a minute."</p>
            </div>
            <div className="card glass" style={{ padding: 24 }}>
              <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
                <img src="https://i.pravatar.cc/150?u=2" alt="User" style={{ width: 48, height: 48, borderRadius: '50%' }} />
                <div>
                  <div className="font-bold">Dr. Michael Chen</div>
                  <div className="t-xs t-muted">Pharmacy Owner</div>
                </div>
              </div>
              <p className="t-small t-muted">"Joining Medखोज increased our sales by 30% by connecting us with patients who were looking for specific stocks."</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. How it Works */}
      <section className="section">
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 60 }}>
            <p className="t-label t-blue">Process</p>
            <h2 className="t-title">Medicine finding made effortless.</h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 32, position: 'relative' }}>
            {/* Connecting line (desktop) */}
            <div style={{ position: 'absolute', top: 40, left: '15%', right: '15%', height: 2, background: 'var(--border)', zIndex: 0 }} />
            
            {[
              { icon: <Search size={24} />, title: 'Search medicine', desc: 'Type the name of the medicine and set your location.' },
              { icon: <Store size={24} />, title: 'View pharmacies', desc: 'See real-time stock levels at pharmacies within a 5km radius.' },
              { icon: <MousePointer2 size={24} />, title: 'Get it instantly', desc: 'Get directions or call the store to reserve your medicine.' },
            ].map((step, i) => (
              <motion.div 
                key={i}
                whileHover={{ y: -5 }}
                style={{ textAlign: 'center', position: 'relative', zIndex: 1 }}
              >
                <div style={{ 
                  width: 80, height: 80, borderRadius: '50%', background: 'var(--surface)', 
                  border: '2px solid var(--border)', display: 'flex', alignItems: 'center', 
                  justifyContent: 'center', margin: '0 auto 24px', color: 'var(--blue)',
                  boxShadow: 'var(--shadow-md)'
                }}>
                  {step.icon}
                </div>
                <h3 className="t-h3" style={{ marginBottom: 12 }}>{step.title}</h3>
                <p className="t-small t-muted">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Stats Section */}
      <section className="section" style={{ background: 'var(--navy)', color: '#fff' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24 }}>
            {[
              { icon: <Package />, value: '4,000+', label: 'Medicines Tracked', desc: 'From common drugs to rare treatments.' },
              { icon: <Store />, value: '200+', label: 'Pharmacies', desc: 'Verified and licensed drug stores.' },
              { icon: <Zap />, value: '< 45 sec', label: 'Search Time', desc: 'The fastest health search in the industry.' },
            ].map((stat, i) => (
              <motion.div 
                key={i}
                whileHover={{ y: -8, background: 'rgba(255,255,255,0.05)' }}
                style={{ 
                  padding: '40px 32px', borderRadius: 24, border: '1px solid rgba(255,255,255,0.1)',
                  transition: 'background 0.3s'
                }}
              >
                <div style={{ color: 'var(--blue)', marginBottom: 20 }}>{stat.icon}</div>
                <div style={{ fontSize: 48, fontWeight: 800, letterSpacing: '-0.04em', marginBottom: 8 }}>{stat.value}</div>
                <div style={{ fontSize: 18, fontWeight: 600, marginBottom: 12 }}>{stat.label}</div>
                <p style={{ opacity: 0.6, fontSize: 14 }}>{stat.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="section-sm" style={{ borderTop: '1px solid var(--border)' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10, marginBottom: 24 }}>
            <div className="logo-mark"><Activity size={18} color="#fff" /></div>
            <span style={{ fontSize: 18, fontWeight: 800, letterSpacing: '-0.02em' }}>Medखोज</span>
          </div>
          <p className="t-small t-muted">© 2025 Medखोज Platform. All rights reserved. Your health, our priority.</p>
        </div>
      </footer>

      {/* Global CSS for Animations */}
      <style>{`
        @keyframes pulse {
          0% { box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.4); }
          70% { box-shadow: 0 0 0 10px rgba(34, 197, 94, 0); }
          100% { box-shadow: 0 0 0 0 rgba(34, 197, 94, 0); }
        }
        .hero-grid {
          grid-template-columns: 1fr 1fr;
        }
        @media (max-width: 968px) {
          .hero-grid { grid-template-columns: 1fr; text-align: center; }
          .hero-grid > div { margin: 0 auto; }
          .search-wrap { margin: 0 auto; }
        }
      `}</style>
    </div>
  );
}
