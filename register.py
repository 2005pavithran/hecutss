# =========================================================
# hecutss.in — Vendor Registration Backend Handler (Python / Flask)
# Handles form submission from VendorAuthModal signup
# =========================================================

import random
from flask import Flask, request, jsonify
from flask_cors import CORS
import mysql.connector
from mysql.connector import Error
import bcrypt

app = Flask(__name__)
CORS(app)

# Database Configuration (Matching register.php)
DB_CONFIG = {
    'host': 'localhost',
    'user': 'root',
    'password': '',
    'database': 'hecutss'
}

def get_db_connection():
    """Establishes connection to MySQL database."""
    return mysql.connector.connect(**DB_CONFIG)

@app.route('/register.php', methods=['POST'])
@app.route('/api/register', methods=['POST'])
def register_vendor():
    """Handles vendor registration request."""
    
    # Retrieve form data or JSON body
    data = request.form if request.form else request.get_json(silent=True) or {}

    username  = data.get('username', '').strip()
    email     = data.get('email', '').strip()
    password  = data.get('password', '').strip()
    number    = data.get('number', '').strip()
    location  = data.get('location', '').strip()
    shop_name = data.get('shop_name', '').strip()

    # Validation: Check if any required field is empty
    if not all([username, email, password, number, location, shop_name]):
        return jsonify({"success": False, "message": "Please fill out all required fields."}), 400

    conn = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        # Check if username or email already exists
        check_query = "SELECT id FROM vendors WHERE username = %s OR email = %s"
        cursor.execute(check_query, (username, email))
        if cursor.fetchone():
            cursor.close()
            conn.close()
            return jsonify({"success": False, "message": "Username or email is already registered."}), 400

        # Hash password using Bcrypt (matching PHP's PASSWORD_BCRYPT)
        hashed_password = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
        
        # Generate vendor_id (e.g. v1234)
        vendor_id = f"v{random.randint(1000, 9999)}"

        # Insert new vendor into database
        insert_query = """
            INSERT INTO vendors (vendor_id, username, email, password, number, location, shop_name, status)
            VALUES (%s, %s, %s, %s, %s, %s, %s, 'active')
        """
        cursor.execute(insert_query, (vendor_id, username, email, hashed_password, number, location, shop_name))
        conn.commit()

        cursor.close()
        conn.close()

        return jsonify({
            "success": True,
            "message": "Vendor registration successful!",
            "vendor_id": vendor_id,
            "shop_name": shop_name
        }), 200

    except Error as e:
        if conn and conn.is_connected():
            conn.close()
        return jsonify({"success": False, "message": f"Database error: {str(e)}"}), 500

if __name__ == '__main__':
    print("Starting Vendor Registration API Server on http://localhost:5000")
    app.run(host='0.0.0.0', port=5000, debug=True)
