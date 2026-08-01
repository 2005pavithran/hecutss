import React, { useState, useEffect } from 'react';
import LoadingOverlay from './components/LoadingOverlay';
import CustomerLoginPrompt from './components/CustomerLoginPrompt';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import SalonCard from './components/SalonCard';
import SalonMap from './components/SalonMap';
import BookingTicketModal from './components/BookingTicketModal';
import MyBookingsModal from './components/MyBookingsModal';
import VendorAuthModal from './components/VendorAuthModal';
import VendorDashboardModal from './components/VendorDashboardModal';
import { fetchVendors, getBroadcastNotices } from './services/apiService';
import { Grid, MapPin, Store } from 'lucide-react';

export default function App() {
  // Maintenance Mode State & Real-time Auto Listener
  const [isMaintenanceMode, setIsMaintenanceMode] = useState(() => {
    return localStorage.getItem('hecutss_maintenance_mode') === 'true';
  });

  useEffect(() => {
    const checkMaintenance = () => {
      const isMaint = localStorage.getItem('hecutss_maintenance_mode') === 'true';
      setIsMaintenanceMode(isMaint);
    };

    window.addEventListener('storage', checkMaintenance);
    const interval = setInterval(checkMaintenance, 1000);

    return () => {
      window.removeEventListener('storage', checkMaintenance);
      clearInterval(interval);
    };
  }, []);

  if (isMaintenanceMode) {
    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(145deg, #121215 0%, #1E1E24 100%)',
        color: '#FFFFFF',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        fontFamily: "'Inter', sans-serif",
        textAlign: 'center'
      }}>
        <div style={{
          maxWidth: '540px',
          background: 'rgba(255, 255, 255, 0.04)',
          backdropFilter: 'blur(16px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          padding: '48px 36px',
          borderRadius: '28px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
        }}>
          <div style={{
            width: '72px', height: '72px',
            background: 'linear-gradient(135deg, #F2613F 0%, #E8385D 100%)',
            borderRadius: '22px',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '34px',
            marginBottom: '24px',
            boxShadow: '0 12px 24px rgba(242, 97, 63, 0.4)'
          }}>
            🛠️
          </div>

          <br />

          <span style={{
            display: 'inline-block',
            padding: '6px 14px',
            borderRadius: '20px',
            background: 'rgba(239, 68, 68, 0.2)',
            color: '#EF4444',
            border: '1px solid rgba(239, 68, 68, 0.4)',
            fontSize: '12px',
            fontWeight: 'bold',
            marginBottom: '16px'
          }}>
            🔴 System Maintenance Active
          </span>

          <h1 style={{
            fontFamily: "'Fraunces', serif",
            fontSize: '28px',
            fontWeight: '700',
            marginBottom: '12px',
            lineHeight: '1.2'
          }}>
            hecutss.in is Under Maintenance
          </h1>

          <p style={{ color: '#A0A0AA', fontSize: '14px', lineHeight: '1.6', marginBottom: '28px' }}>
            We are currently upgrading our platform servers to serve you better. Online salon bookings are temporarily paused and will resume shortly.
          </p>

          <button 
            type="button"
            onClick={() => window.location.reload()}
            style={{
              background: 'linear-gradient(135deg, #F2613F 0%, #E8385D 100%)',
              color: '#FFFFFF',
              border: 'none',
              padding: '14px 28px',
              borderRadius: '14px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              boxShadow: '0 4px 14px rgba(242, 97, 63, 0.35)'
            }}
          >
            Check System Status
          </button>
        </div>
      </div>
    );
  }

  const [vendors, setVendors] = useState([]);
  const [loadingVendors, setLoadingVendors] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeView, setActiveView] = useState('directory'); // 'directory' | 'map'

  // User Customer Session State
  const [userSession, setUserSession] = useState(() => {
    try {
      const saved = sessionStorage.getItem('hecutss_user_session');
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  });

  // Vendor Partner Session & Dashboard State
  const [vendorSession, setVendorSession] = useState(() => {
    try {
      const saved = sessionStorage.getItem('hecutss_vendor_session');
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  });

  const [showVendorDashboard, setShowVendorDashboard] = useState(false);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const [pendingVendor, setPendingVendor] = useState(null);
  const [bookingVendor, setBookingVendor] = useState(null);
  const [showMyBookings, setShowMyBookings] = useState(false);
  const [vendorAuthMode, setVendorAuthMode] = useState(null); // 'register' | 'login' | null

  // User Bookings & Notifications State
  const [userBookings, setUserBookings] = useState(() => {
    try {
      const saved = localStorage.getItem('hecutss_user_bookings');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  const [notifications, setNotifications] = useState([
    { id: 1, title: 'Session Active', text: 'Private customer session created successfully.', time: 'Just now', unread: true },
    { id: 2, title: 'Welcome Offer', text: 'Use code CUT20 for 20% off your salon booking.', time: '10m ago', unread: true }
  ]);

  // Save customer & vendor sessions
  useEffect(() => {
    try {
      localStorage.setItem('hecutss_user_bookings', JSON.stringify(userBookings));
    } catch (e) { }
  }, [userBookings]);

  useEffect(() => {
    if (vendorSession) {
      sessionStorage.setItem('hecutss_vendor_session', JSON.stringify(vendorSession));
    } else {
      sessionStorage.removeItem('hecutss_vendor_session');
    }
  }, [vendorSession]);

  // Load Admin Broadcast Notices & Notifications with Dismissal Persistence
  const [broadcastNotice, setBroadcastNotice] = useState(null);

  useEffect(() => {
    try {
      getBroadcastNotices().then(notices => {
        if (Array.isArray(notices) && notices.length > 0) {
          const dismissedRaw = localStorage.getItem('hecutss_dismissed_notifs');
          const dismissed = dismissedRaw ? JSON.parse(dismissedRaw) : [];

          const activeNotices = notices.filter(n => !dismissed.includes(n.id));
          const customerNotice = activeNotices.find(n => n.target === 'all' || n.target === 'customers');

          if (customerNotice) {
            setBroadcastNotice(customerNotice);
            setNotifications(prev => {
              const prevNotifs = prev.filter(p => !dismissed.includes(p.id));
              if (prevNotifs.some(n => n.id === customerNotice.id)) return prevNotifs;
              return [
                {
                  id: customerNotice.id,
                  title: customerNotice.title || 'NOTIFICATION',
                  text: customerNotice.text,
                  time: customerNotice.time || 'Just now',
                  unread: true
                },
                ...prevNotifs
              ];
            });
          }
        }
      });
    } catch (e) { }
  }, []);

  // Fetch vendors on load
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

  // Intercept Shop Click: Prompt Login if not logged in
  const handleShopClick = (vendor) => {
    if (!userSession) {
      setPendingVendor(vendor);
      setShowLoginPrompt(true);
    } else {
      setBookingVendor(vendor);
    }
  };

  // Customer Login Success Handler
  const handleLoginSuccess = (sessionData) => {
    setUserSession(sessionData);
    setShowLoginPrompt(false);

    setNotifications(prev => [
      {
        id: Date.now(),
        title: 'Private Session Started',
        text: `Welcome back, ${sessionData.name}! Your private session is now active.`,
        time: 'Just now',
        unread: true
      },
      ...prev
    ]);

    if (pendingVendor) {
      setBookingVendor(pendingVendor);
      setPendingVendor(null);
    }
  };

  // Vendor Partner Auth & Login Handler
  const handleVendorLoginSuccess = (vendorData) => {
    sessionStorage.setItem('hecutss_vendor_session', JSON.stringify(vendorData));
    setVendorSession(vendorData);
    setVendorAuthMode(null);
    window.location.href = 'vendordashboard.html';
  };

  // Vendor Shop Profile Update Handler (Edits Shop Name, Image, Address & Contact)
  const handleUpdateVendorProfile = (updatedVendor) => {
    setVendorSession(updatedVendor);

    // Dynamically update vendor in website's directory cards & map!
    setVendors(prev => prev.map(v => {
      if (v.vendor_id === updatedVendor.vendor_id || v.shop_name === updatedVendor.shop_name) {
        return {
          ...v,
          shop_name: updatedVendor.shop_name,
          phone: updatedVendor.phone || updatedVendor.number,
          number: updatedVendor.phone || updatedVendor.number,
          address: updatedVendor.address || updatedVendor.location,
          location: updatedVendor.address || updatedVendor.location,
          category: updatedVendor.category,
          shop_image: updatedVendor.shop_image
        };
      }
      return v;
    }));

    setNotifications(prev => [
      {
        id: Date.now(),
        title: 'Vendor Profile Updated ⚙️',
        text: `Shop details for "${updatedVendor.shop_name}" updated live across the website.`,
        time: 'Just now',
        unread: true
      },
      ...prev
    ]);
  };

  // Customer Logout Handler
  const handleLogout = () => {
    setUserSession(null);
    sessionStorage.removeItem('hecutss_user_session');
  };

  // Vendor Logout Handler
  const handleLogoutVendor = () => {
    setVendorSession(null);
    setShowVendorDashboard(false);
    sessionStorage.removeItem('hecutss_vendor_session');
  };

  // Booking Created Handler
  const handleBookingCreated = (newBooking) => {
    setUserBookings(prev => [newBooking, ...prev]);

    setNotifications(prev => [
      {
        id: Date.now(),
        title: 'Booking Confirmed! 🎉',
        text: `Slot reserved at ${newBooking.shop_name} (${newBooking.slot}).`,
        time: 'Just now',
        unread: true
      },
      ...prev
    ]);
  };

  const handleCancelBooking = (bookingId) => {
    setUserBookings(prev => prev.filter((b, idx) => (b.id || idx) !== bookingId));
  };

  const handleClearNotifications = () => {
    const allIds = notifications.map(n => n.id);
    setNotifications([]);
    try {
      const saved = localStorage.getItem('hecutss_dismissed_notifs');
      const dismissed = saved ? JSON.parse(saved) : [];
      localStorage.setItem('hecutss_dismissed_notifs', JSON.stringify(Array.from(new Set([...dismissed, ...allIds]))));
    } catch (e) {}
  };

  const handleDismissNotification = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
    try {
      const saved = localStorage.getItem('hecutss_dismissed_notifs');
      const dismissed = saved ? JSON.parse(saved) : [];
      if (!dismissed.includes(id)) {
        dismissed.push(id);
        localStorage.setItem('hecutss_dismissed_notifs', JSON.stringify(dismissed));
      }
    } catch (e) {}
  };

  // Filter vendors by search query & category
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

      {/* Customer Login Prompt */}
      <CustomerLoginPrompt
        isOpen={showLoginPrompt}
        onClose={() => setShowLoginPrompt(false)}
        onLoginSuccess={handleLoginSuccess}
        pendingVendor={pendingVendor}
      />

      {/* Fixed Glassmorphism Navbar */}
      <Navbar
        activeView={activeView}
        setActiveView={setActiveView}
        onOpenVendorAuth={(mode) => setVendorAuthMode(mode || 'register')}
        userSession={userSession}
        onOpenLogin={() => { setPendingVendor(null); setShowLoginPrompt(true); }}
        onLogout={handleLogout}
        bookingsCount={userBookings.length}
        onOpenMyBookings={() => setShowMyBookings(true)}
        notifications={notifications}
        onClearNotifications={handleClearNotifications}
        onDismissNotification={handleDismissNotification}
      />

      {/* Admin Broadcast Announcement Banner for Customers */}
      {broadcastNotice && (
        <div style={{
          background: 'linear-gradient(135deg, #F2613F 0%, #E8385D 100%)',
          color: '#ffffff',
          padding: '12px 20px',
          fontSize: '14px',
          fontWeight: '600',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          boxShadow: '0 4px 12px rgba(242, 97, 63, 0.25)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '18px' }}>📢</span>
            <div>
              <strong>{broadcastNotice.title}:</strong> {broadcastNotice.text}
            </div>
          </div>
          <button 
            type="button"
            onClick={() => setBroadcastNotice(null)}
            style={{ background: 'none', border: 'none', color: '#fff', fontSize: '20px', cursor: 'pointer' }}
          >
            ×
          </button>
        </div>
      )}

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
                    onBookClick={handleShopClick}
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
            onBookClick={handleShopClick}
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
          userSession={userSession}
          onBookingCreated={handleBookingCreated}
        />
      )}

      {/* My Bookings Modal */}
      {showMyBookings && (
        <MyBookingsModal
          bookings={userBookings}
          onClose={() => setShowMyBookings(false)}
          onCancelBooking={handleCancelBooking}
        />
      )}

      {/* Vendor Auth / Registration Modal */}
      {vendorAuthMode && (
        <VendorAuthModal
          initialMode={vendorAuthMode}
          onClose={() => setVendorAuthMode(null)}
          onVendorLoginSuccess={handleVendorLoginSuccess}
        />
      )}

      {/* Vendor Dashboard Modal */}
      {showVendorDashboard && (
        <VendorDashboardModal
          vendor={vendorSession}
          onClose={() => setShowVendorDashboard(false)}
          onLogoutVendor={handleLogoutVendor}
          onUpdateVendorProfile={handleUpdateVendorProfile}
        />
      )}
    </div>
  );
}
