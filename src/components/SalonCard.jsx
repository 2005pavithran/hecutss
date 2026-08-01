import React from 'react';
import { Star, MapPin, Phone, Ticket } from 'lucide-react';

export default function SalonCard({ vendor, onBookClick }) {
  // Render star ratings
  const renderStars = (rating) => {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const stars = [];

    for (let i = 0; i < fullStars; i++) {
      stars.push(<i key={`full_${i}`} className="fas fa-star"></i>);
    }
    if (hasHalfStar && stars.length < 5) {
      stars.push(<i key="half" className="fas fa-star-half-alt"></i>);
    }
    while (stars.length < 5) {
      stars.push(<i key={`empty_${stars.length}`} className="far fa-star"></i>);
    }
    return stars;
  };

  return (
    <div className="salon-card">
      <div className="salon-card__image">
        <img 
          src={vendor.shop_image || 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=800&q=80'} 
          alt={vendor.shop_name} 
          loading="lazy" 
          onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=800&q=80'; }}
        />
        <span className="salon-card__badge">{vendor.category || 'Salon'}</span>
      </div>

      <div className="salon-card__body">
        <div className="salon-card__header">
          <h3 className="salon-card__name">{vendor.shop_name}</h3>
        </div>

        <div className="salon-card__address">
          <MapPin size={14} color="var(--coral)" />
          <span>{vendor.address}</span>
        </div>

        <div className="salon-card__stars">
          {renderStars(vendor.rating)}
          <span className="salon-card__rating-num">
            {vendor.rating} ({vendor.reviews_count || 42} reviews)
          </span>
        </div>

        <div className="salon-card__info-row">
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Phone size={13} /> {vendor.phone}
          </span>
          <span style={{ color: 'var(--coral)', fontWeight: '600' }}>● Slots Open</span>
        </div>

        <button 
          className="salon-card__cta" 
          onClick={() => onBookClick(vendor)}
        >
          <Ticket size={16} /> Book a slot
        </button>
      </div>
    </div>
  );
}
