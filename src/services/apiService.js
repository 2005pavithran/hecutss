// =========================================================
// hecutss.in — API Service & Backend Mock Adapter
// Recreates the exact backend contracts defined in tech stack spec
// =========================================================

// Initial Mock Vendor Dataset
const INITIAL_VENDORS = [
  {
    vendor_id: "v101",
    shop_name: "The Urban Groomer Salon & Barber",
    category: "Haircut & Beard",
    shop_image: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=800&q=80",
    rating: 4.8,
    reviews_count: 142,
    address: "Indiranagar 100ft Road, Bengaluru",
    lat: 12.9784,
    lng: 77.6408,
    phone: "+91 98765 43210"
  },
  {
    vendor_id: "v102",
    shop_name: "Velvet Cuts & Spa Lounge",
    category: "Styling & Spa",
    shop_image: "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=800&q=80",
    rating: 4.9,
    reviews_count: 210,
    address: "Koramangala 5th Block, Bengaluru",
    lat: 12.9352,
    lng: 77.6245,
    phone: "+91 98123 76543"
  },
  {
    vendor_id: "v103",
    shop_name: "Blade & Comb Heritage Barber",
    category: "Classic Barber",
    shop_image: "https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=800&q=80",
    rating: 4.7,
    reviews_count: 98,
    address: "MG Road, Brigade Junction, Bengaluru",
    lat: 12.9756,
    lng: 77.6066,
    phone: "+91 99887 11223"
  },
  {
    vendor_id: "v104",
    shop_name: "Luxe & Fade Unisex Studio",
    category: "Haircut & Color",
    shop_image: "https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&w=800&q=80",
    rating: 4.6,
    reviews_count: 85,
    address: "HSR Layout Sector 1, Bengaluru",
    lat: 12.9121,
    lng: 77.6445,
    phone: "+91 97654 32109"
  },
  {
    vendor_id: "v105",
    shop_name: "Aura Salon & Head Spa",
    category: "Spa & Facial",
    shop_image: "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=800&q=80",
    rating: 4.9,
    reviews_count: 176,
    address: "Jayanagar 4th Block, Bengaluru",
    lat: 12.9250,
    lng: 77.5938,
    phone: "+91 91234 56789"
  },
  {
    vendor_id: "v106",
    shop_name: "Crown & Scissor Hair Crafting",
    category: "Haircut & Styling",
    shop_image: "https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&w=800&q=80",
    rating: 4.7,
    reviews_count: 114,
    address: "Whitefield Main Road, Bengaluru",
    lat: 12.9698,
    lng: 77.7499,
    phone: "+91 95432 10987"
  }
];

// Available Time Slots per Vendor
const SLOTS_MAP = {
  v101: [
    { id: "s101", slot_time: "10:00 AM - 10:45 AM", period: "Morning" },
    { id: "s102", slot_time: "11:00 AM - 11:45 AM", period: "Morning" },
    { id: "s103", slot_time: "02:00 PM - 02:45 PM", period: "Afternoon" },
    { id: "s104", slot_time: "04:30 PM - 05:15 PM", period: "Evening" },
    { id: "s105", slot_time: "06:00 PM - 06:45 PM", period: "Evening" }
  ],
  v102: [
    { id: "s201", slot_time: "10:30 AM - 11:15 AM", period: "Morning" },
    { id: "s202", slot_time: "01:30 PM - 02:15 PM", period: "Afternoon" },
    { id: "s203", slot_time: "03:00 PM - 03:45 PM", period: "Afternoon" },
    { id: "s204", slot_time: "07:00 PM - 07:45 PM", period: "Evening" }
  ],
  v103: [
    { id: "s301", slot_time: "09:30 AM - 10:15 AM", period: "Morning" },
    { id: "s302", slot_time: "12:00 PM - 12:45 PM", period: "Afternoon" },
    { id: "s303", slot_time: "05:00 PM - 05:45 PM", period: "Evening" }
  ]
};

// Default fallback slots for vendors without explicit lists
const DEFAULT_SLOTS = [
  { id: "s_df1", slot_time: "10:00 AM - 10:45 AM", period: "Morning" },
  { id: "s_df2", slot_time: "11:30 AM - 12:15 PM", period: "Morning" },
  { id: "s_df3", slot_time: "02:30 PM - 03:15 PM", period: "Afternoon" },
  { id: "s_df4", slot_time: "05:00 PM - 05:45 PM", period: "Evening" },
  { id: "s_df5", slot_time: "06:30 PM - 07:15 PM", period: "Evening" }
];

// Available Services per Vendor
const SERVICES_MAP = {
  v101: [
    { id: "srv1", service_name: "Signature Haircut & Wash", price: 349 },
    { id: "srv2", service_name: "Beard Sculpting & Hot Towel Shave", price: 249 },
    { id: "srv3", service_name: "Charcoal Face Clean-up", price: 399 },
    { id: "srv4", service_name: "Hair Color & Gloss Finish", price: 699 }
  ],
  v102: [
    { id: "srv5", service_name: "Executive Haircut & Styling", price: 449 },
    { id: "srv6", service_name: "Deep Conditioning Head Massage", price: 499 },
    { id: "srv7", service_name: "Royal Facial Treatment", price: 799 }
  ]
};

const DEFAULT_SERVICES = [
  { id: "srv_df1", service_name: "Classic Men's Haircut", price: 299 },
  { id: "srv_df2", service_name: "Beard Trim & Line-up", price: 199 },
  { id: "srv_df3", service_name: "Head Spa & Scalp Massage (20m)", price: 349 },
  { id: "srv_df4", service_name: "De-tan Glow Spa Treatment", price: 499 }
];

// In-memory ratings store
const RATINGS_STORE = {};

/**
 * Endpoint: fetch_vendors.php
 * GET returns array of vendors
 */
export async function fetchVendors() {
  await new Promise(res => setTimeout(res, 300));
  return INITIAL_VENDORS.map(v => {
    const customRating = RATINGS_STORE[v.vendor_id];
    return {
      ...v,
      rating: customRating ? customRating.rating : v.rating,
      reviews_count: customRating ? v.reviews_count + 1 : v.reviews_count
    };
  });
}

/**
 * Endpoint: fetch_availables.php?vendor_id=
 * GET returns array of slots ({ id, slot_time, period })
 */
export async function fetchAvailables(vendorId) {
  await new Promise(res => setTimeout(res, 200));
  return SLOTS_MAP[vendorId] || DEFAULT_SLOTS;
}

/**
 * Endpoint: fetch_services.php?vendor_id=
 * GET returns array of services ({ id, service_name, price })
 */
export async function fetchServices(vendorId) {
  await new Promise(res => setTimeout(res, 200));
  return SERVICES_MAP[vendorId] || DEFAULT_SERVICES;
}

/**
 * Endpoint: submit_rating.php
 * POST (vendor_id, rating)
 */
export async function submitRating(vendorId, rating) {
  await new Promise(res => setTimeout(res, 300));
  RATINGS_STORE[vendorId] = {
    rating: parseFloat(rating),
    timestamp: new Date().toISOString()
  };
  return "Rating submitted successfully!";
}

/**
 * Endpoint: createbooking.php
 * POST FormData { name, number, selectedSlot, selectedServices, vendor_id }
 * Returns { success, booking_id, timeslot_id, order_id, amount, razorpay_key, message }
 */
export async function createBooking(payload) {
  await new Promise(res => setTimeout(res, 400));
  
  const bookingId = "HCB_" + Math.floor(100000 + Math.random() * 900000);
  const orderId = "order_hc_" + Math.random().toString(36).substring(2, 12);
  const amountPaise = (payload.totalAmount || 349) * 100; // in paise

  return {
    success: true,
    booking_id: bookingId,
    timeslot_id: payload.selectedSlot,
    order_id: orderId,
    amount: amountPaise,
    razorpay_key: "rzp_test_hecutss_demo_key",
    message: "Order created successfully"
  };
}

/**
 * Endpoint: payment_success.php
 * POST JSON { booking_id, timeslot_id, razorpay_payment_id, razorpay_order_id, razorpay_signature }
 * Returns { success, message }
 */
export async function paymentSuccess(payload) {
  await new Promise(res => setTimeout(res, 400));
  return {
    success: true,
    message: "Booking Confirmed! Payment verified successfully."
  };
}
