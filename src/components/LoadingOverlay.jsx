import React, { useEffect, useState } from 'react';

export default function LoadingOverlay({ duration = 2000, onComplete }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      if (onComplete) onComplete();
    }, duration);
    return () => clearTimeout(timer);
  }, [duration, onComplete]);

  if (!visible) return null;

  return (
    <div id="overlay">
      <div className="overlay-logo-container">
        <div className="hc-nav-btn brand-icon" style={{ width: '54px', height: '54px', fontSize: '28px', borderRadius: '14px' }}>
          ✂️
        </div>
        <div style={{ textAlign: 'left' }}>
          <span className="overlay-brand">hecutss</span>
          <div className="overlay-badge">Salon Slots Sorted</div>
        </div>
      </div>
    </div>
  );
}
