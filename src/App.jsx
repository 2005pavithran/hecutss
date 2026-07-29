import React, { useState, useEffect } from 'react';
import LoadingOverlay from './components/LoadingOverlay';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import SalonCard from './components/SalonCard';
import SalonMap from './components/SalonMap';
import BookingTicketModal from './components/BookingTicketModal';
import VendorAuthModal from './components/VendorAuthModal';
import { fetchVendors } from './services/apiService';
import { Grid, MapPin, Sparkles, SlidersHorizontal } from 'lucide-react';

export default function App() {
  const [vendors, setVendors] = useState([]);
  const [loadingVendors, setLoadingVendors] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeView, setActiveView] = useState('directory'); // 'directory' | 'map'
  const [bookingVendor, setBookingVendor] = useState(null);
  const [vendorAuthMode, setVendorAuthMode] = useState(null); // 'register' | 'login' | null

  // Fetch vendors on load (implements loadVendors / fetch_vendors.php)
  useEffect(() => {
    fetchVendors()
      .then(data => {
        setVendors(data);
      })
      .catch(err => {
        console.error("Error loading vendors:", err);
      })
      .finally(() => {
        setLoadingVendors(false);
      });
  }, []);

  // Filter vendors by search term & category
  const filteredVendors = vendors.filter(v => {
    const matchesSearch = 
      v.shop_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (v.category && v.category.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCategory = 
      selectedCategory === 'all' || v.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* 2s Initial Loading Overlay */}
      <LoadingOverlay duration={2000} />

      {/* Fixed Glassmorphism Navbar */}
      <Navbar 
        activeView={activeView} 
        setActiveView={setActiveView} 
        onOpenVendorAuth={(mode) => setVendorAuthMode(mode)} 
      />

      {/* Hero Section */}
      <Hero 
        searchQuery={searchQuery} 
        setSearchQuery={setSearchQuery} 
        selectedCategory={selectedCategory} 
        setSelectedCategory={setSelectedCategory} 
      />

      {/* Main Content Area */}
      <main className="hc-section" style={{ flex: 1 }}>
        <div className="hc-section-header">
          <div>
            <span className="eyebrow">Near You in Bengaluru</span>
            <h2>Salons open for booking</h2>
          </div>

          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <div className="filter-chips">
              <button 
                className={`chip-btn ${selectedCategory === 'all' ? 'active' : ''}`}
                onClick={() => setSelectedCategory('all')}
              >
                All Salons ({vendors.length})
              </button>
              <button 
                className={`chip-btn ${selectedCategory === 'Haircut & Beard' ? 'active' : ''}`}
                onClick={() => setSelectedCategory('Haircut & Beard')}
              >
                Haircut & Beard
              </button>
              <button 
                className={`chip-btn ${selectedCategory === 'Styling & Spa' ? 'active' : ''}`}
                onClick={() => setSelectedCategory('Styling & Spa')}
              >
                Styling & Spa
              </button>
            </div>

            <div style={{ background: 'var(--white)', border: '1px solid var(--line)', borderRadius: '999px', padding: '4px', display: 'flex' }}>
              <button 
                className={`hc-nav-btn ${activeView === 'directory' ? 'active' : ''}`}
                onClick={() => setActiveView('directory')}
                style={{ padding: '6px 14px', fontSize: '13px', color: activeView === 'directory' ? 'var(--charcoal)' : 'var(--slate)' }}
              >
                <Grid size={14} /> Cards
              </button>
              <button 
                className={`hc-nav-btn ${activeView === 'map' ? 'active' : ''}`}
                onClick={() => setActiveView('map')}
                style={{ padding: '6px 14px', fontSize: '13px', color: activeView === 'map' ? 'var(--charcoal)' : 'var(--slate)' }}
              >
                <MapPin size={14} /> Map
              </button>
            </div>
          </div>
        </div>

        {/* Directory Grid View (`#directory`) */}
        {activeView === 'directory' ? (
          <div>
            {loadingVendors ? (
              <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--slate)' }}>
                <p style={{ fontSize: '16px' }}>Loading partner salons...</p>
              </div>
            ) : filteredVendors.length > 0 ? (
              <div id="directory" className="directory-grid">
                {filteredVendors.map(vendor => (
                  <SalonCard 
                    key={vendor.vendor_id} 
                    vendor={vendor} 
                    onBookClick={(v) => setBookingVendor(v)} 
                  />
                ))}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '60px 0', background: 'var(--white)', borderRadius: 'var(--radius-lg)', border: '1px dashed var(--line)' }}>
                <h3>No salons match your search</h3>
                <p style={{ color: 'var(--slate)', marginTop: '8px' }}>Try resetting your filter or search query.</p>
                <button 
                  className="chip-btn active" 
                  onClick={() => { setSearchQuery(''); setSelectedCategory('all'); }}
                  style={{ marginTop: '16px' }}
                >
                  Clear Filters
                </button>
              </div>
            )}
          </div>
        ) : (
          /* Leaflet Map View */
          <SalonMap 
            vendors={filteredVendors} 
            onBookClick={(v) => setBookingVendor(v)} 
          />
        )}
      </main>

      {/* Footer */}
      <footer className="hc-footer">
        <div style={{ maxWidth: '1240px', margin: '0 auto' }}>
          <span className="footer-brand">hecutss</span> · time-slot booking for salons · <a href="mailto:admain@hecutss.in" style={{ color: 'var(--coral)', textDecoration: 'underline' }}>support@hecutssin.com</a>
        </div>
      </footer>

      {/* Booking Ticket Modal (`#formModal`) */}
      {bookingVendor && (
        <BookingTicketModal 
          vendor={bookingVendor} 
          onClose={() => setBookingVendor(null)} 
        />
      )}

      {/* Vendor Auth / Registration Modal */}
      {vendorAuthMode && (
        <VendorAuthModal 
          initialMode={vendorAuthMode} 
          onClose={() => setVendorAuthMode(null)} 
        />
      )}
    </div>
  );
}
