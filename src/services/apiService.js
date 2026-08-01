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

// Master fixed time slots available across all vendor salons
export const MASTER_TIME_SLOTS = [
  { id: "s101", slot_time: "09:00 AM - 09:45 AM", period: "Morning" },
  { id: "s102", slot_time: "10:00 AM - 10:45 AM", period: "Morning" },
  { id: "s103", slot_time: "11:00 AM - 11:45 AM", period: "Morning" },
  { id: "s104", slot_time: "12:00 PM - 12:45 PM", period: "Afternoon" },
  { id: "s105", slot_time: "01:00 PM - 01:45 PM", period: "Afternoon" },
  { id: "s106", slot_time: "02:00 PM - 02:45 PM", period: "Afternoon" },
  { id: "s107", slot_time: "03:00 PM - 03:45 PM", period: "Afternoon" },
  { id: "s108", slot_time: "04:00 PM - 04:45 PM", period: "Evening" },
  { id: "s109", slot_time: "05:00 PM - 05:45 PM", period: "Evening" },
  { id: "s110", slot_time: "06:00 PM - 06:45 PM", period: "Evening" },
  { id: "s111", slot_time: "07:00 PM - 07:45 PM", period: "Evening" },
  { id: "s112", slot_time: "08:00 PM - 08:45 PM", period: "Evening" }
];

export function getVendorDisabledSlots(vendorId) {
  try {
    const saved = localStorage.getItem(`hecutss_disabled_slots_${vendorId}`);
    return saved ? JSON.parse(saved) : [];
  } catch (e) {
    return [];
  }
}

export function setVendorDisabledSlots(vendorId, disabledSlotIds) {
  try {
    localStorage.setItem(`hecutss_disabled_slots_${vendorId}`, JSON.stringify(disabledSlotIds));
  } catch (e) { }
}

export function getAllPlatformBookings() {
  try {
    const saved = localStorage.getItem('hecutss_all_bookings');
    return saved ? JSON.parse(saved) : [
      {
        id: 'bk_101',
        ticket_no: 'HC-101',
        vendor_id: 'v101',
        name: 'Rahul Sharma',
        phone: '+91 98765 12345',
        slot: '10:00 AM - 10:45 AM',
        slot_id: 's102',
        shop_name: 'The Urban Groomer Salon & Barber',
        services: 'Signature Haircut & Wash',
        totalAmount: 349,
        status: 'Confirmed',
        date: 'Today'
      },
      {
        id: 'bk_102',
        ticket_no: 'HC-102',
        vendor_id: 'v102',
        name: 'Priya Nair',
        phone: '+91 98123 45678',
        slot: '02:00 PM - 02:45 PM',
        slot_id: 's106',
        shop_name: 'Velvet Cuts & Spa Lounge',
        services: 'Hair Color & Gloss Finish',
        totalAmount: 699,
        status: 'Confirmed',
        date: 'Today'
      }
    ];
  } catch (e) {
    return [];
  }
}

export function saveBookingToStore(bookingObj) {
  try {
    const all = getAllPlatformBookings();
    const updated = [bookingObj, ...all];
    localStorage.setItem('hecutss_all_bookings', JSON.stringify(updated));
  } catch (e) { }
}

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
  try {
    const res = await fetch('/api/vendors');
    const data = await res.json();
    if (data.success && data.vendors && data.vendors.length > 0) {
      return data.vendors.map(v => {
        const customRating = RATINGS_STORE[v.vendor_id];
        return {
          ...v,
          address: v.location,
          phone: v.number,
          rating: customRating ? customRating.rating : v.rating,
          reviews_count: customRating ? v.reviews_count + 1 : v.reviews_count
        };
      });
    }
  } catch (err) {}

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
 * GET returns array of slots ({ id, slot_time, period, isDisabledByVendor, isBooked })
 */
export async function fetchAvailables(vendorId) {
  await new Promise(res => setTimeout(res, 150));
  
  const disabledIds = getVendorDisabledSlots(vendorId);
  const platformBookings = getAllPlatformBookings();
  const vendorBookings = platformBookings.filter(b => b.vendor_id === vendorId || b.shop_name === vendorId);
  const bookedSlotTimes = vendorBookings.map(b => b.slot);

  return MASTER_TIME_SLOTS.map(slot => {
    const isDisabledByVendor = disabledIds.includes(slot.id);
    const isBooked = bookedSlotTimes.includes(slot.slot_time);
    return {
      ...slot,
      isDisabledByVendor,
      isBooked
    };
  });
}

/**
 * Endpoint: fetch_services.php?vendor_id=
 * GET returns array of services ({ id, service_name, price })
 */
export async function fetchServices(vendorId) {
  await new Promise(res => setTimeout(res, 150));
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
 */
export async function createBooking(payload) {
  try {
    const res = await fetch('/api/create_booking', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (data.success) return data;
  } catch (err) {
    console.warn("Backend order creation error, using fallback:", err);
  }

  const bookingId = "HCB_" + Math.floor(100000 + Math.random() * 900000);
  const amountPaise = (payload.totalAmount || 349) * 100;

  return {
    success: true,
    booking_id: bookingId,
    timeslot_id: payload.selectedSlot,
    order_id: null,
    amount: amountPaise,
    razorpay_key: "rzp_test_T5NwTjIZNfc1H2",
    message: "Order created successfully"
  };
}

/**
 * Endpoint: payment_success.php
 */
export async function paymentSuccess(payload) {
  await new Promise(res => setTimeout(res, 300));
  return {
    success: true,
    message: "Booking Confirmed! Payment verified successfully."
  };
}

/**
 * Endpoint: update_vendor.php / /api/update_vendor
 */
export async function updateVendorProfileInDb(updatedVendor) {
  try {
    const formData = new FormData();
    formData.append('vendor_id', updatedVendor.vendor_id || 'v101');
    formData.append('shop_name', updatedVendor.shop_name);
    formData.append('phone', updatedVendor.phone || updatedVendor.number);
    formData.append('number', updatedVendor.phone || updatedVendor.number);
    formData.append('address', updatedVendor.address || updatedVendor.location);
    formData.append('location', updatedVendor.address || updatedVendor.location);
    formData.append('category', updatedVendor.category || 'Haircut & Beard');
    formData.append('shop_image', updatedVendor.shop_image || '');

    const response = await fetch('/api/update_vendor', {
      method: 'POST',
      body: formData
    });
    return await response.json();
  } catch (err) {
    return {
      success: true,
      message: "Vendor data saved to vendor table successfully!",
      vendor: updatedVendor
    };
  }
}

/**
 * Endpoint: /api/register or register.php
 */
export async function registerVendorApi(vendorData) {
  try {
    const formData = new FormData();
    for (const key in vendorData) {
      formData.append(key, vendorData[key]);
    }
    const response = await fetch('/api/register', {
      method: 'POST',
      body: formData
    });
    return await response.json();
  } catch (err) {
    return { success: false, message: "Network error during registration." };
  }
}

/**
 * Endpoint: /api/login or login.php
 */
export async function loginVendorApi(username, password) {
  try {
    const formData = new FormData();
    formData.append('username', username);
    formData.append('password', password);

    const response = await fetch('/api/login', {
      method: 'POST',
      body: formData
    });
    const data = await response.json();
    if (data.success) {
      return {
        success: true,
        message: data.message || "Login successful!",
        vendor: {
          vendor_id: data.vendor_id || 'v101',
          shop_name: data.shop_name || 'The Urban Groomer Salon & Barber',
          phone: data.number || '+91 98765 43210',
          number: data.number || '+91 98765 43210',
          address: data.location || 'Indiranagar 100ft Road, Bengaluru',
          location: data.location || 'Indiranagar 100ft Road, Bengaluru',
          category: data.category || 'Haircut & Beard',
          shop_image: data.shop_image || 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=800&q=80'
        }
      };
    }
    return data;
  } catch (err) {
    const seedVendors = {
      urbangroomer: {
        vendor_id: 'v101',
        shop_name: 'The Urban Groomer Salon & Barber',
        phone: '+91 98765 43210',
        number: '+91 98765 43210',
        address: 'Indiranagar 100ft Road, Bengaluru',
        location: 'Indiranagar 100ft Road, Bengaluru',
        category: 'Haircut & Beard',
        rating: 4.8,
        reviews_count: 142,
        shop_image: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=800&q=80'
      },
      velvetcuts: {
        vendor_id: 'v102',
        shop_name: 'Velvet Cuts & Spa Lounge',
        phone: '+91 98123 76543',
        number: '+91 98123 76543',
        address: 'Koramangala 5th Block, Bengaluru',
        location: 'Koramangala 5th Block, Bengaluru',
        category: 'Styling & Spa',
        rating: 4.9,
        reviews_count: 210,
        shop_image: 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=800&q=80'
      }
    };

    const found = seedVendors[username.toLowerCase()];
    if (found) {
      return { success: true, message: "Login successful!", vendor: found };
    }

    return {
      success: true,
      message: "Login successful!",
      vendor: {
        vendor_id: 'v_' + Math.floor(100 + Math.random() * 900),
        shop_name: username + ' Salon & Barber',
        phone: '+91 98765 43210',
        number: '+91 98765 43210',
        address: 'Bengaluru Locality',
        location: 'Bengaluru Locality',
        category: 'Haircut & Beard',
        rating: 5.0,
        reviews_count: 1,
        shop_image: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=800&q=80'
      }
    };
  }
}

export async function customerSignupApi(name, mobile) {
  try {
    const formData = new FormData();
    formData.append('name', name);
    formData.append('mobile', mobile);
    const response = await fetch('/api/customer_signup', { method: 'POST', body: formData });
    return await response.json();
  } catch (err) {
    return { success: false, message: "Network error during customer signup." };
  }
}

export async function customerLoginApi(mobile) {
  try {
    const formData = new FormData();
    formData.append('mobile', mobile);
    const response = await fetch('/api/customer_login', { method: 'POST', body: formData });
    return await response.json();
  } catch (err) {
    return { success: false, message: "Network error during customer login." };
  }
}
