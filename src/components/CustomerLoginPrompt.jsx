import React, { useState, useEffect } from 'react';
import { User, Sparkles, Scissors, ShieldCheck, X, ArrowRight, Phone, AlertCircle } from 'lucide-react';
import { customerSignupApi, customerLoginApi } from '../services/apiService';

export default function CustomerLoginPrompt({ isOpen: externalIsOpen, onClose, onLoginSuccess, pendingVendor }) {
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const [mode, setMode] = useState('login'); // 'login' or 'signup'
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [loggedIn, setLoggedIn] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // If controlled externally (e.g. user clicked shop card without login)
    if (externalIsOpen !== undefined) {
      setInternalIsOpen(externalIsOpen);
      return;
    }

    // Auto-prompt on initial session load if not closed previously
    const closed = sessionStorage.getItem('hecutss_login_prompt_closed');
    const existingSession = sessionStorage.getItem('hecutss_user_session');
    if (!closed && !existingSession) {
      const timer = setTimeout(() => {
        setInternalIsOpen(true);
      }, 2400);
      return () => clearTimeout(timer);
    }
  }, [externalIsOpen]);

  const handleClose = () => {
    setInternalIsOpen(false);
    sessionStorage.setItem('hecutss_login_prompt_closed', 'true');
    if (onClose) onClose();
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoggedIn(true);

    let res;
    if (mode === 'signup') {
      res = await customerSignupApi(name, phone);
    } else {
      res = await customerLoginApi(phone);
    }

    if (res.success) {
      const sessionData = {
        phone: res.customer.mobile,
        name: res.customer.name,
        sessionId: 'sess_' + Math.random().toString(36).substring(2, 9),
        loginTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      sessionStorage.setItem('hecutss_user_session', JSON.stringify(sessionData));

      setTimeout(() => {
        setLoggedIn(false);
        setInternalIsOpen(false);
        if (onLoginSuccess) onLoginSuccess(sessionData);
        if (onClose) onClose();
      }, 600);
    } else {
      setError(res.message);
      setLoggedIn(false);
    }
  };

  if (!internalIsOpen) return null;

  return (
    <div className="login-prompt-backdrop" onClick={handleClose}>
      <div className="login-prompt-card" onClick={(e) => e.stopPropagation()}>
        {/* Top Floating Customer Symbols */}
        <div className="prompt-symbols-bar">
          <div className="symbol-badge badge-1">
            <User size={20} />
          </div>
          <div className="symbol-badge badge-main">
            <Scissors size={24} />
          </div>
          <div className="symbol-badge badge-2">
            <Sparkles size={20} />
          </div>
          <div className="symbol-badge badge-3">
            <ShieldCheck size={18} />
          </div>
        </div>

        {/* Close Button */}
        <button className="prompt-close-btn" onClick={handleClose} aria-label="Close login prompt">
          <X size={18} />
        </button>

        {/* Login Title */}
        <div className="prompt-header">
          <span className="prompt-eyebrow">
            {pendingVendor ? 'Login Required' : 'Customer Portal'}
          </span>
          <h2 className="prompt-title">{mode === 'signup' ? 'Create Account' : 'Login'}</h2>
          <p className="prompt-subtitle">
            {mode === 'signup' 
              ? 'Join hecutss to book salon slots instantly'
              : (pendingVendor 
                  ? `Please login to book your slot at ${pendingVendor.shop_name}` 
                  : 'Book salon slots faster & track your appointments')}
          </p>
        </div>

        {error && (
          <div style={{ backgroundColor: '#fee2e2', color: '#b91c1c', padding: '10px 14px', borderRadius: '8px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleLoginSubmit} className="prompt-form">
          {mode === 'signup' && (
            <div className="prompt-input-group">
              <User size={18} className="input-icon" />
              <input 
                type="text" 
                className="prompt-input" 
                placeholder="Enter full name" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                required 
              />
            </div>
          )}
          <div className="prompt-input-group">
            <Phone size={18} className="input-icon" />
            <input 
              type="tel" 
              className="prompt-input" 
              placeholder="Enter mobile number" 
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required 
            />
          </div>

          <button type="submit" className="prompt-submit-btn" disabled={loggedIn}>
            {loggedIn ? 'Authenticating...' : (mode === 'signup' ? 'Sign Up' : 'Login & Continue')} <ArrowRight size={18} />
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '16px', fontSize: '13px', color: 'var(--slate)' }}>
          {mode === 'login' ? (
            <>
              Don't have an account?{' '}
              <button onClick={() => { setMode('signup'); setError(null); }} style={{ background: 'none', border: 'none', color: 'var(--coral)', fontWeight: '600', cursor: 'pointer' }}>Sign up</button>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <button onClick={() => { setMode('login'); setError(null); }} style={{ background: 'none', border: 'none', color: 'var(--coral)', fontWeight: '600', cursor: 'pointer' }}>Login</button>
            </>
          )}
        </div>

        <div className="prompt-footer">
          <button type="button" className="prompt-guest-btn" onClick={handleClose}>
            Skip &amp; Browse Salons
          </button>
          <span className="prompt-copyright">&copy; hecutss.in</span>
        </div>
      </div>
    </div>
  );
}
