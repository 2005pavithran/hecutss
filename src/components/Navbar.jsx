import React, { useState } from 'react';
import { MapPin, Grid, UserPlus, Bell, Ticket, User, LogOut, LogIn, Check } from 'lucide-react';

export default function Navbar({ 
  activeView, 
  setActiveView, 
  onOpenVendorAuth, 
  userSession, 
  onOpenLogin, 
  onLogout,
  bookingsCount = 0,
  onOpenMyBookings,
  notifications = [],
  onClearNotifications,
  onDismissNotification
}) {
  const [showNotifications, setShowNotifications] = useState(false);
  const unreadCount = notifications.filter(n => n.unread).length;

  return (
    <nav className="hc-nav">
      <div className="hc-nav-container">
        {/* Brand */}
        <div className="navbar-brand" onClick={() => setActiveView('directory')}>
          <img src="/logo.png" alt="hecutss logo" className="nav-logo-img" />
          <span className="brand-word">hecutss</span>
        </div>

        {/* Links & Controls */}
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

          {/* Logged-in Customer Actions */}
          {userSession ? (
            <>
              {/* My Bookings Button */}
              <button 
                className="hc-nav-btn"
                onClick={onOpenMyBookings}
                style={{ position: 'relative' }}
              >
                <Ticket size={16} /> My Bookings
                {bookingsCount > 0 && (
                  <span className="nav-badge-count">{bookingsCount}</span>
                )}
              </button>

              {/* Notifications Bell Dropdown */}
              <div style={{ position: 'relative' }}>
                <button 
                  className="hc-nav-btn bell-btn"
                  onClick={() => setShowNotifications(!showNotifications)}
                  title="Notifications"
                  style={{ padding: '8px 12px', position: 'relative' }}
                >
                  <Bell size={18} />
                  {unreadCount > 0 && (
                    <span className="bell-dot-badge">{unreadCount}</span>
                  )}
                </button>

                {/* Notifications Dropdown Panel */}
                {showNotifications && (
                  <div className="notifications-popover">
                    <div className="notif-header">
                      <span>Notifications ({notifications.length})</span>
                      {notifications.length > 0 && (
                        <button className="notif-clear-btn" onClick={onClearNotifications}>
                          Remove all seen
                        </button>
                      )}
                    </div>

                    <div className="notif-list">
                      {notifications.length === 0 ? (
                        <div style={{ padding: '20px', textAlign: 'center', color: 'var(--slate)', fontSize: '13px' }}>
                          No notifications
                        </div>
                      ) : (
                        notifications.map(n => (
                          <div key={n.id} className={`notif-item ${n.unread ? 'unread' : ''}`} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1 }}>
                              <div className="notif-icon">
                                <Check size={14} />
                              </div>
                              <div>
                                <div className="notif-title">{n.title}</div>
                                <div className="notif-text">{n.text}</div>
                                <div className="notif-time">{n.time}</div>
                              </div>
                            </div>
                            <button 
                              type="button" 
                              onClick={() => {
                                if (onDismissNotification) onDismissNotification(n.id);
                              }}
                              style={{ background: 'none', border: 'none', color: 'var(--slate)', fontSize: '16px', cursor: 'pointer', padding: '4px 8px' }}
                              title="Remove notification"
                            >
                              ×
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* User Profile / Private Session Pill */}
              <div className="nav-user-pill">
                <div className="user-avatar">
                  <User size={15} />
                </div>
                <span className="user-name">{userSession.phone || userSession.name}</span>
                <button onClick={onLogout} className="user-logout-btn" title="Logout session">
                  <LogOut size={14} />
                </button>
              </div>
            </>
          ) : (
            /* Logged-out Login Button */
            <button 
              className="hc-nav-btn btn-customer-login"
              onClick={onOpenLogin}
            >
              <LogIn size={16} /> Customer Login
            </button>
          )}

          {/* Vendor Register (Only shown when customer is NOT logged in) */}
          {!userSession && (
            <button 
              id="register"
              className="btn-register"
              onClick={() => onOpenVendorAuth('register')}
            >
              <UserPlus size={16} /> Register as Vendor
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}
