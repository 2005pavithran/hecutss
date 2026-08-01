# =========================================================
# hecutss.in — Update Vendor Dashboard Data in MySQL Vendor Table (Python / Flask)
# =========================================================

from flask import Flask, request, jsonify
from flask_cors import CORS
import mysql.connector
from mysql.connector import Error

app = Flask(__name__)
CORS(app)  # Replaces header("Access-Control-Allow-Origin: *")

# Database Configuration (Matching update_vendor.php)
DB_CONFIG = {
    'host': 'localhost',
    'user': 'root',
    'password': '',
    'database': 'hecutss'
}

def get_db_connection():
    """Establishes connection to MySQL database."""
    return mysql.connector.connect(**DB_CONFIG)

@app.route('/update_vendor.php', methods=['POST', 'PUT'])
@app.route('/api/update_vendor', methods=['POST', 'PUT'])
def update_vendor():
    """Handles vendor profile update request."""
    
    # Retrieve form data or JSON body
    data = request.form if request.form else request.get_json(silent=True) or {}

    vendor_id  = data.get('vendor_id', '').strip()
    shop_name  = data.get('shop_name', '').strip()
    number     = data.get('number', data.get('phone', '')).strip()
    location   = data.get('location', data.get('address', '')).strip()
    category   = data.get('category', 'Haircut & Beard').strip()
    shop_image = data.get('shop_image', '').strip()

    if not vendor_id:
        return jsonify({"success": False, "message": "vendor_id is required."}), 400

    conn = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        # Update vendor table
        update_query = """
            UPDATE vendors 
            SET shop_name = %s, number = %s, location = %s, category = %s, shop_image = %s 
            WHERE vendor_id = %s OR username = %s
        """
        cursor.execute(update_query, (shop_name, number, location, category, shop_image, vendor_id, vendor_id))
        conn.commit()

        cursor.close()
        conn.close()

        return jsonify({
            "success": True,
            "message": "Vendor table data updated successfully!",
            "vendor": {
                "vendor_id": vendor_id,
                "shop_name": shop_name,
                "number": number,
                "location": location,
                "category": category,
                "shop_image": shop_image
            }
        }), 200

    except Error as e:
        if conn and conn.is_connected():
            conn.close()
        return jsonify({"success": False, "message": f"Error updating vendor table: {str(e)}"}), 500

if __name__ == '__main__':
    print("Starting Update Vendor API Server on http://localhost:5000")
    app.run(host='0.0.0.0', port=5000, debug=True)
