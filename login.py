# =========================================================
# hecutss.in — Vendor Partner Login Backend Handler (Python / Flask)
# Handles authentication from VendorAuthModal sign in
# =========================================================

from flask import Flask, request, jsonify
from flask_cors import CORS
import mysql.connector
from mysql.connector import Error
import bcrypt

app = Flask(__name__)
CORS(app)  # Replaces header("Access-Control-Allow-Origin: *")

# Database Configuration (Matching login.php)
DB_CONFIG = {
    'host': 'localhost',
    'user': 'root',
    'password': '',
    'database': 'hecutss'
}

def get_db_connection():
    """Establishes connection to MySQL database."""
    return mysql.connector.connect(**DB_CONFIG)

@app.route('/login.php', methods=['POST'])
@app.route('/api/login', methods=['POST'])
def login_vendor():
    """Handles vendor login request."""
    
    # Retrieve form data or JSON body
    data = request.form if request.form else request.get_json(silent=True) or {}

    username = data.get('username', '').strip()
    password = data.get('password', '').strip()

    if not username or not password:
        return jsonify({"success": False, "message": "Username and password are required."}), 400

    conn = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        # Query vendor record
        query = "SELECT id, vendor_id, username, password, shop_name, status FROM vendors WHERE username = %s"
        cursor.execute(query, (username,))
        row = cursor.fetchone()

        cursor.close()
        conn.close()

        if row:
            stored_password = row['password']
            password_matches = False

            # Verify bcrypt hash or plaintext fallback if legacy
            if stored_password.startswith('$2b$') or stored_password.startswith('$2a$'):
                password_matches = bcrypt.checkpw(password.encode('utf-8'), stored_password.encode('utf-8'))
            else:
                password_matches = (stored_password == password)

            if password_matches:
                return jsonify({
                    "success": True,
                    "message": "Login successful!",
                    "vendor_id": row['vendor_id'],
                    "shop_name": row['shop_name'],
                    "status": row['status']
                }), 200
            else:
                return jsonify({"success": False, "message": "Invalid password."}), 401
        else:
            return jsonify({"success": False, "message": "Vendor username not found."}), 404

    except Error as e:
        if conn and conn.is_connected():
            conn.close()
        return jsonify({"success": False, "message": f"Database connection failed: {str(e)}"}), 500

if __name__ == '__main__':
    print("Starting Vendor Login API Server on http://localhost:5000")
    app.run(host='0.0.0.0', port=5000, debug=True)
