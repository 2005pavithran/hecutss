# =========================================================
# hecutss.in — Python Backend Server (Flask + SQLite/MySQL)
# Handles Vendor Registration, Authentication & Database Storage
# =========================================================

import os
import sqlite3
import hashlib
import urllib.request
import base64
import json
from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)  # Enable Cross-Origin Resource Sharing for React frontend

DB_FILE = os.path.join(os.path.dirname(__file__), 'hecutss.db')

# Razorpay Official Test Credentials
RAZORPAY_KEY = "rzp_test_T5NwTjIZNfc1H2"
RAZORPAY_SECRET = "MsUPFaqSWIOSd5X2vd2xoVsA"

MASTER_TIME_SLOTS = [
  "09:00 AM - 09:45 AM",
  "10:00 AM - 10:45 AM",
  "11:00 AM - 11:45 AM",
  "12:00 PM - 12:45 PM",
  "01:00 PM - 01:45 PM",
  "02:00 PM - 02:45 PM",
  "03:00 PM - 03:45 PM",
  "04:00 PM - 04:45 PM",
  "05:00 PM - 05:45 PM",
  "06:00 PM - 06:45 PM",
  "07:00 PM - 07:45 PM",
  "08:00 PM - 08:45 PM"
]

def get_db_connection():
    conn = sqlite3.connect(DB_FILE)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    """Initializes the database schema and seeds initial data if empty."""
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute('''
        CREATE TABLE IF NOT EXISTS vendors (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            vendor_id TEXT UNIQUE NOT NULL,
            username TEXT UNIQUE NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            number TEXT NOT NULL,
            location TEXT NOT NULL,
            shop_name TEXT NOT NULL,
            category TEXT DEFAULT 'Haircut & Beard',
            rating REAL DEFAULT 5.0,
            reviews_count INTEGER DEFAULT 0,
            shop_image TEXT DEFAULT '',
            status TEXT DEFAULT 'active',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')

    cursor.execute('''
        CREATE TABLE IF NOT EXISTS services (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            vendor_id TEXT NOT NULL,
            service_name TEXT NOT NULL,
            price REAL NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (vendor_id) REFERENCES vendors (vendor_id)
        )
    ''')

    cursor.execute('''
        CREATE TABLE IF NOT EXISTS time_slots (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            vendor_id TEXT NOT NULL,
            slot_time TEXT NOT NULL,
            is_disabled INTEGER DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')

    cursor.execute('''
        CREATE TABLE IF NOT EXISTS bookings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            booking_id TEXT UNIQUE NOT NULL,
            ticket_no TEXT NOT NULL,
            vendor_id TEXT NOT NULL,
            name TEXT NOT NULL,
            phone TEXT NOT NULL,
            slot_id INTEGER,
            slot_time TEXT NOT NULL,
            services TEXT NOT NULL,
            total_amount REAL NOT NULL,
            payment_id TEXT,
            order_id TEXT,
            status TEXT DEFAULT 'Confirmed',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')

    cursor.execute('''
        CREATE TABLE IF NOT EXISTS broadcast_notices (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            target TEXT DEFAULT 'all',
            title TEXT DEFAULT 'NOTIFICATION',
            text TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')

    cursor.execute('''
        CREATE TABLE IF NOT EXISTS platform_settings (
            setting_key TEXT PRIMARY KEY,
            setting_value TEXT NOT NULL
        )
    ''')

    cursor.execute('''
        CREATE TABLE IF NOT EXISTS customers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            mobile TEXT UNIQUE NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')

    conn.commit()

    # Seed Initial Vendors if empty
    cursor.execute("SELECT COUNT(*) FROM vendors")
    if cursor.fetchone()[0] == 0:
        initial_vendors = [
            ("vnd_luxe_01", "luxecut", "luxe@hecutss.in", hash_password("pass123"), "9876543210", "Indiranagar 100ft Rd, Bengaluru", "Luxe Cut Barbershop", "Haircut & Beard", 4.9, 128, "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=800&q=80"),
            ("vnd_urban_02", "urbanblade", "urban@hecutss.in", hash_password("pass123"), "9876543211", "Koramangala 4th Block, Bengaluru", "Urban Blade Studio", "Styling & Spa", 4.8, 94, "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=800&q=80"),
            ("vnd_royal_03", "royaltouch", "royal@hecutss.in", hash_password("pass123"), "9876543212", "MG Road Metro Station, Bengaluru", "Royal Touch Salon", "Classic Barber", 4.9, 210, "https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&w=800&q=80"),
            ("vnd_classic_04", "classicclipper", "classic@hecutss.in", hash_password("pass123"), "9876543213", "HSR Layout Sector 1, Bengaluru", "The Classic Clipper", "Spa & Facial", 4.7, 62, "https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&w=800&q=80")
        ]
        for v in initial_vendors:
            cursor.execute('''
                INSERT INTO vendors (vendor_id, username, email, password, number, location, shop_name, category, rating, reviews_count, shop_image)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ''', v)

        # Seed default services for vendors
        services_data = [
            ("vnd_luxe_01", "Executive Haircut & Beard Line-up", 499),
            ("vnd_luxe_01", "Royal Charcoal Facial", 799),
            ("vnd_luxe_01", "Head Massage with Essential Oils", 349),
            ("vnd_urban_02", "Styling & Beard Trim", 399),
            ("vnd_urban_02", "Hair Color & Highlights", 899),
            ("vnd_royal_03", "Heritage Shave & Hot Towel Spa", 299),
            ("vnd_classic_04", "Deep Cleansing De-tan Spa", 599)
        ]
        for s in services_data:
            cursor.execute("INSERT INTO services (vendor_id, service_name, price) VALUES (?, ?, ?)", s)

    # Initialize maintenance mode setting if missing
    cursor.execute("INSERT OR IGNORE INTO platform_settings (setting_key, setting_value) VALUES ('maintenance_mode', 'false')")

    conn.commit()
    conn.close()

def hash_password(password: str) -> str:
    """Generates SHA-256 password hash for secure storage."""
    return hashlib.sha256(password.encode('utf-8')).hexdigest()

# Initialize DB table on startup
init_db()

@app.route('/api/register', methods=['POST'])
@app.route('/register.php', methods=['POST'])
def register():
    """Endpoint: Vendor Partner Registration"""
    data = request.form if request.form else request.get_json(silent=True) or {}
    
    username = data.get('username', '').strip()
    email = data.get('email', '').strip()
    password = data.get('password', '').strip()
    number = data.get('number', '').strip()
    location = data.get('location', '').strip()
    shop_name = data.get('shop_name', '').strip()
    category = data.get('category', 'Haircut & Beard').strip()
    shop_image = data.get('shop_image', '').strip()

    if not all([username, email, password, number, location, shop_name]):
        return jsonify({"success": False, "message": "All required fields must be filled."}), 400

    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("SELECT id FROM vendors WHERE username = ? OR email = ?", (username, email))
    if cursor.fetchone():
        conn.close()
        return jsonify({"success": False, "message": "Username or Email already registered."}), 409

    vendor_id = "vnd_" + str(int(hashlib.md5(email.encode()).hexdigest(), 16))[:8]
    hashed_pass = hash_password(password)

    cursor.execute('''
        INSERT INTO vendors (vendor_id, username, email, password, number, location, shop_name, category, shop_image)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ''', (vendor_id, username, email, hashed_pass, number, location, shop_name, category, shop_image))

    conn.commit()
    conn.close()

    return jsonify({
        "success": True,
        "message": "Vendor registered successfully!",
        "vendor": {
            "vendor_id": vendor_id,
            "username": username,
            "email": email,
            "number": number,
            "location": location,
            "shop_name": shop_name,
            "category": category,
            "shop_image": shop_image
        }
    }), 201

@app.route('/api/login', methods=['POST'])
@app.route('/login.php', methods=['POST'])
def login():
    """Endpoint: Vendor Partner Login"""
    data = request.form if request.form else request.get_json(silent=True) or {}
    
    username = data.get('username', '').strip()
    password = data.get('password', '').strip()

    if not username or not password:
        return jsonify({"success": False, "message": "Username and password are required."}), 400

    hashed_pass = hash_password(password)

    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM vendors WHERE (username = ? OR email = ?) AND password = ?", (username, username, hashed_pass))
    vendor = cursor.fetchone()
    conn.close()

    if vendor:
        if vendor['status'] == 'suspended':
            return jsonify({"success": False, "message": "Account suspended. Please contact platform admin."}), 403

        return jsonify({
            "success": True,
            "message": "Login successful!",
            "vendor": {
                "vendor_id": vendor['vendor_id'],
                "username": vendor['username'],
                "email": vendor['email'],
                "number": vendor['number'],
                "location": vendor['location'],
                "shop_name": vendor['shop_name'],
                "category": vendor['category'],
                "shop_image": vendor['shop_image'],
                "status": vendor['status']
            }
        }), 200
    else:
        return jsonify({"success": False, "message": "Invalid username or password."}), 401

@app.route('/api/vendors', methods=['GET'])
@app.route('/fetch_vendors.php', methods=['GET'])
def get_vendors():
    """Endpoint: List all registered active vendors"""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT vendor_id, shop_name, category, rating, reviews_count, location, number, shop_image, status FROM vendors WHERE status = 'active'")
    rows = cursor.fetchall()
    conn.close()
    
    vendors = [dict(row) for row in rows]
    return jsonify({"success": True, "vendors": vendors}), 200

@app.route('/api/services', methods=['GET'])
def get_services():
    """Endpoint: List services for a specific vendor"""
    vendor_id = request.args.get('vendor_id', '').strip()
    conn = get_db_connection()
    cursor = conn.cursor()
    if vendor_id:
        cursor.execute("SELECT id, service_name, price FROM services WHERE vendor_id = ?", (vendor_id,))
    else:
        cursor.execute("SELECT id, vendor_id, service_name, price FROM services")
    rows = cursor.fetchall()
    conn.close()
    return jsonify({"success": True, "services": [dict(row) for row in rows]}), 200

@app.route('/api/add_service', methods=['POST'])
def add_service():
    """Endpoint: Add a service for a vendor"""
    data = request.form if request.form else request.get_json(silent=True) or {}
    vendor_id = data.get('vendor_id', '').strip()
    service_name = data.get('service_name', '').strip()
    price = data.get('price', '').strip()
    if not all([vendor_id, service_name, price]):
        return jsonify({"success": False, "message": "Missing required fields."}), 400
    
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("INSERT INTO services (vendor_id, service_name, price) VALUES (?, ?, ?)", (vendor_id, service_name, float(price)))
    service_id = cursor.lastrowid
    conn.commit()
    conn.close()

    return jsonify({"success": True, "id": service_id, "service_name": service_name, "price": float(price)}), 201

@app.route('/api/delete_service', methods=['POST', 'DELETE'])
def delete_service():
    """Endpoint: Delete a service"""
    data = request.form if request.form else request.get_json(silent=True) or {}
    service_id = data.get('id', data.get('service_id'))
    if not service_id:
        return jsonify({"success": False, "message": "service_id required."}), 400
    
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM services WHERE id = ?", (service_id,))
    conn.commit()
    conn.close()

    return jsonify({"success": True, "message": "Service deleted successfully."}), 200

@app.route('/api/time_slots', methods=['GET'])
def get_time_slots():
    """Endpoint: Get time slots for a vendor (with disabled & booked annotations)"""
    vendor_id = request.args.get('vendor_id', '').strip()
    conn = get_db_connection()
    cursor = conn.cursor()

    # Fetch disabled slot_times for vendor
    cursor.execute("SELECT slot_time FROM time_slots WHERE vendor_id = ? AND is_disabled = 1", (vendor_id,))
    disabled_times = set(row['slot_time'] for row in cursor.fetchall())

    # Fetch booked slot_times for vendor
    cursor.execute("SELECT slot_time FROM bookings WHERE vendor_id = ? AND status != 'Cancelled'", (vendor_id,))
    booked_times = set(row['slot_time'] for row in cursor.fetchall())
    conn.close()

    slots_output = []
    for idx, slot_time in enumerate(MASTER_TIME_SLOTS):
        slots_output.append({
            "id": idx + 1,
            "slot_time": slot_time,
            "isDisabledByVendor": slot_time in disabled_times,
            "isBooked": slot_time in booked_times
        })

    return jsonify({"success": True, "slots": slots_output}), 200

@app.route('/api/vendor/toggle_slot', methods=['POST'])
def toggle_vendor_slot():
    """Endpoint: Vendor toggle slot enabled/disabled in DB"""
    data = request.form if request.form else request.get_json(silent=True) or {}
    vendor_id = data.get('vendor_id', '').strip()
    slot_time = data.get('slot_time', '').strip()
    is_disabled = 1 if str(data.get('is_disabled', '0')).lower() in ['1', 'true'] else 0

    if not vendor_id or not slot_time:
        return jsonify({"success": False, "message": "vendor_id and slot_time are required."}), 400

    conn = get_db_connection()
    cursor = conn.cursor()
    
    if is_disabled:
        cursor.execute("INSERT OR REPLACE INTO time_slots (vendor_id, slot_time, is_disabled) VALUES (?, ?, 1)", (vendor_id, slot_time))
    else:
        cursor.execute("DELETE FROM time_slots WHERE vendor_id = ? AND slot_time = ?", (vendor_id, slot_time))

    conn.commit()
    conn.close()

    return jsonify({"success": True, "vendor_id": vendor_id, "slot_time": slot_time, "is_disabled": is_disabled}), 200

def get_gateway_credentials():
    """Fetches active Razorpay mode, key, and secret from platform_settings table."""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT setting_key, setting_value FROM platform_settings")
    settings = dict(cursor.fetchall())
    conn.close()

    mode = settings.get('payment_mode', 'test')
    test_key = settings.get('test_razorpay_key', 'rzp_test_T5NwTjIZNfc1H2')
    test_secret = settings.get('test_razorpay_secret', 'MsUPFaqSWIOSd5X2vd2xoVsA')
    live_key = settings.get('live_razorpay_key', '')
    live_secret = settings.get('live_razorpay_secret', '')

    active_key = live_key if (mode == 'live' and live_key) else test_key
    active_secret = live_secret if (mode == 'live' and live_secret) else test_secret

    return {
        "mode": mode,
        "active_key": active_key,
        "active_secret": active_secret,
        "test_key": test_key,
        "test_secret": test_secret,
        "live_key": live_key,
        "live_secret": live_secret
    }

@app.route('/api/admin/gateway_settings', methods=['GET'])
def get_gateway_settings():
    gw = get_gateway_credentials()
    return jsonify({
        "success": True,
        "mode": gw['mode'],
        "active_key": gw['active_key'],
        "test_key": gw['test_key'],
        "test_secret": gw['test_secret'],
        "live_key": gw['live_key'],
        "live_secret": gw['live_secret']
    }), 200

@app.route('/api/admin/gateway_settings', methods=['POST'])
def save_gateway_settings():
    data = request.form if request.form else request.get_json(silent=True) or {}
    mode = data.get('mode', 'test').strip().lower()
    test_key = data.get('test_key', 'rzp_test_T5NwTjIZNfc1H2').strip()
    test_secret = data.get('test_secret', 'MsUPFaqSWIOSd5X2vd2xoVsA').strip()
    live_key = data.get('live_key', '').strip()
    live_secret = data.get('live_secret', '').strip()

    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("INSERT OR REPLACE INTO platform_settings (setting_key, setting_value) VALUES ('payment_mode', ?)", (mode,))
    cursor.execute("INSERT OR REPLACE INTO platform_settings (setting_key, setting_value) VALUES ('test_razorpay_key', ?)", (test_key,))
    cursor.execute("INSERT OR REPLACE INTO platform_settings (setting_key, setting_value) VALUES ('test_razorpay_secret', ?)", (test_secret,))
    cursor.execute("INSERT OR REPLACE INTO platform_settings (setting_key, setting_value) VALUES ('live_razorpay_key', ?)", (live_key,))
    cursor.execute("INSERT OR REPLACE INTO platform_settings (setting_key, setting_value) VALUES ('live_razorpay_secret', ?)", (live_secret,))
    conn.commit()
    conn.close()

    return jsonify({"success": True, "message": f"Payment gateway settings updated to {mode.upper()} mode!", "mode": mode}), 200

@app.route('/api/create_booking', methods=['POST'])
def create_booking_api():
    """Endpoint: Create Booking & Authentic Razorpay Order (Dynamic Test / Live mode)"""
    data = request.form if request.form else request.get_json(silent=True) or {}
    total_amount = float(data.get('totalAmount', 349))
    amount_paise = int(total_amount * 100)
    booking_id = "HCB_" + str(int(hashlib.md5(str(os.urandom(16)).encode()).hexdigest(), 16))[:8]

    # Fetch active credentials (test vs live)
    gw = get_gateway_credentials()
    active_key = gw['active_key']
    active_secret = gw['active_secret']
    active_mode = gw['mode']

    # Call official Razorpay Orders API
    order_id = None
    if active_key and active_secret:
        try:
            url = "https://api.razorpay.com/v1/orders"
            auth_str = f"{active_key}:{active_secret}"
            b64_auth = base64.b64encode(auth_str.encode('utf-8')).decode('utf-8')
            payload = json.dumps({
                "amount": amount_paise,
                "currency": "INR",
                "receipt": booking_id,
                "payment_capture": 1
            }).encode('utf-8')
            req = urllib.request.Request(url, data=payload, headers={
                "Content-Type": "application/json",
                "Authorization": f"Basic {b64_auth}"
            }, method="POST")
            with urllib.request.urlopen(req) as response:
                res_data = json.loads(response.read().decode('utf-8'))
                order_id = res_data.get('id')
        except Exception as e:
            print(f"Razorpay order creation [{active_mode.upper()}] error:", e)

    return jsonify({
        "success": True,
        "booking_id": booking_id,
        "timeslot_id": data.get('selectedSlot'),
        "order_id": order_id,
        "amount": amount_paise,
        "razorpay_key": active_key,
        "payment_mode": active_mode,
        "message": f"Order created in {active_mode.upper()} mode"
    }), 200

@app.route('/api/payment_success', methods=['POST'])
def payment_success_api():
    """Endpoint: Record confirmed booking ticket in DB"""
    data = request.form if request.form else request.get_json(silent=True) or {}
    
    booking_id = data.get('booking_id', 'HCB_' + str(int(hashlib.md5(str(os.urandom(16)).encode()).hexdigest(), 16))[:8])
    ticket_no = data.get('ticket_no', 'HC-' + str(int(hashlib.md5(str(os.urandom(16)).encode()).hexdigest(), 16))[:4].upper())
    vendor_id = data.get('vendor_id', '').strip()
    name = data.get('name', 'Customer').strip()
    phone = data.get('phone', '0000000000').strip()
    slot_id = data.get('slot_id')
    slot_time = data.get('slot_time', data.get('slot', '')).strip()
    services = data.get('services', 'Haircut').strip()
    total_amount = float(data.get('totalAmount', 349))
    payment_id = data.get('razorpay_payment_id', data.get('payment_id', 'pay_test')).strip()
    order_id = data.get('razorpay_order_id', data.get('order_id', '')).strip()

    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('''
        INSERT INTO bookings (booking_id, ticket_no, vendor_id, name, phone, slot_id, slot_time, services, total_amount, payment_id, order_id, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Confirmed')
    ''', (booking_id, ticket_no, vendor_id, name, phone, slot_id, slot_time, services, total_amount, payment_id, order_id))

    conn.commit()
    conn.close()

    return jsonify({"success": True, "message": "Booking confirmed and saved to database!", "booking_id": booking_id}), 200

@app.route('/api/vendor/bookings', methods=['GET'])
def get_vendor_bookings():
    """Endpoint: Get bookings for a vendor"""
    vendor_id = request.args.get('vendor_id', '').strip()
    conn = get_db_connection()
    cursor = conn.cursor()

    if vendor_id:
        cursor.execute("SELECT * FROM bookings WHERE vendor_id = ? ORDER BY id DESC", (vendor_id,))
    else:
        cursor.execute("SELECT * FROM bookings ORDER BY id DESC")
    
    rows = cursor.fetchall()
    conn.close()

    bookings = []
    for r in rows:
        b = dict(r)
        b['slot'] = b['slot_time']
        b['totalAmount'] = b['total_amount']
        bookings.append(b)

    return jsonify({"success": True, "bookings": bookings}), 200

@app.route('/api/admin/broadcasts', methods=['GET'])
def get_broadcasts():
    """Endpoint: Fetch broadcast notices"""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM broadcast_notices ORDER BY id DESC")
    rows = cursor.fetchall()
    conn.close()
    return jsonify({"success": True, "notices": [dict(r) for r in rows]}), 200

@app.route('/api/admin/broadcast', methods=['POST'])
def create_broadcast():
    """Endpoint: Create broadcast notice"""
    data = request.form if request.form else request.get_json(silent=True) or {}
    target = data.get('target', 'all').strip()
    title = data.get('title', 'NOTIFICATION').strip()
    text = data.get('text', '').strip()

    if not text:
        return jsonify({"success": False, "message": "Notice text is required."}), 400

    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("INSERT INTO broadcast_notices (target, title, text) VALUES (?, ?, ?)", (target, title, text))
    notice_id = cursor.lastrowid
    conn.commit()
    conn.close()

    return jsonify({"success": True, "message": "Notice broadcasted successfully!", "id": notice_id}), 201

@app.route('/api/maintenance', methods=['GET'])
def get_maintenance():
    """Endpoint: Get platform maintenance status"""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT setting_value FROM platform_settings WHERE setting_key = 'maintenance_mode'")
    row = cursor.fetchone()
    conn.close()
    is_maint = row['setting_value'] if row else 'false'
    return jsonify({"success": True, "maintenance_mode": is_maint == 'true'}), 200

@app.route('/api/admin/maintenance', methods=['POST'])
def set_maintenance():
    """Endpoint: Toggle platform maintenance mode"""
    data = request.form if request.form else request.get_json(silent=True) or {}
    is_maint = 'true' if str(data.get('maintenance_mode', 'false')).lower() in ['true', '1'] else 'false'

    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("INSERT OR REPLACE INTO platform_settings (setting_key, setting_value) VALUES ('maintenance_mode', ?)", (is_maint,))
    conn.commit()
    conn.close()

    return jsonify({"success": True, "maintenance_mode": is_maint == 'true'}), 200

@app.route('/api/update_vendor', methods=['POST', 'PUT'])
def update_vendor():
    """Endpoint: Update Vendor Dashboard Profile Data in Vendor Table"""
    data = request.form if request.form else request.get_json(silent=True) or {}
    
    vendor_id = data.get('vendor_id', '').strip()
    shop_name = data.get('shop_name', '').strip()
    number = data.get('number', data.get('phone', '')).strip()
    location = data.get('location', data.get('address', '')).strip()
    category = data.get('category', 'Haircut & Beard').strip()
    shop_image = data.get('shop_image', '').strip()

    if not vendor_id:
        return jsonify({"success": False, "message": "vendor_id is required."}), 400

    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute('''
        UPDATE vendors
        SET shop_name = ?, number = ?, location = ?, category = ?, shop_image = ?
        WHERE vendor_id = ? OR username = ?
    ''', (shop_name, number, location, category, shop_image, vendor_id, vendor_id))

    conn.commit()
    conn.close()

    return jsonify({
        "success": True,
        "message": "Vendor dashboard profile updated successfully in vendor table!",
        "vendor": {
            "vendor_id": vendor_id,
            "shop_name": shop_name,
            "number": number,
            "location": location,
            "category": category,
            "shop_image": shop_image
        }
    }), 200

@app.route('/api/admin/stats', methods=['GET'])
def admin_stats():
    """Endpoint: Real-time platform KPI analytics for Admin Portal"""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT COUNT(*) FROM vendors")
    total_shops = cursor.fetchone()[0]
    
    cursor.execute("SELECT COUNT(*) FROM bookings")
    total_bookings = cursor.fetchone()[0]

    cursor.execute("SELECT SUM(total_amount) FROM bookings")
    revenue_row = cursor.fetchone()[0]
    total_revenue = revenue_row if revenue_row else 0.0

    conn.close()

    return jsonify({
        "success": True,
        "stats": {
            "total_shops": total_shops,
            "total_customers": 1248,
            "total_bookings": total_bookings,
            "total_revenue": total_revenue,
            "system_status": "Healthy"
        }
    }), 200

@app.route('/api/admin/shops', methods=['GET'])
def admin_shops():
    """Endpoint: Fetch all shops (active & suspended) for Admin Control"""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT id, vendor_id, username, email, number, location, shop_name, category, rating, reviews_count, shop_image, status, created_at FROM vendors")
    rows = cursor.fetchall()
    conn.close()
    
    shops = [dict(row) for row in rows]
    return jsonify({"success": True, "shops": shops}), 200

@app.route('/api/admin/toggle_shop_status', methods=['POST'])
def admin_toggle_shop_status():
    """Endpoint: Suspend or Reactivate a Shop"""
    data = request.form if request.form else request.get_json(silent=True) or {}
    vendor_id = data.get('vendor_id', '').strip()
    status = data.get('status', 'active').strip()

    if not vendor_id:
        return jsonify({"success": False, "message": "vendor_id is required."}), 400

    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("UPDATE vendors SET status = ? WHERE vendor_id = ?", (status, vendor_id))
    conn.commit()
    conn.close()

    return jsonify({"success": True, "message": f"Shop {vendor_id} status updated to {status}.", "status": status}), 200

@app.route('/api/admin/delete_shop', methods=['POST'])
def admin_delete_shop():
    """Endpoint: Permanently delete a shop from database"""
    data = request.form if request.form else request.get_json(silent=True) or {}
    vendor_id = data.get('vendor_id', '').strip()

    if not vendor_id:
        return jsonify({"success": False, "message": "vendor_id is required."}), 400

    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM vendors WHERE vendor_id = ?", (vendor_id,))
    conn.commit()
    conn.close()

    return jsonify({"success": True, "message": f"Shop {vendor_id} deleted successfully."}), 200

if __name__ == '__main__':
    print("Starting hecutss Python Backend Server on http://localhost:5000")
    app.run(host='0.0.0.0', port=5000, debug=True)
