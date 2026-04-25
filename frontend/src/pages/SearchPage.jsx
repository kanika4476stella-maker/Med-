import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { gsap } from 'gsap';
import { Search, MapPin, Mic, Navigation, Phone, Clock, ArrowRight, X, ChevronRight, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { medicineAPI, requestAPI, demoMode } from '../services/api';
import Navbar from '../components/Navbar';

const QUICK = ['Paracetamol', 'Dolo 650', 'Ibuprofen', 'Amoxicillin', 'Cetirizine', 'Omeprazole'];

export default function SearchPage() {
  const { user } = useAuth();
  const { on, off, isConnected } = useSocket();
  const [searchParams] = useSearchParams();
  const queryParam = searchParams.get('q') || '';

  const [query, setQuery] = useState(queryParam);

  const [suggestions, setSuggestions] = useState([]);
  const [showSug, setShowSug] = useState(false);
  const [location, setLocation] = useState(null);
  const [phase, setPhase] = useState('idle');   // idle | searching | results
  const [responses, setResponses] = useState([]);
  const [storesNotified, setStoresNotified] = useState(0);
  const [isEmergency, setIsEmergency] = useState(false);
  const [timer, setTimer] = useState(0);
  const [foundFirst, setFoundFirst] = useState(false);

  const inputRef = useRef(null);
  const wrapRef = useRef(null);
  const cardsRef = useRef(null);
  const timerRef = useRef(null);

  // Geolocation
  useEffect(() => {
    navigator.geolocation?.getCurrentPosition(
      p => setLocation({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => setLocation({ lat: 12.9716, lng: 77.5946 })
    );
  }, []);

  // Auto-trigger search if q is in URL
  useEffect(() => {
    if (queryParam && location && phase === 'idle') {
      handleSearch();
    }
  }, [location, queryParam]);

  // GSAP entrance
  useEffect(() => {
    if (wrapRef.current) {
      gsap.fromTo(wrapRef.current, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' });
    }
  }, []);

  // Socket listeners
  useEffect(() => {
    const onResponse = (data) => {
      setResponses(prev => {
        if (prev.find(r => r.store?.id === data.store?.id)) return prev;
        return [...prev, data];
      });
    };
    on('store_response', onResponse);
    on('search_started', d => setStoresNotified(d.storesNotified || 0));
    return () => off('store_response', onResponse);
  }, [on, off]);

  // Animate new cards with GSAP
  useEffect(() => {
    if (responses.length === 0) return;
    const cards = cardsRef.current?.querySelectorAll('.response-card');
    if (!cards || cards.length === 0) return;
    const lastCard = cards[cards.length - 1];
    gsap.fromTo(lastCard,
      { opacity: 0, y: 14, scale: 0.98 },
      { opacity: 1, y: 0, scale: 1, duration: 0.35, ease: 'power2.out' }
    );
    if (!foundFirst && responses.some(r => r.status === 'available')) {
      setFoundFirst(true);
      toast.success('Medicine available nearby', { icon: '✓' });
    }
  }, [responses]);

  // Timer
  useEffect(() => {
    if (phase === 'searching') { timerRef.current = setInterval(() => setTimer(t => t + 1), 1000); }
    else { clearInterval(timerRef.current); if (phase === 'idle') setTimer(0); }
    return () => clearInterval(timerRef.current);
  }, [phase]);

  // Autocomplete
  useEffect(() => {
    if (query.length < 2) { setSuggestions([]); return; }
    const t = setTimeout(async () => {
      try {
        const res = await medicineAPI.search(query);
        setSuggestions(res.data.medicines || []);
      } catch {
        setSuggestions(QUICK.filter(m => m.toLowerCase().includes(query.toLowerCase())).map(n => ({ name: n })));
      }
    }, 260);
    return () => clearTimeout(t);
  }, [query]);

  const handleSearch = async (e) => {
    e?.preventDefault();
    if (!query.trim()) { inputRef.current?.focus(); return; }
    if (!location) { toast('Detecting location…'); return; }

    // GSAP: brief scale on search bar
    gsap.to(wrapRef.current, { scale: 0.993, duration: 0.1, yoyo: true, repeat: 1 });

    setPhase('searching');
    setResponses([]);
    setFoundFirst(false);
    setShowSug(false);

    try {
      const res = await requestAPI.create({ medicineName: query, latitude: location.lat, longitude: location.lng, address: 'Current Location', isEmergency });
      if (res.data.success) {
        setStoresNotified(res.data.request.storesNotified);
        setPhase('results');
        if (res.data.request.onlineStores === 0) simulateDemo();
      }
    } catch {
      setStoresNotified(demoMode.mockStores.length);
      setPhase('results');
      simulateDemo();
    }
  };

  const simulateDemo = () => {
    demoMode.mockStores.forEach((store, i) => {
      setTimeout(() => {
        setResponses(prev => [...prev, {
          store,
          status: Math.random() > 0.4 ? 'available' : 'not_available',
          responseTime: 8 + i * 6 + Math.floor(Math.random() * 6),
        }]);
      }, 1000 + i * 900);
    });
  };

  const handleVoice = () => {
    if (!window.webkitSpeechRecognition) { toast.error('Voice not supported'); return; }
    const r = new window.webkitSpeechRecognition();
    r.lang = 'en-IN';
    r.onresult = e => { setQuery(e.results[0][0].transcript); setShowSug(true); };
    r.start();
    toast('Listening…', { icon: '🎙' });
  };

  const reset = () => { setPhase('idle'); setResponses([]); setQuery(''); setStoresNotified(0); setTimeout(() => inputRef.current?.focus(), 100); };

  const available = responses.filter(r => r.status === 'available');
  const unavailable = responses.filter(r => r.status === 'not_available');

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar />

      <div style={{ maxWidth: 720, margin: '0 auto', padding: '48px 24px' }}>

        {/* ── Page header ────────────────────────────── */}
        <div style={{ marginBottom: 36 }}>
          <h1 style={{ fontSize: 22, fontWeight: 700, letterSpacing: '-0.02em', color: 'var(--text)', marginBottom: 6 }}>
            Medicine search
          </h1>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <span className="dot dot-green" />
            <span className="t-small t-muted">{isConnected ? 'Socket connected' : 'Demo mode'}</span>
            {location && (
              <>
                <span style={{ color: 'var(--border-dark)' }}>·</span>
                <span className="t-small t-muted" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <MapPin size={11} /> Location detected
                </span>
              </>
            )}
            {phase === 'searching' && (
              <>
                <span style={{ color: 'var(--border-dark)' }}>·</span>
                <span className="t-small t-muted">{timer}s elapsed</span>
              </>
            )}
          </div>
        </div>

        {/* ── Search bar ─────────────────────────────── */}
        <div ref={wrapRef} style={{ marginBottom: 20 }}>
          <form onSubmit={handleSearch}>
            <div className="search-wrap" style={{ padding: '10px 10px 10px 20px', gap: 10 }}>
              <Search size={16} color="var(--text-4)" style={{ flexShrink: 0 }} />
              <input
                ref={inputRef}
                value={query}
                onChange={e => { setQuery(e.target.value); setShowSug(true); }}
                onFocus={() => query.length >= 2 && setShowSug(true)}
                onBlur={() => setTimeout(() => setShowSug(false), 160)}
                placeholder="Search for a medicine…"
                disabled={phase === 'searching'}
                style={{ fontSize: 16, padding: '6px 0' }}
                autoFocus
              />

              {query && (
                <button type="button" onClick={() => { setQuery(''); setSuggestions([]); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-4)', padding: 4, borderRadius: 4, display: 'flex', alignItems: 'center' }}>
                  <X size={14} />
                </button>
              )}

              <button
                type="button"
                onClick={handleVoice}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-4)', padding: '6px 8px', borderRadius: 6, display: 'flex', alignItems: 'center', transition: 'background 0.15s' }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--navy-100)'}
                onMouseLeave={e => e.currentTarget.style.background = 'none'}
              >
                <Mic size={15} />
              </button>

              {/* Emergency toggle */}
              <button
                type="button"
                onClick={() => setIsEmergency(p => !p)}
                className="btn btn-sm"
                style={{
                  background: isEmergency ? 'var(--red)' : 'transparent',
                  color: isEmergency ? '#fff' : 'var(--text-3)',
                  border: `1px solid ${isEmergency ? 'var(--red)' : 'var(--border)'}`,
                  padding: '6px 12px',
                  borderRadius: 8,
                  transition: 'all 0.2s',
                }}
              >
                <AlertCircle size={13} /> {isEmergency ? 'SOS' : 'Urgent'}
              </button>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={phase === 'searching'}
                style={{ borderRadius: 10, padding: '9px 20px', flexShrink: 0 }}
              >
                {phase === 'searching' ? (
                  <><div className="spinner" style={{ width: 14, height: 14 }} /> Scanning</>
                ) : 'Search'}
              </button>
            </div>

            {/* Autocomplete dropdown */}
            <AnimatePresence>
              {showSug && suggestions.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.15 }}
                  style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, marginTop: 6, boxShadow: 'var(--shadow-xl)', overflow: 'hidden' }}
                >
                  {suggestions.slice(0, 6).map((m, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => { setQuery(m.name || m); setShowSug(false); }}
                      style={{ width: '100%', padding: '10px 16px', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 14, fontWeight: 500, color: 'var(--text)', borderBottom: i < suggestions.length - 1 ? '1px solid var(--border)' : 'none', transition: 'background 0.1s', textAlign: 'left' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'var(--navy-50)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'none'}
                    >
                      <span>{m.name || m}</span>
                      {m.category && <span className="badge badge-muted">{m.category}</span>}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        </div>

        {/* ── Idle: quick chips ───────────────────────── */}
        <AnimatePresence>
          {phase === 'idle' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ marginBottom: 20 }}>
              <p className="t-label t-muted" style={{ marginBottom: 10 }}>Common searches</p>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {QUICK.map(m => (
                  <button key={m} className="chip" onClick={() => { setQuery(m); inputRef.current?.focus(); }}>
                    {m}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Searching: radar ─────────────────────────── */}
        <AnimatePresence>
          {phase === 'searching' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              style={{ textAlign: 'center', padding: '56px 20px' }}
            >
              <div className="radar-container" style={{ marginBottom: 32 }}>
                <div className="radar-circle" /><div className="radar-circle" />
                <div className="radar-circle" /><div className="radar-circle" />
                <div className="radar-core">
                  <Navigation size={22} color="#fff" strokeWidth={2} />
                </div>
              </div>
              <h2 style={{ fontSize: 17, fontWeight: 600, color: 'var(--text)', marginBottom: 8, letterSpacing: '-0.01em' }}>
                Scanning nearby pharmacies
              </h2>
              <p className="t-small t-muted" style={{ marginBottom: 20 }}>
                Broadcasting <em style={{ fontStyle: 'normal', color: 'var(--text-2)' }}>"{query}"</em> across your 5 km radius
              </p>
              <div className="dots" style={{ display: 'flex', gap: 6, justifyContent: 'center' }}>
                <span /><span /><span />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Results ──────────────────────────────────── */}
        {phase === 'results' && (
          <div>
            {/* Status bar */}
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}
            >
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)' }}>"{query}"</span>
                <span className="t-small t-muted">·</span>
                <span className="t-small t-muted">{responses.length} of {storesNotified} responded</span>
                {available.length > 0 && <span className="badge badge-green">✓ {available.length} available</span>}
                {unavailable.length > 0 && <span className="badge badge-muted">{unavailable.length} not available</span>}
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                {responses.length < storesNotified && (
                  <div className="dots" style={{ display: 'flex', gap: 4 }}><span /><span /><span /></div>
                )}
                <button className="btn btn-ghost btn-sm" onClick={reset}>
                  <X size={12} /> Clear
                </button>
              </div>
            </motion.div>

            {/* Progress */}
            {storesNotified > 0 && (
              <div className="progress-track" style={{ marginBottom: 20 }}>
                <div className="progress-fill" style={{ width: `${(responses.length / storesNotified) * 100}%` }} />
              </div>
            )}

            {/* Empty waiting */}
            {responses.length === 0 && (
              <div className="empty-state">
                <div className="empty-icon"><Navigation size={20} /></div>
                <p className="t-small t-muted">Waiting for store responses…</p>
              </div>
            )}

            {/* Cards */}
            <div ref={cardsRef} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {responses.map((r, i) => {
                const isAvail = r.status === 'available';
                const distKm  = r.store?.distance ? (r.store.distance / 1000).toFixed(1) : '—';
                return (
                  <div
                    key={r.store?.id || i}
                    className={`response-card ${isAvail ? 'card-available' : 'card-unavailable'}`}
                    style={{ padding: '18px 22px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}
                  >
                    <div style={{ display: 'flex', gap: 14, alignItems: 'center', flex: 1, minWidth: 200 }}>
                      {/* Availability dot */}
                      <span className={`dot ${isAvail ? 'dot-green' : 'dot-red'}`} style={{ width: 9, height: 9, flexShrink: 0 }} />
                      <div>
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 3, flexWrap: 'wrap' }}>
                          <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)', letterSpacing: '-0.01em' }}>{r.store?.name || r.storeName}</span>
                          {i === 0 && isAvail && <span className="badge badge-blue">Nearest</span>}
                        </div>
                        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                          {distKm !== '—' && (
                            <span className="t-small t-muted" style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                              <MapPin size={11} /> {distKm} km
                            </span>
                          )}
                          {(r.store?.phone || r.storePhone) && (
                            <span className="t-small t-muted" style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                              <Phone size={11} /> {r.store?.phone || r.storePhone}
                            </span>
                          )}
                          {r.responseTime && (
                            <span className="t-small t-muted" style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                              <Clock size={11} /> {r.responseTime}s
                            </span>
                          )}
                        </div>
                        {(r.store?.address || r.storeAddress) && (
                          <p className="t-xs t-faint" style={{ marginTop: 3 }}>{r.store?.address || r.storeAddress}</p>
                        )}
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexShrink: 0 }}>
                      {isAvail ? (
                        <>
                          <span className="badge badge-green">Available</span>
                          <button className="btn btn-green btn-sm" style={{ borderRadius: 8 }}>
                            Get directions <ArrowRight size={12} />
                          </button>
                        </>
                      ) : (
                        <span className="badge badge-red">Not available</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Success state */}
            <AnimatePresence>
              {available.length > 0 && responses.length === storesNotified && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="card"
                  style={{ marginTop: 16, padding: '20px 24px', background: 'var(--green-light)', border: '1px solid var(--green-mid)' }}
                >
                  <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--green-dark)', marginBottom: 2 }}>
                    ✓ Found at {available.length} store{available.length > 1 ? 's' : ''} near you
                  </p>
                  <p className="t-small" style={{ color: 'var(--green-dark)', opacity: 0.75 }}>
                    Select a store above and head over — availability may change.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
