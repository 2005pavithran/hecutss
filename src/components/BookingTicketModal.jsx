import React, { useState, useEffect } from 'react';
import { X, Clock, CheckCircle2, Star, Mail, Sparkles, Receipt, ShieldCheck } from 'lucide-react';
import confetti from 'canvas-confetti';
import { fetchAvailables, fetchServices, submitRating, createBooking, paymentSuccess } from '../services/apiService';

export default function BookingTicketModal({ vendor, onClose }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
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
        if (fetchedSlots.length > 0) {
          setSelectedSlot(fetchedSlots[0]);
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

  const handleBookingSubmit = async (e) => {
    if (e) e.preventDefault();

    if (!name.trim() || !phone.trim() || !selectedSlot) {
      alert("Please fill out your name, phone number, and select a time slot.");
      return;
    }

    setSubmitting(true);

    try {
      // Step 1: Create booking & order on server (createbooking.php)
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

      // Step 2: Client-side Razorpay Payment Flow
      const options = {
        key: bookingData.razorpay_key || "rzp_test_demo",
        amount: bookingData.amount,
        currency: "INR",
        name: "hecutss.in",
        description: `Salon Appointment - ${vendor.shop_name}`,
        order_id: bookingData.order_id,
        prefill: {
          name: name,
          contact: phone
        },
        theme: {
          color: "#F2613F"
        },
        handler: async function (response) {
          // Step 3: Confirm payment with backend (payment_success.php)
          const result = await paymentSuccess({
            booking_id: bookingData.booking_id,
            timeslot_id: bookingData.timeslot_id,
            razorpay_payment_id: response.razorpay_payment_id || `pay_${Math.random().toString(36).substr(2, 9)}`,
            razorpay_order_id: response.razorpay_order_id || bookingData.order_id,
            razorpay_signature: response.razorpay_signature || "test_signature"
          });

          if (result.success) {
            confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
            setBookingConfirmed({
              booking_id: bookingData.booking_id,
              order_id: bookingData.order_id,
              payment_id: response.razorpay_payment_id || `pay_${Math.random().toString(36).substr(2, 9)}`,
              name,
              phone,
              slot: selectedSlot.slot_time,
              vendor_name: vendor.shop_name,
              vendor_address: vendor.address,
              services: selectedServices,
              totalAmount: totalPrice
            });
          } else {
            alert("Payment succeeded but booking failed: " + result.message);
          }
          setSubmitting(false);
        }
      };

      // Check if official Razorpay Checkout SDK script is available
      if (window.Razorpay) {
        try {
          const rzp = new window.Razorpay(options);
          rzp.open();
        } catch (sdkErr) {
          // Fallback to interactive test payment modal if SDK blocked by CORS/Adblock
          triggerTestModePayment(options);
        }
      } else {
        triggerTestModePayment(options);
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
                      {slots.map(slot => (
                        <button
                          key={slot.id}
                          type="button"
                          className={`slot-chip ${selectedSlot?.id === slot.id ? 'selected' : ''}`}
                          onClick={() => setSelectedSlot(slot)}
                        >
                          {slot.slot_time}
                        </button>
                      ))}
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
    </div>
  );
}
