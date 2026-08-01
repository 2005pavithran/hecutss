import React from 'react';
import { X, Ticket, Calendar, Clock, MapPin, CheckCircle, Trash2 } from 'lucide-react';

export default function MyBookingsModal({ bookings = [], onClose, onCancelBooking }) {
  return (
    <div className="hc-modal-backdrop" onClick={onClose}>
      <div className="hc-modal-content" style={{ maxWidth: '580px' }} onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="hc-ticket-head" style={{ padding: '24px 28px', background: 'var(--gradient-dark)' }}>
          <span className="eyebrow">Customer Account</span>
          <h3 style={{ color: 'var(--cream)' }}>My Salon Bookings ({bookings.length})</h3>
          <button 
            onClick={onClose}
            style={{
              position: 'absolute',
              top: '18px',
              right: '20px',
              background: 'rgba(255,255,255,0.15)',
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

        {/* Content */}
        <div style={{ padding: '24px', maxHeight: '70vh', overflowY: 'auto' }}>
          {bookings.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--slate)' }}>
              <Ticket size={48} style={{ opacity: 0.3, marginBottom: '12px' }} />
              <h4>No active salon bookings</h4>
              <p style={{ fontSize: '14px', marginTop: '6px' }}>Select any salon card to book your slot!</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {bookings.map((b, idx) => (
                <div 
                  key={b.id || idx} 
                  style={{
                    background: 'var(--white)',
                    border: '1px solid var(--line)',
                    borderRadius: '16px',
                    padding: '18px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px',
                    boxShadow: 'var(--shadow-card)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <span style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--coral)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        Slot #{b.ticket_no || 'HC-' + (idx + 101)}
                      </span>
                      <h4 style={{ fontSize: '18px', margin: '4px 0 2px 0' }}>{b.shop_name}</h4>
                      <div style={{ fontSize: '13px', color: 'var(--slate)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <MapPin size={13} /> {b.address}
                      </div>
                    </div>
                    <span className="overlay-badge" style={{ background: '#22c55e', fontSize: '11px', padding: '3px 10px' }}>
                      <CheckCircle size={12} style={{ display: 'inline', marginRight: '4px' }} /> Confirmed
                    </span>
                  </div>

                  <div style={{ background: 'var(--cream)', padding: '10px 14px', borderRadius: '10px', display: 'flex', gap: '20px', fontSize: '13px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--charcoal)', fontWeight: '600' }}>
                      <Calendar size={15} style={{ color: 'var(--coral)' }} /> {b.date || 'Today'}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--charcoal)', fontWeight: '600' }}>
                      <Clock size={15} style={{ color: 'var(--coral)' }} /> {b.slot || b.time || '10:00 AM'}
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pt: '8px', borderTop: '1px dashed var(--line)' }}>
                    <span style={{ fontSize: '13px', color: 'var(--slate)' }}>
                      Service: <strong style={{ color: 'var(--charcoal)' }}>{b.services || b.category || 'Haircut & Styling'}</strong>
                    </span>
                    {onCancelBooking && (
                      <button 
                        onClick={() => onCancelBooking(b.id || idx)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#ef4444',
                          fontSize: '12px',
                          fontWeight: '600',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                      >
                        <Trash2 size={13} /> Cancel
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
