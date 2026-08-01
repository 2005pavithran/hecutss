import React, { useEffect, useState } from 'react';

export default function LoadingOverlay({ duration = 5200, onComplete }) {
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const fadeTimer = setTimeout(() => {
      setFading(true);
    }, duration - 400);

    const removeTimer = setTimeout(() => {
      setVisible(false);
      if (onComplete) onComplete();
    }, duration);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(removeTimer);
    };
  }, [duration, onComplete]);

  if (!visible) return null;

  return (
    <div id="overlay" className={fading ? 'fade-out' : ''}>
      <div className="overlay-content">
        <div className="overlay-logo-wrapper">
          <img src="/logo.png" alt="hecutss logo" className="overlay-logo-img" />
        </div>
        <div className="overlay-brand-text">
          <span className="overlay-brand">hecutss</span>
          <span className="overlay-tagline">Salon Slots Sorted</span>
        </div>
        <div className="overlay-spinner"></div>
      </div>
    </div>
  );
}
