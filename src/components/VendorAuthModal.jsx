import React, { useState, useEffect, useRef } from 'react';
import { X, MapPin, Check, LocateFixed, Layers, Compass } from 'lucide-react';
import { loginVendorApi, registerVendorApi } from '../services/apiService';

export default function VendorAuthModal({ initialMode = 'register', onClose, onVendorLoginSuccess }) {
  const [isChecked, setIsChecked] = useState(initialMode === 'login');
  const [location, setLocation] = useState('');
  const [shopNameInput, setShopNameInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  
  // Login credentials state prefilled with sample vendor table credentials
  const [loginUsername, setLoginUsername] = useState('urbangroomer');
  const [loginPassword, setLoginPassword] = useState('vendor123');
  const [loginError, setLoginError] = useState('');

  const [coords, setCoords] = useState({ lat: 12.9716, lng: 77.5946 });
  const [showMapPicker, setShowMapPicker] = useState(false);
  const [detecting, setDetecting] = useState(false);
  const [mapMode, setMapMode] = useState('roadmap'); // 'roadmap' | 'satellite'

  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerInstanceRef = useRef(null);
  const tileLayerRef = useRef(null);

  // GPS Auto-detection helper with automatic pin placement & reverse geocoding
  const handleDetectGPS = (e) => {
    if (e) e.preventDefault();
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }
    setDetecting(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setCoords({ lat, lng });

        // Pan map & animate marker automatically to user's exact GPS location
        if (mapInstanceRef.current && markerInstanceRef.current) {
          mapInstanceRef.current.setView([lat, lng], 16, { animate: true });
          markerInstanceRef.current.setLatLng([lat, lng]);
        }

        await reverseGeocode(lat, lng);
        setDetecting(false);
      },
      (err) => {
        alert("GPS location access denied or unavailable. Please click anywhere on the map to set your location.");
        setDetecting(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  // Reverse Geocoding helper using OpenStreetMap Nominatim
  const reverseGeocode = async (lat, lng) => {
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
      const data = await res.json();
      if (data && data.display_name) {
        const parts = data.display_name.split(',');
        const clean = parts.slice(0, 3).join(',').trim();
        setLocation(clean);
      } else {
        setLocation(`Bengaluru (${lat.toFixed(4)}, ${lng.toFixed(4)})`);
      }
    } catch (e) {
      setLocation(`Bengaluru Locality (${lat.toFixed(4)}, ${lng.toFixed(4)})`);
    }
  };

  // Clear Map Initialization with HD Retina Tiles & Toggleable Satellite View
  useEffect(() => {
    if (showMapPicker && mapContainerRef.current && window.L) {
      const L = window.L;
      const initialLat = coords.lat || 12.9716;
      const initialLng = coords.lng || 77.5946;

      const map = L.map(mapContainerRef.current, {
        zoomControl: true,
        fadeAnimation: true
      }).setView([initialLat, initialLng], 15);

      mapInstanceRef.current = map;

      const tileUrl = mapMode === 'satellite'
        ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
        : 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}@2x.png';

      const tileLayer = L.tileLayer(tileUrl, {
        maxZoom: 19,
        subdomains: 'abcd',
        attribution: mapMode === 'satellite' ? 'Esri Satellite HD' : 'CARTO HD Map'
      }).addTo(map);

      tileLayerRef.current = tileLayer;

      const customPin = L.divIcon({
        className: 'custom-map-marker-pin',
        html: `<div class="pin-inner">📍</div>`,
        iconSize: [36, 36],
        iconAnchor: [18, 36]
      });

      const marker = L.marker([initialLat, initialLng], { 
        draggable: true,
        icon: customPin 
      }).addTo(map);

      markerInstanceRef.current = marker;

      marker.on('dragend', async () => {
        const pos = marker.getLatLng();
        setCoords({ lat: pos.lat, lng: pos.lng });
        await reverseGeocode(pos.lat, pos.lng);
      });

      map.on('click', async (e) => {
        marker.setLatLng(e.latlng);
        setCoords({ lat: e.latlng.lat, lng: e.latlng.lng });
        await reverseGeocode(e.latlng.lat, e.latlng.lng);
      });

      setTimeout(() => map.invalidateSize(), 300);

      return () => {
        map.remove();
        mapInstanceRef.current = null;
        markerInstanceRef.current = null;
      };
    }
  }, [showMapPicker, mapMode]);

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const vendorData = {
      username: formData.get('username'),
      email: formData.get('email'),
      password: formData.get('password'),
      number: formData.get('number'),
      location: formData.get('location'),
      shop_name: formData.get('shop_name'),
      lat: coords.lat,
      lng: coords.lng
    };

    try {
      const res = await registerVendorApi(vendorData);
      if (res && res.success) {
        // Automatically login vendor after registration
        const loginRes = await loginVendorApi(vendorData.username, vendorData.password);
        if (loginRes && loginRes.success && loginRes.vendor) {
          if (onVendorLoginSuccess) onVendorLoginSuccess(loginRes.vendor);
          onClose();
        } else {
          alert("Registration successful, but failed to auto-login. Please sign in.");
          setIsChecked(true); // switch to login mode
        }
      } else {
        alert(res?.message || "Failed to register vendor.");
      }
    } catch (err) {
      alert("Error during registration. Please try again.");
    }
  };

  // Vendor Sign In Submission Handler (Authenticates with Database Table Data)
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoginError('');

    try {
      const res = await loginVendorApi(loginUsername, loginPassword);
      if (res && res.success && res.vendor) {
        if (onVendorLoginSuccess) {
          onVendorLoginSuccess(res.vendor);
        }
        onClose();
      } else {
        setLoginError(res?.message || 'Invalid vendor username or password.');
      }
    } catch (err) {
      setLoginError('Authentication error. Please check credentials.');
    }
  };

  return (
    <div className="hc-modal-backdrop" onClick={onClose}>
      <div className="vendor-auth-wrapper" onClick={e => e.stopPropagation()}>
        <button className="close-btn" onClick={onClose} aria-label="Close modal">
          <X size={18} />
        </button>

        <input 
          type="checkbox" 
          id="chk" 
          checked={isChecked} 
          onChange={(e) => setIsChecked(e.target.checked)} 
        />

        <div className="signup">
          <form onSubmit={handleRegisterSubmit} action="/api/register" method="post">
            <label className="label1" htmlFor="chk"><b>Sign up</b></label>
            <input className="input" type="text" name="username" placeholder="username" id="username" required />
            <input className="input" type="email" name="email" id="email" placeholder="email" required />
            <input className="input" type="password" name="password" placeholder="password" id="password" required />
            <input className="input" type="number" name="number" placeholder="phone number" id="number" value={phoneInput} onChange={e => setPhoneInput(e.target.value)} required />
            
            {/* Location Input with Interactive HD Map Picker Button */}
            <div style={{ width: '78%', margin: '0 auto', position: 'relative' }}>
              <input 
                className="input" 
                style={{ width: '100%', margin: '8px 0', paddingRight: '40px' }}
                type="text" 
                name="location" 
                placeholder="location / address" 
                id="location" 
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                required 
              />
              <button
                type="button"
                className="map-pin-btn"
                onClick={() => setShowMapPicker(!showMapPicker)}
                title="Open HD map picker"
              >
                <MapPin size={16} />
              </button>
            </div>

            <input className="input" type="text" name="shop_name" placeholder="shop name" id="shop_name" value={shopNameInput} onChange={e => setShopNameInput(e.target.value)} required />
            
            {/* Hidden Coordinates */}
            <input type="hidden" name="lat" value={coords.lat} />
            <input type="hidden" name="lng" value={coords.lng} />

            <input id="button" type="submit" className="btn btn-primary" value="Register" />
            
            <center style={{ fontSize: '13px', paddingTop: '4px', color: 'white' }}>
              Already have an account ? <br />
              <u style={{ cursor: 'pointer' }} onClick={() => setIsChecked(true)}>click below to sign in.</u>
            </center>
            <div style={{ textAlign: 'right', paddingRight: '30px', paddingTop: '6px', fontSize: '12px', color: 'rgba(255,255,255,0.85)' }}>
              &copy; hecutss.in
            </div>
          </form>
        </div>

        <div className="login">
          <form onSubmit={handleLoginSubmit} action="/api/login" method="post">
            <label className="label2" htmlFor="chk"><b>Sign in</b></label>
            <div className="group">
              <div className="container">
                <input 
                  className="input" 
                  type="text" 
                  name="username" 
                  placeholder="username (e.g. urbangroomer)" 
                  id="username" 
                  value={loginUsername}
                  onChange={e => setLoginUsername(e.target.value)}
                  required 
                />
                <input 
                  className="input" 
                  type="password" 
                  name="password" 
                  placeholder="password (e.g. vendor123)" 
                  id="password" 
                  value={loginPassword}
                  onChange={e => setLoginPassword(e.target.value)}
                  required 
                />
                
                {loginError && (
                  <div style={{ color: '#ef4444', fontSize: '12px', marginTop: '6px', fontWeight: 'bold' }}>
                    ⚠️ {loginError}
                  </div>
                )}

                <input id="button" type="submit" className="btn btn-primary" value="login" />
              </div>
              <div style={{ textAlign: 'center', fontSize: '11px', color: 'var(--slate)', marginTop: '8px' }}>
                Test credentials: <strong>urbangroomer</strong> / <strong>vendor123</strong>
              </div>
              <div style={{ textAlign: 'right', paddingRight: '30px', fontSize: '12px', color: 'var(--slate)', marginTop: '10px' }}>
                &copy; hecutss.in
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* Clear HD Map Location Picker Modal */}
      {showMapPicker && (
        <div className="map-picker-backdrop" onClick={() => setShowMapPicker(false)}>
          <div className="map-picker-card" onClick={(e) => e.stopPropagation()}>
            <div className="map-picker-header">
              <div>
                <h4 style={{ margin: 0, fontSize: '16px', color: 'var(--charcoal)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Compass size={18} color="var(--coral)" /> Clear HD Map Location Picker
                </h4>
                <p style={{ margin: '2px 0 0 0', fontSize: '12px', color: 'var(--slate)' }}>
                  Click "Use My Location" or click on the map to pin your salon
                </p>
              </div>
              <button className="prompt-close-btn" onClick={() => setShowMapPicker(false)}>
                <X size={16} />
              </button>
            </div>

            {/* GPS Detection Action Bar */}
            <div style={{ padding: '10px 16px', background: 'var(--cream)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <button className="gps-detect-btn" onClick={handleDetectGPS} disabled={detecting}>
                <LocateFixed size={15} /> {detecting ? 'Detecting GPS...' : '📍 Use My Location (Auto-Pin)'}
              </button>

              {/* Map Layer Switcher */}
              <div style={{ display: 'flex', gap: '4px', background: 'var(--white)', padding: '2px', borderRadius: '999px', border: '1px solid var(--line)' }}>
                <button
                  type="button"
                  onClick={() => setMapMode('roadmap')}
                  style={{
                    padding: '3px 10px',
                    fontSize: '11px',
                    fontWeight: 'bold',
                    borderRadius: '999px',
                    border: 'none',
                    cursor: 'pointer',
                    background: mapMode === 'roadmap' ? 'var(--charcoal)' : 'transparent',
                    color: mapMode === 'roadmap' ? 'var(--white)' : 'var(--slate)'
                  }}
                >
                  HD Street
                </button>
                <button
                  type="button"
                  onClick={() => setMapMode('satellite')}
                  style={{
                    padding: '3px 10px',
                    fontSize: '11px',
                    fontWeight: 'bold',
                    borderRadius: '999px',
                    border: 'none',
                    cursor: 'pointer',
                    background: mapMode === 'satellite' ? 'var(--charcoal)' : 'transparent',
                    color: mapMode === 'satellite' ? 'var(--white)' : 'var(--slate)'
                  }}
                >
                  Satellite
                </button>
              </div>
            </div>

            {/* Map Canvas */}
            <div ref={mapContainerRef} style={{ width: '100%', height: '290px', background: '#f5f4f0' }}></div>

            {/* Address Confirmation Footer */}
            <div className="map-picker-footer">
              <div style={{ flex: 1, fontSize: '12px', color: 'var(--charcoal)', fontWeight: '600' }}>
                📍 {location || 'Click map to pin location'}
              </div>
              <button 
                type="button" 
                className="chip-btn active" 
                style={{ padding: '8px 20px', background: 'var(--coral)', color: 'var(--white)', border: 'none', borderRadius: '999px', fontWeight: 'bold', cursor: 'pointer' }}
                onClick={() => setShowMapPicker(false)}
              >
                Confirm Location <Check size={14} style={{ display: 'inline', marginLeft: '4px' }} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
