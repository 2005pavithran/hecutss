import React from 'react';
import { Search, Sparkles, Clock, ShieldCheck, Star } from 'lucide-react';

export default function Hero({ searchQuery, setSearchQuery, selectedCategory, setSelectedCategory }) {
  const categories = [
    { id: 'all', label: 'All Salons' },
    { id: 'Haircut & Beard', label: '✂️ Haircut & Beard' },
    { id: 'Styling & Spa', label: '💈 Styling & Spa' },
    { id: 'Classic Barber', label: '🪒 Heritage Barber' },
    { id: 'Spa & Facial', label: '🧴 Head Spa & Facial' }
  ];

  return (
    <header className="hc-hero">
      <div className="hc-hero-container">
        <div>
          <span className="eyebrow">
            <Sparkles size={14} /> Salon slots, sorted
          </span>
          <h1>
            Skip the queue.<br />
            Book your <em>seat in the chair.</em>
          </h1>
          <p className="lede">
            Pick a salon, pick a service, pick a slot — and pay online via Razorpay. No phone calls, no waiting around for your turn.
          </p>

          {/* Search Input */}
          <div className="hc-search-box">
            <Search size={20} color="#9A98A0" />
            <input 
              type="text" 
              placeholder="Search by salon name, service, or locality..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')}>Clear</button>
            )}
          </div>

          {/* Stats Counter */}
          <div className="hc-hero-stats">
            <div className="hc-stat-item">
              <span className="hc-stat-number">45+</span>
              <span className="hc-stat-label">Partner Salons</span>
            </div>
            <div className="hc-stat-item">
              <span className="hc-stat-number">1,200+</span>
              <span className="hc-stat-label">Slots Booked</span>
            </div>
            <div className="hc-stat-item">
              <span className="hc-stat-number">4.9 ★</span>
              <span className="hc-stat-label">Avg User Rating</span>
            </div>
          </div>
        </div>

        {/* Hero Interactive Feature Card */}
        <div style={{ position: 'relative', display: 'flex', justifyContent: 'center' }}>
          <div style={{
            background: 'linear-gradient(145deg, rgba(255,255,255,0.06), rgba(255,255,255,0.02))',
            border: '1px solid rgba(255,255,255,0.12)',
            borderRadius: '24px',
            padding: '30px',
            width: '100%',
            maxWidth: '440px',
            backdropFilter: 'blur(16px)',
            boxShadow: '0 20px 50px rgba(0,0,0,0.4)',
            color: 'var(--cream)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'var(--gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                  ✂️
                </div>
                <div>
                  <h4 style={{ color: 'var(--cream)', fontSize: '17px', margin: 0 }}>Instant Slot Lock</h4>
                  <span style={{ fontSize: '12px', color: '#9A98A0' }}>Live Razorpay Payment</span>
                </div>
              </div>
              <span style={{ background: 'rgba(34,197,94,0.15)', color: '#4ade80', fontSize: '11px', fontWeight: 'bold', padding: '4px 10px', borderRadius: '999px', border: '1px solid rgba(74,222,128,0.3)' }}>
                ● Real-time
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', background: 'rgba(0,0,0,0.25)', padding: '16px', borderRadius: '14px', marginBottom: '20px', border: '1px dashed rgba(255,255,255,0.1)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '14px' }}>
                <Clock size={16} color="var(--gold)" />
                <span>Selected: <strong>11:00 AM - 11:45 AM</strong></span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '14px' }}>
                <ShieldCheck size={16} color="#4ade80" />
                <span>Guaranteed seat — zero waiting line</span>
              </div>
            </div>

            <div style={{ fontSize: '13px', color: '#C9C6CE', display: 'flex', alignItems: 'center', justifyBetween: 'space-between' }}>
              <span>Category Filter:</span>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '8px' }}>
                {categories.slice(0, 3).map(cat => (
                  <button
                    key={cat.id}
                    className={`chip-btn ${selectedCategory === cat.id ? 'active' : ''}`}
                    onClick={() => setSelectedCategory(cat.id)}
                    style={{ fontSize: '11px', padding: '4px 10px' }}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
