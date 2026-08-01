import React, { useState, useEffect } from 'react';
import { X, Store, Calendar, Clock, DollarSign, Edit3, Image as ImageIcon, MapPin, Phone, CheckCircle2, TrendingUp, User, Save, Upload, LogOut, ToggleLeft, ToggleRight, AlertCircle, Plus, Trash2 } from 'lucide-react';
import { updateVendorProfileInDb, MASTER_TIME_SLOTS, getVendorDisabledSlots, setVendorDisabledSlots, getAllPlatformBookings, toggleVendorSlotInDB, fetchServices, addVendorService, deleteVendorService } from '../services/apiService';

export default function VendorDashboardModal({ vendor, onClose, onLogoutVendor, onUpdateVendorProfile }) {
  const [activeTab, setActiveTab] = useState('bookings'); // 'bookings' | 'slots' | 'services' | 'settings'

  const vendorId = vendor?.vendor_id || 'vnd_luxe_01';

  // Disabled Slots & Bookings DB State
  const [disabledSlots, setDisabledSlots] = useState(() => getVendorDisabledSlots(vendorId));
  const [vendorBookings, setVendorBookings] = useState([]);
  const [vendorServices, setVendorServices] = useState([]);
  const [newServiceName, setNewServiceName] = useState('');
  const [newServicePrice, setNewServicePrice] = useState('');

  // Load Live Data from Database
  useEffect(() => {
    getAllPlatformBookings(vendorId).then(data => {
      if (Array.isArray(data)) setVendorBookings(data);
    });
    fetchServices(vendorId).then(services => {
      if (Array.isArray(services)) setVendorServices(services);
    });
  }, [vendorId]);

  // Toggle slot state (Enable / Disable)
  const toggleSlotStatus = (slotTime) => {
    const isCurrentlyDisabled = disabledSlots.includes(slotTime);
    const updatedDisabled = isCurrentlyDisabled 
      ? disabledSlots.filter(t => t !== slotTime)
      : [...disabledSlots, slotTime];

    setDisabledSlots(updatedDisabled);
    toggleVendorSlotInDB(vendorId, slotTime, !isCurrentlyDisabled);
  };


  // Editable Profile Form State initialized from vendor props
  const [shopName, setShopName] = useState(vendor?.shop_name || 'The Urban Groomer Salon & Barber');
  const [phone, setPhone] = useState(vendor?.phone || vendor?.number || '+91 98765 43210');
  const [address, setAddress] = useState(vendor?.address || vendor?.location || 'Indiranagar 100ft Road, Bengaluru');
  const [category, setCategory] = useState(vendor?.category || 'Haircut & Beard');
  const [shopImage, setShopImage] = useState(
    vendor?.shop_image || 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=800&q=80'
  );
  const [savedToast, setSavedToast] = useState(false);

  const [bookingHistory, setBookingHistory] = useState([
    {
      id: 'VB-098',
      customer_name: 'Anish Kumar',
      slot: 'Yesterday, 04:30 PM',
      services: 'Beard Sculpting & Hot Towel Shave',
      amount: 249,
      status: 'Completed'
    },
    {
      id: 'VB-097',
      customer_name: 'Kavita Roy',
      slot: 'Yesterday, 11:30 AM',
      services: 'Charcoal Face Clean-up',
      amount: 399,
      status: 'Completed'
    }
  ]);

  // Handle Mark Completed
  const handleMarkCompleted = (bookingId) => {
    const bookingToMove = vendorBookings.find(b => b.id === bookingId);
    if (bookingToMove) {
      setVendorBookings(prev => prev.filter(b => b.id !== bookingId));
      setBookingHistory(prev => [
        { ...bookingToMove, status: 'Completed', slot: 'Today, ' + bookingToMove.slot.split(' - ')[0] },
        ...prev
      ]);
    }
  };

  // Handle Profile Update Submission (Persists directly to Vendor Table in DB)
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const updatedVendor = {
      ...vendor,
      vendor_id: vendor?.vendor_id || 'v101',
      shop_name: shopName,
      phone: phone,
      number: phone,
      address: address,
      location: address,
      category: category,
      shop_image: shopImage
    };

    try {
      await updateVendorProfileInDb(updatedVendor);
    } catch (dbErr) {
      console.warn("DB update warning:", dbErr);
    }

    if (onUpdateVendorProfile) {
      onUpdateVendorProfile(updatedVendor);
    }

    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 3000);
  };

  // Custom File Upload Simulation
  const handleImageFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setShopImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const totalEarnings = bookingHistory.reduce((sum, b) => sum + b.amount, 0) + vendorBookings.reduce((sum, b) => sum + b.amount, 0);

  // Admin Broadcast Notice State
  const [vendorNotice, setVendorNotice] = useState(() => {
    try {
      const saved = localStorage.getItem('hecutss_broadcast_notices');
      if (saved) {
        const notices = JSON.parse(saved);
        return notices.find(n => n.target === 'all' || n.target === 'vendors') || null;
      }
    } catch (e) { }
    return null;
  });

  return (
    <div className="hc-modal-backdrop" onClick={onClose}>
      <div className="vendor-dashboard-modal" onClick={e => e.stopPropagation()}>
        
        {/* Header */}
        <div className="vendor-dash-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div className="vendor-dash-avatar">
              <img src={shopImage || 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=800&q=80'} alt={shopName} onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=800&q=80'; }} />
            </div>
            <div>
              <span className="eyebrow" style={{ color: 'var(--coral)' }}>Vendor Partner Portal</span>
              <h3 style={{ color: 'var(--white)', margin: 0, fontSize: '20px' }}>{shopName}</h3>
              <span style={{ fontSize: '12px', color: '#A0A0AA' }}>📍 {address}</span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button 
              type="button"
              className="vendor-logout-header-btn" 
              onClick={() => {
                if (onLogoutVendor) onLogoutVendor();
                onClose();
              }}
              title="Logout Vendor Session"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                background: 'rgba(239, 68, 68, 0.2)',
                color: '#ef4444',
                border: '1px solid rgba(239, 68, 68, 0.4)',
                padding: '6px 14px',
                borderRadius: '999px',
                fontSize: '12px',
                fontWeight: 'bold',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              <LogOut size={14} /> Logout
            </button>

            <button className="prompt-close-btn" onClick={onClose} aria-label="Close modal">
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Admin Broadcast Announcement Banner */}
        {vendorNotice && (
          <div style={{
            margin: '16px 24px 0 24px',
            background: 'linear-gradient(135deg, #F2613F 0%, #E8385D 100%)',
            color: '#ffffff',
            padding: '14px 20px',
            borderRadius: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 4px 12px rgba(242, 97, 63, 0.3)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ fontSize: '20px' }}>📢</span>
              <div>
                <div style={{ fontWeight: 'bold', fontSize: '14px' }}>{vendorNotice.title}</div>
                <div style={{ fontSize: '13px', opacity: 0.9 }}>{vendorNotice.text}</div>
              </div>
            </div>
            <button 
              type="button"
              onClick={() => setVendorNotice(null)}
              style={{ background: 'none', border: 'none', color: '#fff', fontSize: '20px', cursor: 'pointer' }}
            >
              ×
            </button>
          </div>
        )}

        {/* Analytics Bar */}
        <div className="vendor-stats-bar">
          <div className="stat-card">
            <div className="stat-icon"><Calendar size={18} /></div>
            <div>
              <div className="stat-value">{vendorBookings.length}</div>
              <div className="stat-label">Active Slots</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'rgba(34,197,94,0.15)', color: '#22c55e' }}><CheckCircle2 size={18} /></div>
            <div>
              <div className="stat-value">{bookingHistory.length}</div>
              <div className="stat-label">Completed</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'rgba(217,166,91,0.15)', color: 'var(--gold)' }}><TrendingUp size={18} /></div>
            <div>
              <div className="stat-value">₹{totalEarnings}</div>
              <div className="stat-label">Total Revenue</div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="vendor-tab-nav">
          <button 
            className={`tab-btn ${activeTab === 'bookings' ? 'active' : ''}`}
            onClick={() => setActiveTab('bookings')}
          >
            <Calendar size={15} /> Customer Bookings ({vendorBookings.length})
          </button>
          <button 
            className={`tab-btn ${activeTab === 'slots' ? 'active' : ''}`}
            onClick={() => setActiveTab('slots')}
          >
            <Clock size={15} /> Manage Time Slots
          </button>
          <button 
            className={`tab-btn ${activeTab === 'history' ? 'active' : ''}`}
            onClick={() => setActiveTab('history')}
          >
            <CheckCircle2 size={15} /> Booking History
          </button>
          <button 
            className={`tab-btn ${activeTab === 'services' ? 'active' : ''}`}
            onClick={() => setActiveTab('services')}
          >
            <DollarSign size={15} /> Salon Services ({vendorServices.length})
          </button>
          <button 
            className={`tab-btn ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            <Edit3 size={15} /> Edit Shop Profile
          </button>
        </div>

        {/* Saved Toast Alert */}
        {savedToast && (
          <div className="vendor-toast-alert">
            ✓ Shop profile changes saved successfully!
          </div>
        )}

        {/* Tab 2: Manage Time Slots */}
        {activeTab === 'slots' && (
          <div className="vendor-tab-content">
            <div style={{ marginBottom: '16px', background: 'rgba(255, 255, 255, 0.05)', padding: '14px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
              <h4 style={{ color: 'var(--white)', margin: '0 0 4px 0', fontSize: '15px' }}><Clock size={16} style={{ display: 'inline', marginRight: '6px' }} /> Fixed Time Slots Control</h4>
              <p style={{ fontSize: '13px', color: '#A0A0AA', margin: 0 }}>Enable or disable daily time slots for your salon. Disabled slots will be hidden on customer booking forms.</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '12px' }}>
              {MASTER_TIME_SLOTS.map(slot => {
                const isDisabled = disabledSlots.includes(slot.id);
                const isBooked = vendorBookings.some(b => b.slot === slot.slot_time);

                return (
                  <div 
                    key={slot.id} 
                    style={{
                      padding: '14px 16px',
                      borderRadius: '14px',
                      background: isDisabled ? 'rgba(255, 255, 255, 0.03)' : (isBooked ? 'rgba(239, 68, 68, 0.1)' : 'rgba(34, 197, 94, 0.08)'),
                      border: isDisabled ? '1px dashed rgba(255, 255, 255, 0.15)' : (isBooked ? '1px solid rgba(239, 68, 68, 0.3)' : '1px solid rgba(34, 197, 94, 0.3)'),
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between'
                    }}
                  >
                    <div>
                      <div style={{ color: 'var(--white)', fontWeight: 'bold', fontSize: '14px' }}>{slot.slot_time}</div>
                      <div style={{ fontSize: '11px', color: isDisabled ? '#94A3B8' : (isBooked ? '#EF4444' : '#22C55E') }}>
                        {isDisabled ? '● Disabled' : (isBooked ? '🔒 Booked' : '✓ Enabled')}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleSlotStatus(slot.id)}
                      disabled={isBooked}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '20px',
                        border: 'none',
                        background: isDisabled ? '#22C55E' : 'rgba(239, 68, 68, 0.2)',
                        color: isDisabled ? '#FFFFFF' : '#EF4444',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        cursor: isBooked ? 'not-allowed' : 'pointer',
                        opacity: isBooked ? 0.5 : 1
                      }}
                    >
                      {isDisabled ? 'Enable' : 'Disable'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab: Manage Salon Services */}
        {activeTab === 'services' && (
          <div className="vendor-tab-content">
            <div style={{ marginBottom: '16px', background: 'rgba(255, 255, 255, 0.05)', padding: '14px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
              <h4 style={{ color: 'var(--white)', margin: '0 0 4px 0', fontSize: '15px' }}><DollarSign size={16} style={{ display: 'inline', marginRight: '6px' }} /> Salon Services & Pricing</h4>
              <p style={{ fontSize: '13px', color: '#A0A0AA', margin: 0 }}>Add or remove services offered at your salon. Changes update your customer booking form in real-time.</p>
            </div>

            {/* Add Service Form */}
            <form 
              onSubmit={async (e) => {
                e.preventDefault();
                if (!newServiceName.trim() || !newServicePrice) return;
                const res = await addVendorService({
                  vendor_id: vendorId,
                  service_name: newServiceName.trim(),
                  price: parseFloat(newServicePrice)
                });
                if (res.success) {
                  setVendorServices(prev => [...prev, { id: res.id || Date.now(), service_name: newServiceName.trim(), price: parseFloat(newServicePrice) }]);
                  setNewServiceName('');
                  setNewServicePrice('');
                }
              }}
              style={{ display: 'flex', gap: '10px', marginBottom: '20px', background: 'rgba(0,0,0,0.2)', padding: '14px', borderRadius: '12px', border: '1px dashed rgba(255,255,255,0.1)' }}
            >
              <input 
                type="text"
                placeholder="Service Name (e.g. Beard Trim)"
                value={newServiceName}
                onChange={e => setNewServiceName(e.target.value)}
                style={{ flex: 2, padding: '10px 14px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.15)', background: '#1E1E24', color: '#FFF', fontSize: '13px' }}
                required
              />
              <input 
                type="number"
                placeholder="Price (₹)"
                value={newServicePrice}
                onChange={e => setNewServicePrice(e.target.value)}
                style={{ flex: 1, padding: '10px 14px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.15)', background: '#1E1E24', color: '#FFF', fontSize: '13px' }}
                required
              />
              <button 
                type="submit"
                style={{ padding: '10px 18px', borderRadius: '8px', border: 'none', background: 'var(--coral)', color: '#FFF', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <Plus size={15} /> Add Service
              </button>
            </form>

            {/* Services List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {vendorServices.map(s => (
                <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', background: 'rgba(255,255,255,0.04)', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <div>
                    <strong style={{ color: '#FFF', fontSize: '14px' }}>{s.service_name}</strong>
                    <div style={{ fontSize: '13px', color: 'var(--gold)', fontWeight: 'bold', marginTop: '2px' }}>₹{s.price}</div>
                  </div>
                  <button 
                    type="button"
                    onClick={async () => {
                      await deleteVendorService(s.id);
                      setVendorServices(prev => prev.filter(item => item.id !== s.id));
                    }}
                    style={{ background: 'rgba(239, 68, 68, 0.2)', border: '1px solid rgba(239, 68, 68, 0.4)', color: '#EF4444', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px' }}
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 1: Active Bookings */}
        {activeTab === 'bookings' && (
          <div className="vendor-tab-content">
            {vendorBookings.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--slate)' }}>
                <Calendar size={40} style={{ opacity: 0.3, marginBottom: '8px' }} />
                <p>No pending appointments for today.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {vendorBookings.map(b => (
                  <div key={b.id} className="vendor-booking-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <span style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--coral)' }}>{b.id}</span>
                        <h4 style={{ margin: '2px 0 4px 0', fontSize: '16px' }}><User size={14} style={{ display: 'inline', marginRight: '4px' }} /> {b.customer_name}</h4>
                        <div style={{ fontSize: '13px', color: 'var(--slate)' }}><Phone size={12} style={{ display: 'inline', marginRight: '4px' }} /> {b.phone}</div>
                      </div>
                      <span className="overlay-badge" style={{ background: 'rgba(34,197,94,0.15)', color: '#16a34a', border: '1px solid #bbf7d0' }}>
                        {b.status}
                      </span>
                    </div>

                    <div style={{ background: 'var(--cream)', padding: '10px 14px', borderRadius: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px' }}>
                      <div>
                        <strong>{b.services}</strong>
                        <div style={{ color: 'var(--slate)', fontSize: '12px', marginTop: '2px' }}>⏰ {b.slot}</div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontWeight: 'bold', color: 'var(--charcoal)', fontSize: '15px' }}>₹{b.amount}</div>
                        <span style={{ fontSize: '11px', color: '#16a34a' }}>{b.payment}</span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', paddingTop: '4px' }}>
                      <button 
                        className="chip-btn active"
                        style={{ padding: '6px 16px', fontSize: '12px', background: '#16a34a', color: 'var(--white)', border: 'none', borderRadius: '999px', cursor: 'pointer' }}
                        onClick={() => handleMarkCompleted(b.id)}
                      >
                        Mark Completed ✓
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Booking History */}
        {activeTab === 'history' && (
          <div className="vendor-tab-content">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {bookingHistory.map(h => (
                <div key={h.id} className="vendor-booking-card" style={{ opacity: 0.9 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <h4 style={{ margin: 0, fontSize: '15px' }}>{h.customer_name} ({h.id})</h4>
                      <div style={{ fontSize: '12px', color: 'var(--slate)', marginTop: '2px' }}>{h.services} · {h.slot}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 'bold', color: 'var(--charcoal)' }}>₹{h.amount}</div>
                      <span style={{ fontSize: '11px', color: '#16a34a', fontWeight: 'bold' }}>✓ {h.status}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: Edit Shop Profile */}
        {activeTab === 'settings' && (
          <form onSubmit={handleSaveProfile} className="vendor-tab-content" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            
            {/* Shop Image Preview & Upload */}
            <div>
              <label style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--slate)', textTransform: 'uppercase' }}>
                Shop Image (Display Banner)
              </label>
              <div style={{ display: 'flex', gap: '14px', alignItems: 'center', marginTop: '6px' }}>
                <div style={{ width: '80px', height: '80px', borderRadius: '14px', overflow: 'hidden', border: '1px solid var(--line)', background: 'var(--cream)', flexShrink: 0 }}>
                  <img src={shopImage || 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=800&q=80'} alt="Shop Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=800&q=80'; }} />
                </div>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <input 
                    type="text" 
                    className="form-control"
                    placeholder="Image URL (e.g. https://...)" 
                    value={shopImage}
                    onChange={e => setShopImage(e.target.value)}
                  />
                  <label className="chip-btn" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', width: 'fit-content', cursor: 'pointer', fontSize: '12px' }}>
                    <Upload size={14} /> Upload Custom Photo
                    <input type="file" accept="image/*" onChange={handleImageFileChange} style={{ display: 'none' }} />
                  </label>
                </div>
              </div>
            </div>

            {/* Shop Name */}
            <div>
              <label style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--slate)', textTransform: 'uppercase' }}>
                Salon / Shop Name
              </label>
              <div style={{ position: 'relative', marginTop: '4px' }}>
                <Store size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--slate)' }} />
                <input 
                  type="text" 
                  className="form-control"
                  style={{ paddingLeft: '36px' }}
                  placeholder="Shop Name" 
                  value={shopName}
                  onChange={e => setShopName(e.target.value)}
                  required 
                />
              </div>
            </div>

            {/* Contact Phone & Category */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--slate)', textTransform: 'uppercase' }}>
                  Contact Phone
                </label>
                <div style={{ position: 'relative', marginTop: '4px' }}>
                  <Phone size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--slate)' }} />
                  <input 
                    type="text" 
                    className="form-control"
                    style={{ paddingLeft: '36px' }}
                    placeholder="Phone Number" 
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    required 
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--slate)', textTransform: 'uppercase' }}>
                  Category
                </label>
                <select 
                  className="form-control"
                  style={{ marginTop: '4px' }}
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                >
                  <option value="Haircut & Beard">Haircut & Beard</option>
                  <option value="Styling & Spa">Styling & Spa</option>
                  <option value="Haircut & Color">Haircut & Color</option>
                  <option value="Classic Barber">Classic Barber</option>
                </select>
              </div>
            </div>

            {/* Shop Address / Location */}
            <div>
              <label style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--slate)', textTransform: 'uppercase' }}>
                Shop Address & Locality
              </label>
              <div style={{ position: 'relative', marginTop: '4px' }}>
                <MapPin size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--slate)' }} />
                <input 
                  type="text" 
                  className="form-control"
                  style={{ paddingLeft: '36px' }}
                  placeholder="Address" 
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                  required 
                />
              </div>
            </div>

            {/* Submit Button */}
            <button 
              type="submit" 
              className="prompt-submit-btn" 
              style={{ marginTop: '10px' }}
            >
              <Save size={16} /> Save Shop Profile Changes
            </button>
          </form>
        )}

      </div>
    </div>
  );
}
