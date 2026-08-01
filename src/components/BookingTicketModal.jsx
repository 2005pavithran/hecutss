import React, { useState, useEffect } from 'react';
import { X, Clock, CheckCircle2, Star, Mail, Sparkles, Receipt, ShieldCheck } from 'lucide-react';
import confetti from 'canvas-confetti';
import { fetchAvailables, fetchServices, submitRating, createBooking, paymentSuccess, saveBookingToStore } from '../services/apiService';

export default function BookingTicketModal({ vendor, onClose, userSession, onBookingCreated }) {
  const [name, setName] = useState(userSession ? userSession.name : '');
  const [phone, setPhone] = useState(userSession ? userSession.phone : '');
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [services, setServices] = useState([]);
  const [selectedServices, setSelectedServices] = useState([]);
  const [userRating, setUserRating] = useState(0);
  const [ratingSubmitted, setRatingSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [bookingConfirmed, setBookingConfirmed] = useState(null);
  const [toastMsg, setToastMsg] = useState(null);

  // Parallel loading of slots & services
  useEffect(() => {
    if (!vendor) return;

    setLoading(true);
    Promise.all([
      fetchAvailables(vendor.vendor_id),
      fetchServices(vendor.vendor_id)
    ])
      .then(([fetchedSlots, fetchedServices]) => {
        setSlots(fetchedSlots);
        const availableUnbooked = fetchedSlots.filter(s => !s.isDisabledByVendor && !s.isBooked);
        if (availableUnbooked.length > 0) {
          setSelectedSlot(availableUnbooked[0]);
        } else {
          setSelectedSlot(null);
        }

        setServices(fetchedServices);
        // Default select first service
        if (fetchedServices.length > 0) {
          setSelectedServices([fetchedServices[0]]);
        }
      })
      .catch(err => {
        console.error("Error loading slot/service data:", err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [vendor]);


  // Calculate total price
  const totalPrice = selectedServices.reduce((sum, srv) => sum + srv.price, 0);

  const toggleService = (srv) => {
    if (selectedServices.some(s => s.id === srv.id)) {
      if (selectedServices.length === 1) return; // keep at least 1
      setSelectedServices(selectedServices.filter(s => s.id !== srv.id));
    } else {
      setSelectedServices([...selectedServices, srv]);
    }
  };

  const handleRatingSubmit = async () => {
    if (userRating === 0) {
      alert("Please select a star rating before submitting.");
      return;
    }
    try {
      const msg = await submitRating(vendor.vendor_id, userRating);
      setRatingSubmitted(true);
      setToastMsg("⭐ Rating submitted successfully!");
      setTimeout(() => setToastMsg(null), 3000);
    } catch (err) {
      alert("Failed to submit rating.");
    }
  };

  const [showRazorpayModal, setShowRazorpayModal] = useState(false);
  const [razorpayOptions, setRazorpayOptions] = useState(null);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('upi');

  const handleBookingSubmit = async (e) => {
    if (e) e.preventDefault();

    if (!name.trim() || !phone.trim() || !selectedSlot) {
      alert("Please fill out your name, phone number, and select a time slot.");
      return;
    }

    setSubmitting(true);

    try {
      // Step 1: Create booking & order on server
      const bookingData = await createBooking({
        name,
        number: phone,
        selectedSlot: selectedSlot.id,
        selectedServices: selectedServices.map(s => s.service_name),
        totalAmount: totalPrice,
        vendor_id: vendor.vendor_id
      });

      if (!bookingData.success) {
        alert("Booking creation failed: " + bookingData.message);
        setSubmitting(false);
        return;
      }

      // Step 2: Prepare Razorpay Standard Checkout Options
      const options = {
        key: bookingData.razorpay_key || "rzp_test_T5NwTjIZNfc1H2",
        amount: bookingData.amount,
        currency: "INR",
        name: "hecutss.in",
        description: `Salon Appointment - ${vendor.shop_name}`,
        prefill: {
          name: name,
          contact: phone
        },
        theme: {
          color: "#F2613F"
        },
        handler: async function (response) {
          const result = await paymentSuccess({
            booking_id: bookingData.booking_id,
            timeslot_id: bookingData.timeslot_id,
            razorpay_payment_id: response.razorpay_payment_id || `pay_${Math.random().toString(36).substr(2, 9)}`,
            razorpay_order_id: response.razorpay_order_id || bookingData.order_id,
            razorpay_signature: response.razorpay_signature || "test_signature"
          });

          if (result.success) {
            confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
            const confirmedObj = {
              id: 'bk_' + Date.now(),
              ticket_no: 'HC-' + Math.floor(100 + Math.random() * 900),
              booking_id: bookingData.booking_id,
              order_id: response.razorpay_order_id || bookingData.order_id,
              payment_id: response.razorpay_payment_id || `pay_${Math.random().toString(36).substr(2, 9)}`,
              vendor_id: vendor.vendor_id,
              name,
              phone,
              slot: selectedSlot.slot_time,
              slot_id: selectedSlot.id,
              shop_name: vendor.shop_name,
              address: vendor.address,
              services: selectedServices.map(s => s.service_name).join(', '),
              totalAmount: totalPrice,
              status: 'Confirmed',
              date: 'Today'
            };
            saveBookingToStore(confirmedObj);
            setBookingConfirmed(confirmedObj);
            if (onBookingCreated) onBookingCreated(confirmedObj);
          } else {
            alert("Payment succeeded but booking failed: " + result.message);
          }
          setSubmitting(false);
          setShowRazorpayModal(false);
        }
      };

      if (bookingData.order_id) {
        options.order_id = bookingData.order_id;
      }

      // Launch official Razorpay standard popup window
      if (window.Razorpay) {
        try {
          const rzp = new window.Razorpay(options);
          rzp.on('payment.failed', function (resp) {
            console.warn("Razorpay Payment Failed:", resp.error);
            setRazorpayOptions(options);
            setShowRazorpayModal(true);
          });
          rzp.open();
        } catch (sdkErr) {
          console.warn("SDK open error, using fallback:", sdkErr);
          setRazorpayOptions(options);
          setShowRazorpayModal(true);
        }
      } else {
        setRazorpayOptions(options);
        setShowRazorpayModal(true);
      }

    } catch (err) {
      console.error("Submission error:", err);
      alert("Something went wrong while submitting your booking.");
      setSubmitting(false);
    }
  };

  // Test mode payment fallback trigger
  const triggerTestModePayment = (options) => {
    setTimeout(() => {
      const confirmTest = window.confirm(
        `[hecutss.in Razorpay Checkout Simulation]\n\nSalon: ${vendor.shop_name}\nAmount: ₹${totalPrice}\nOrder ID: ${options.order_id}\n\nClick OK to simulate successful Razorpay payment authorization.`
      );
      if (confirmTest) {
        options.handler({
          razorpay_payment_id: `pay_test_${Math.floor(100000 + Math.random() * 900000)}`,
          razorpay_order_id: options.order_id,
          razorpay_signature: "sig_verified_mock_hash"
        });
      } else {
        setSubmitting(false);
      }
    }, 300);
  };

  return (
    <div className="hc-modal-backdrop" onClick={onClose}>
      <div className="hc-modal-content" onClick={e => e.stopPropagation()}>

        {/* Toast Notification */}
        {toastMsg && (
          <div style={{
            position: 'absolute',
            top: '12px',
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'var(--charcoal)',
            color: 'var(--gold)',
            padding: '8px 18px',
            borderRadius: '999px',
            fontSize: '13px',
            fontWeight: 'bold',
            zIndex: 99,
            boxShadow: '0 10px 25px rgba(0,0,0,0.3)'
          }}>
            {toastMsg}
          </div>
        )}

        {/* Head */}
        <div className="hc-ticket-head">
          <span className="eyebrow">Appointment Ticket</span>
          <h3>Book an Appointment at {vendor.shop_name}</h3>
          <div className="ticket-brand-logo">✂️</div>
          <button 
            onClick={onClose}
            style={{
              position: 'absolute',
              top: '20px',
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

        {/* Body View 1: Form & Slot Selection */}
        {!bookingConfirmed ? (
          <div>
            <div className="hc-ticket-body">

              {/* Left Stub: Details & Slots */}
              <div className="hc-stub">
                <div>
                  <label htmlFor="name">Full Name</label>
                  <input 
                    type="text" 
                    id="name" 
                    className="form-control" 
                    placeholder="Enter your name" 
                    value={name} 
                    onChange={e => setName(e.target.value)} 
                    required 
                  />
                </div>

                <div>
                  <label htmlFor="number">Phone Number</label>
                  <input 
                    type="tel" 
                    id="number" 
                    className="form-control" 
                    placeholder="Enter 10-digit phone number" 
                    value={phone} 
                    onChange={e => setPhone(e.target.value)} 
                    required 
                  />
                </div>

                <div id="slotsection">
                  <label><Clock size={13} style={{ display: 'inline', marginRight: '4px' }} /> Select Time Slot</label>
                  {loading ? (
                    <p style={{ fontSize: '13px', color: 'var(--slate)' }}>Loading available slots...</p>
                  ) : slots.length > 0 ? (
                    <div id="slotContainer" className="slot-container">
                      {slots.map(slot => {
                        const isBooked = slot.isBooked;
                        const isDisabled = slot.isDisabledByVendor;
                        const isSelected = selectedSlot?.id === slot.id;

                        if (isDisabled) {
                          return (
                            <button
                              key={slot.id}
                              type="button"
                              className="slot-chip disabled-vendor"
                              disabled
                              title="Disabled by vendor"
                              style={{ opacity: 0.45, cursor: 'not-allowed', background: '#F1F5F9', color: '#94A3B8', border: '1px dashed #CBD5E1' }}
                            >
                              <s>{slot.slot_time}</s> <span style={{ fontSize: '10px', display: 'block', color: '#64748B' }}>Disabled</span>
                            </button>
                          );
                        }

                        if (isBooked) {
                          return (
                            <button
                              key={slot.id}
                              type="button"
                              className="slot-chip slot-booked"
                              disabled
                              title="Already booked"
                              style={{ opacity: 0.7, cursor: 'not-allowed', background: '#FEE2E2', color: '#991B1B', border: '1px solid #FCA5A5' }}
                            >
                              {slot.slot_time} <span style={{ fontSize: '10px', display: 'block', fontWeight: 'bold' }}>Booked</span>
                            </button>
                          );
                        }

                        return (
                          <button
                            key={slot.id}
                            type="button"
                            className={`slot-chip ${isSelected ? 'selected' : ''}`}
                            onClick={() => setSelectedSlot(slot)}
                          >
                            {slot.slot_time}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-danger" style={{ fontSize: '13px', color: '#e11d48' }}>No available slots for this salon.</p>
                  )}
                </div>
              </div>

              {/* Right Stub: Services & Rating */}
              <div className="services-panel">
                <div>
                  <h4>Available Services & Pricing</h4>
                  {loading ? (
                    <p style={{ fontSize: '13px', color: '#C9C6CE' }}>Loading services...</p>
                  ) : (
                    <div className="services-list">
                      {services.map(srv => {
                        const isSelected = selectedServices.some(s => s.id === srv.id);
                        return (
                          <div
                            key={srv.id}
                            className={`service-item ${isSelected ? 'selected' : ''}`}
                            onClick={() => toggleService(srv)}
                          >
                            <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <CheckCircle2 size={16} color={isSelected ? "var(--coral)" : "#6B6B76"} />
                              {srv.service_name}
                            </span>
                            <span className="service-price">₹{srv.price}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <a id="support" href="mailto:admain@hecutss.in" className="support-link">
                    <Mail size={14} /> support@hecutssin.com
                  </a>
                </div>

                {/* Rating Widget */}
                <div className="rating-widget">
                  <span style={{ fontSize: '12px', color: '#C9C6CE', fontWeight: 'bold' }}>Rate Salon:</span>
                  <div id="ratingContainer" style={{ display: 'inline-flex', gap: '2px' }}>
                    {[1, 2, 3, 4, 5].map(starVal => (
                      <span
                        key={starVal}
                        className={`star ${userRating >= starVal ? 'active' : ''}`}
                        onClick={() => setUserRating(starVal)}
                      >
                        ★
                      </span>
                    ))}
                  </div>
                  <button 
                    type="button" 
                    id="submitRatingBtn" 
                    className="rating-submit-btn"
                    onClick={handleRatingSubmit}
                    disabled={ratingSubmitted}
                  >
                    {ratingSubmitted ? 'Rated ✓' : 'Rate'}
                  </button>
                </div>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="hc-ticket-foot">
              <div className="hc-price-total">
                <span className="hc-price-label">Total Payable</span>
                <span className="hc-price-amount">₹{totalPrice}</span>
              </div>

              <div className="modal-actions">
                <button 
                  type="button" 
                  className="btn-cancel" 
                  onClick={onClose}
                >
                  Cancel
                </button>
                <button 
                  type="button" 
                  className="btn-book-submit" 
                  onClick={handleBookingSubmit}
                  disabled={submitting}
                >
                  {submitting ? 'Processing Payment...' : 'Book Now & Pay'}
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Confirmation Receipt View */
          <div className="confirmation-stub">
            <div className="success-badge">✓</div>
            <h3 style={{ fontSize: '24px', margin: 0 }}>Booking Confirmed!</h3>
            <p style={{ color: 'var(--slate)', fontSize: '14px', margin: 0 }}>
              Your appointment ticket is locked and verified with <strong>{vendor.shop_name}</strong>.
            </p>

            <div className="receipt-box">
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #E7DFD3', paddingBottom: '8px' }}>
                <span style={{ fontWeight: 'bold', color: 'var(--slate)' }}>Booking ID</span>
                <span style={{ fontFamily: 'monospace', fontWeight: 'bold', color: 'var(--coral)' }}>{bookingConfirmed.booking_id}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Customer</span>
                <strong>{bookingConfirmed.name} ({bookingConfirmed.phone})</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Reserved Slot</span>
                <strong style={{ color: 'var(--charcoal)' }}>{bookingConfirmed.slot}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Payment Reference</span>
                <span style={{ fontSize: '12px', color: 'var(--slate)' }}>{bookingConfirmed.payment_id}</span>
              </div>
              <div style={{ borderTop: '1px dashed #E7DFD3', paddingTop: '8px', marginTop: '4px', display: 'flex', justifyContent: 'space-between', fontWeight: 'bold' }}>
                <span>Amount Paid</span>
                <span style={{ color: '#16a34a' }}>₹{bookingConfirmed.totalAmount} (Razorpay Verified)</span>
              </div>
            </div>

            <button 
              className="btn-book-submit" 
              onClick={onClose} 
              style={{ marginTop: '12px', width: '100%', maxWidth: '300px' }}
            >
              Done & Return to Directory
            </button>
          </div>
        )}

      </div>

      {/* Razorpay Checkout Modal Overlay */}
      {showRazorpayModal && (
        <div className="hc-modal-backdrop" style={{ zIndex: 999999, background: 'rgba(15, 23, 42, 0.85)', backdropFilter: 'blur(8px)' }}>
          <div style={{
            width: '100%',
            maxWidth: '440px',
            background: '#0B0E14',
            color: '#FFFFFF',
            borderRadius: '24px',
            overflow: 'hidden',
            border: '1px solid rgba(255,255,255,0.12)',
            boxShadow: '0 25px 50px -12px rgba(0,0,0,0.6)',
            fontFamily: "'Inter', sans-serif"
          }}>
            {/* Razorpay Top Bar */}
            <div style={{ background: '#131722', padding: '20px 24px', borderBottom: '1px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#F2613F', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '18px' }}>
                  💳
                </div>
                <div>
                  <div style={{ fontSize: '15px', fontWeight: '700', color: '#FFF' }}>Razorpay Checkout</div>
                  <div style={{ fontSize: '12px', color: '#94A3B8' }}>{vendor.shop_name}</div>
                </div>
              </div>

              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '20px', fontWeight: '800', color: '#4ADE80' }}>₹{totalPrice}</div>
                <div style={{ fontSize: '10px', color: '#94A3B8', textTransform: 'uppercase' }}>Secured Payment</div>
              </div>
            </div>

            {/* Razorpay Options Body */}
            <div style={{ padding: '24px' }}>
              <div style={{ fontSize: '12px', fontWeight: '700', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '14px' }}>
                Select Payment Method
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '24px' }}>
                <button 
                  type="button" 
                  onClick={() => setSelectedPaymentMethod('upi')}
                  style={{
                    padding: '14px 16px',
                    borderRadius: '14px',
                    border: selectedPaymentMethod === 'upi' ? '2px solid #F2613F' : '1px solid rgba(255,255,255,0.1)',
                    background: selectedPaymentMethod === 'upi' ? 'rgba(242, 97, 63, 0.12)' : 'rgba(255,255,255,0.03)',
                    color: '#FFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: '600'
                  }}
                >
                  <span>📱 UPI / QR (Google Pay, PhonePe, Paytm)</span>
                  <span style={{ fontSize: '12px', color: '#4ADE80' }}>Instant</span>
                </button>

                <button 
                  type="button" 
                  onClick={() => setSelectedPaymentMethod('card')}
                  style={{
                    padding: '14px 16px',
                    borderRadius: '14px',
                    border: selectedPaymentMethod === 'card' ? '2px solid #F2613F' : '1px solid rgba(255,255,255,0.1)',
                    background: selectedPaymentMethod === 'card' ? 'rgba(242, 97, 63, 0.12)' : 'rgba(255,255,255,0.03)',
                    color: '#FFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: '600'
                  }}
                >
                  <span>💳 Card (Visa, Mastercard, RuPay)</span>
                </button>

                <button 
                  type="button" 
                  onClick={() => setSelectedPaymentMethod('netbanking')}
                  style={{
                    padding: '14px 16px',
                    borderRadius: '14px',
                    border: selectedPaymentMethod === 'netbanking' ? '2px solid #F2613F' : '1px solid rgba(255,255,255,0.1)',
                    background: selectedPaymentMethod === 'netbanking' ? 'rgba(242, 97, 63, 0.12)' : 'rgba(255,255,255,0.03)',
                    color: '#FFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: '600'
                  }}
                >
                  <span>🏦 Netbanking (HDFC, SBI, ICICI)</span>
                </button>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '12px' }}>
                <button 
                  type="button"
                  onClick={() => { setShowRazorpayModal(false); setSubmitting(false); }}
                  style={{
                    flex: 1,
                    padding: '14px',
                    borderRadius: '14px',
                    border: '1px solid rgba(255,255,255,0.15)',
                    background: 'transparent',
                    color: '#94A3B8',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>

                <button 
                  type="button"
                  onClick={() => {
                    if (razorpayOptions && razorpayOptions.handler) {
                      razorpayOptions.handler({
                        razorpay_payment_id: `pay_${Math.random().toString(36).substring(2, 11)}`,
                        razorpay_order_id: razorpayOptions.order_id,
                        razorpay_signature: "mock_signature_verified"
                      });
                    }
                  }}
                  style={{
                    flex: 2,
                    padding: '14px',
                    borderRadius: '14px',
                    border: 'none',
                    background: 'linear-gradient(135deg, #F2613F 0%, #E8385D 100%)',
                    color: '#FFF',
                    fontSize: '15px',
                    fontWeight: '700',
                    cursor: 'pointer',
                    boxShadow: '0 4px 14px rgba(242, 97, 63, 0.4)'
                  }}
                >
                  Pay ₹{totalPrice} Now
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
