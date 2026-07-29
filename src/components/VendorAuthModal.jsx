import React, { useState } from 'react';
import { X, Store, Lock, Mail, Phone, MapPin, ArrowRight } from 'lucide-react';

export default function VendorAuthModal({ initialMode = 'register', onClose }) {
  const [mode, setMode] = useState(initialMode); // 'register' or 'login'
  const [shopName, setShopName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [password, setPassword] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      alert(mode === 'register' ? "Vendor Registration Request Submitted! Our onboarding team will contact you shortly." : "Login Successful! Welcome to the Vendor Dashboard.");
      onClose();
    }, 600);
  };

  return (
    <div className="hc-modal-backdrop" onClick={onClose}>
      <div className="hc-modal-content" style={{ maxWidth: '520px' }} onClick={e => e.stopPropagation()}>
        
        {/* Header */}
        <div className="hc-ticket-head" style={{ padding: '24px 28px' }}>
          <span className="eyebrow">{mode === 'register' ? 'Partner Onboarding' : 'Vendor Portal'}</span>
          <h3>{mode === 'register' ? 'Register your Salon' : 'Vendor Partner Login'}</h3>
          <button 
            onClick={onClose}
            style={{
              position: 'absolute',
              top: '18px',
              right: '20px',
              background: 'rgba(255,255,255,0.2)',
              border: 'none',
              color: 'white',
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} style={{ padding: '28px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {mode === 'register' && (
            <div>
              <label className="form-label" style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--slate)', textTransform: 'uppercase' }}>
                Salon / Shop Name
              </label>
              <div style={{ position: 'relative', marginTop: '6px' }}>
                <Store size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--slate)' }} />
                <input 
                  type="text" 
                  className="form-control" 
                  style={{ paddingLeft: '38px' }} 
                  placeholder="e.g. Vintage Cuts & Beard Lounge" 
                  value={shopName}
                  onChange={e => setShopName(e.target.value)}
                  required 
                />
              </div>
            </div>
          )}

          <div>
            <label className="form-label" style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--slate)', textTransform: 'uppercase' }}>
              Email Address
            </label>
            <div style={{ position: 'relative', marginTop: '6px' }}>
              <Mail size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--slate)' }} />
              <input 
                type="email" 
                className="form-control" 
                style={{ paddingLeft: '38px' }} 
                placeholder="vendor@salon.com" 
                value={email}
                onChange={e => setEmail(e.target.value)}
                required 
              />
            </div>
          </div>

          {mode === 'register' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label className="form-label" style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--slate)', textTransform: 'uppercase' }}>
                  Phone Number
                </label>
                <div style={{ position: 'relative', marginTop: '6px' }}>
                  <Phone size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--slate)' }} />
                  <input 
                    type="tel" 
                    className="form-control" 
                    style={{ paddingLeft: '36px' }} 
                    placeholder="98765 43210" 
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    required 
                  />
                </div>
              </div>

              <div>
                <label className="form-label" style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--slate)', textTransform: 'uppercase' }}>
                  City / Locality
                </label>
                <div style={{ position: 'relative', marginTop: '6px' }}>
                  <MapPin size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--slate)' }} />
                  <input 
                    type="text" 
                    className="form-control" 
                    style={{ paddingLeft: '36px' }} 
                    placeholder="Bengaluru" 
                    value={city}
                    onChange={e => setCity(e.target.value)}
                    required 
                  />
                </div>
              </div>
            </div>
          )}

          <div>
            <label className="form-label" style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--slate)', textTransform: 'uppercase' }}>
              Password
            </label>
            <div style={{ position: 'relative', marginTop: '6px' }}>
              <Lock size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--slate)' }} />
              <input 
                type="password" 
                className="form-control" 
                style={{ paddingLeft: '38px' }} 
                placeholder="••••••••••••" 
                value={password}
                onChange={e => setPassword(e.target.value)}
                required 
              />
            </div>
          </div>

          <button 
            type="submit" 
            className="btn-book-submit" 
            style={{ width: '100%', marginTop: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
            disabled={submitted}
          >
            {mode === 'register' ? 'Submit Registration' : 'Login to Dashboard'} <ArrowRight size={16} />
          </button>

          <div style={{ textAlign: 'center', fontSize: '13px', color: 'var(--slate)', marginTop: '8px' }}>
            {mode === 'register' ? (
              <span>Already registered? <strong style={{ color: 'var(--coral)', cursor: 'pointer' }} onClick={() => setMode('login')}>Login here</strong></span>
            ) : (
              <span>New vendor? <strong style={{ color: 'var(--coral)', cursor: 'pointer' }} onClick={() => setMode('register')}>Register your salon</strong></span>
            )}
          </div>
        </form>

      </div>
    </div>
  );
}
