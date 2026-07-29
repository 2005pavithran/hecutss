import React from 'react';
import { Scissors, MapPin, Grid, UserPlus, LogIn } from 'lucide-react';

export default function Navbar({ activeView, setActiveView, onOpenVendorAuth }) {
  return (
    <nav className="hc-nav">
      <div className="hc-nav-container">
        <div className="navbar-brand" onClick={() => setActiveView('directory')}>
          <div className="brand-icon">
            <Scissors size={22} />
          </div>
          <span className="brand-word">hecutss</span>
        </div>

        <div className="hc-nav-links">
          <button 
            className={`hc-nav-btn ${activeView === 'directory' ? 'active' : ''}`}
            onClick={() => setActiveView('directory')}
          >
            <Grid size={16} /> Directory
          </button>
          
          <button 
            className={`hc-nav-btn ${activeView === 'map' ? 'active' : ''}`}
            onClick={() => setActiveView('map')}
          >
            <MapPin size={16} /> Salon Map
          </button>

          <button 
            className="hc-nav-btn"
            onClick={() => onOpenVendorAuth('login')}
          >
            <LogIn size={16} /> Partner Login
          </button>

          <button 
            id="register"
            className="btn-register"
            onClick={() => onOpenVendorAuth('register')}
          >
            <UserPlus size={16} /> Register as Vendor
          </button>
        </div>
      </div>
    </nav>
  );
}
