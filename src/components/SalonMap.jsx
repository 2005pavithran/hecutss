import React, { useEffect, useRef } from 'react';

export default function SalonMap({ vendors, onBookClick }) {
  const mapRef = useRef(null);
  const leafletInstanceRef = useRef(null);

  useEffect(() => {
    if (!window.L || !mapRef.current) return;

    // Center map around Bengaluru default salon coordinates
    if (!leafletInstanceRef.current) {
      const map = window.L.map(mapRef.current).setView([12.9550, 77.6300], 12);

      window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      }).addTo(map);

      leafletInstanceRef.current = map;
    }

    const map = leafletInstanceRef.current;

    // Clear existing markers
    map.eachLayer((layer) => {
      if (layer instanceof window.L.Marker) {
        map.removeLayer(layer);
      }
    });

    // Custom Icon Marker
    const customIcon = window.L.divIcon({
      className: 'custom-leaflet-pin',
      html: `<div style="
        background: linear-gradient(115deg, #F2613F, #E9485F);
        color: white;
        width: 38px;
        height: 38px;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 6px 16px rgba(242,97,63,0.4);
        border: 2px solid white;
      ">
        <span style="transform: rotate(45deg); font-size: 16px;">✂️</span>
      </div>`,
      iconSize: [38, 38],
      iconAnchor: [19, 38],
      popupAnchor: [0, -34]
    });

    // Add markers for vendors
    vendors.forEach((vendor) => {
      if (vendor.lat && vendor.lng) {
        const marker = window.L.marker([vendor.lat, vendor.lng], { icon: customIcon }).addTo(map);

        const popupContent = document.createElement('div');
        popupContent.style.padding = '8px';
        popupContent.style.maxWidth = '220px';
        popupContent.innerHTML = `
          <div style="font-family: 'Fraunces', serif; font-size: 16px; font-weight: bold; margin-bottom: 4px; color: #1B1B1F;">${vendor.shop_name}</div>
          <div style="font-size: 12px; color: #6B6B76; margin-bottom: 8px;">${vendor.address}</div>
          <div style="font-weight: bold; color: #D9A65B; font-size: 13px; margin-bottom: 10px;">★ ${vendor.rating} / 5.0</div>
          <button id="map_btn_${vendor.vendor_id}" style="
            width: 100%;
            background: #1B1B1F;
            color: #FAF4EC;
            border: none;
            border-radius: 999px;
            padding: 8px 0;
            font-weight: 600;
            font-size: 12px;
            cursor: pointer;
          ">Book a slot</button>
        `;

        marker.bindPopup(popupContent);

        marker.on('popupopen', () => {
          const btn = document.getElementById(`map_btn_${vendor.vendor_id}`);
          if (btn) {
            btn.onclick = () => {
              onBookClick(vendor);
            };
          }
        });
      }
    });
  }, [vendors, onBookClick]);

  return (
    <div className="hc-map-container">
      <div ref={mapRef} id="leafletMap"></div>
    </div>
  );
}
