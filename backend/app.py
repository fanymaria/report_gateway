from flask import Flask, jsonify, request
from flask_cors import CORS
import os
import mysql.connector
from datetime import datetime

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# Database configuration
DB_CONFIG = {
    'host': os.getenv('DB_HOST', 'localhost'),
    'user': os.getenv('DB_USER', 'dbadmin'),  # Sesuaikan dengan user MySQL Anda
    'password': os.getenv('DB_PASSWORD', 'DbAdmin123!'),  # Sesuaikan dengan password MySQL Anda
    'database': os.getenv('DB_DATABASE', 'report_gateway'),
    'autocommit': True,
    'charset': 'utf8mb4',
    'use_unicode': True,
    'connect_timeout': 60,
    'buffered': True
}

def get_db_connection():
    try:
        connection = mysql.connector.connect(**DB_CONFIG)
        return connection
    except mysql.connector.Error as err:
        print(f"Database connection error: {err}")
        return None

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'healthy', 'timestamp': datetime.now().isoformat()})

@app.route('/api/dashboard/summary', methods=['GET'])
def get_dashboard_summary():
    try:
        conn = get_db_connection()
        if not conn:
            return jsonify({'error': 'Koneksi database gagal'}), 500

        cursor = conn.cursor(dictionary=True)
        
        # Mengambil total gateway
        cursor.execute("SELECT COUNT(DISTINCT name) as total FROM table_historical")
        total_result = cursor.fetchone()
        total_devices = total_result['total'] if total_result else 0

        # Mengambil jumlah gateway online (status OK)
        cursor.execute("SELECT COUNT(DISTINCT name) as online FROM table_historical WHERE status = 'OK'")
        online_result = cursor.fetchone()
        online_devices = online_result['online'] if online_result else 0

        # Mengambil jumlah gateway offline (status tidak OK)
        cursor.execute("SELECT COUNT(DISTINCT name) as offline FROM table_historical WHERE status != 'OK'")
        offline_result = cursor.fetchone()
        offline_devices = offline_result['offline'] if offline_result else 0

        # Mengambil last update
        cursor.execute("SELECT MAX(update_at) as last_update FROM table_historical")
        last_update_result = cursor.fetchone()
        last_update = last_update_result['last_update'] if last_update_result else None

        cursor.close()
        conn.close()

        return jsonify({
            'total_devices': total_devices,
            'online_devices': online_devices,
            'offline_devices': offline_devices,
            'last_update': last_update
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/gateways', methods=['GET'])
def get_gateways():
    try:
        conn = get_db_connection()
        if not conn:
            return jsonify({'error': 'Koneksi database gagal'}), 500

        cursor = conn.cursor(dictionary=True)
        
        # Query dasar untuk mengambil data gateway
        query = """
        SELECT 
            name as gateway_name,
            mac,
            status,
            loraagent,
            monitoringagent,
            online,
            project,
            update_at
        FROM table_historical
        WHERE 1=1
        """
        
        # Filter berdasarkan status
        status = request.args.get('status')
        if status:
            query += f" AND status = '{status}'"
            
        # Filter pencarian
        search = request.args.get('search')
        if search:
            query += f" AND (name LIKE '%{search}%' OR mac LIKE '%{search}%' OR project LIKE '%{search}%')"
            
        # Filter tanggal
        start_date = request.args.get('start_date')
        end_date = request.args.get('end_date')
        if start_date and end_date:
            query += f" AND DATE(update_at) BETWEEN '{start_date}' AND '{end_date}'"
            
        # Pengurutan
        query += " ORDER BY update_at DESC"
        
        cursor.execute(query)
        gateways = cursor.fetchall()
        
        cursor.close()
        conn.close()
        
        return jsonify({'gateways': gateways})

    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/reports', methods=['GET'])
def get_reports():
    try:
        conn = get_db_connection()
        if not conn:
            return jsonify({'error': 'Database connection failed'}), 500

        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT * FROM reports ORDER BY created_at DESC")
        reports = cursor.fetchall()
        
        cursor.close()
        conn.close()
        
        return jsonify({'reports': reports})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/reports/<int:report_id>', methods=['GET'])
def get_report_detail(report_id):
    try:
        conn = get_db_connection()
        if not conn:
            return jsonify({'error': 'Database connection failed'}), 500

        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT * FROM reports WHERE id = %s", (report_id,))
        report = cursor.fetchone()
        
        if not report:
            return jsonify({'error': 'Report not found'}), 404
        
        cursor.close()
        conn.close()
        
        return jsonify({'report': report})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/reports', methods=['POST'])
def create_report():
    try:
        data = request.get_json()
        
        if not data or 'title' not in data:
            return jsonify({'error': 'Missing required fields'}), 400
        
        conn = get_db_connection()
        if not conn:
            return jsonify({'error': 'Database connection failed'}), 500

        cursor = conn.cursor()
        cursor.execute(
            "INSERT INTO reports (title, description, status, created_at) VALUES (%s, %s, %s, %s)",
            (data['title'], data.get('description'), data.get('status', 'pending'), datetime.now())
        )
        
        report_id = cursor.lastrowid
        conn.commit()
        cursor.close()
        conn.close()
        
        return jsonify({'message': 'Report created successfully', 'report_id': report_id}), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/reports/<int:report_id>', methods=['PUT'])
def update_report(report_id):
    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': 'No data provided'}), 400

        conn = get_db_connection()
        if not conn:
            return jsonify({'error': 'Database connection failed'}), 500

        cursor = conn.cursor()
        update_fields = []
        values = []
        
        if 'title' in data:
            update_fields.append("title = %s")
            values.append(data['title'])
        if 'description' in data:
            update_fields.append("description = %s")
            values.append(data['description'])
        if 'status' in data:
            update_fields.append("status = %s")
            values.append(data['status'])
        
        if not update_fields:
            return jsonify({'error': 'No fields to update'}), 400
        
        values.append(report_id)
        query = f"""
            UPDATE reports 
            SET {', '.join(update_fields)}, updated_at = %s
            WHERE id = %s
        """
        values.insert(-1, datetime.now())
        
        cursor.execute(query, values)
        
        if cursor.rowcount == 0:
            cursor.close()
            conn.close()
            return jsonify({'error': 'Report not found'}), 404
        
        conn.commit()
        cursor.close()
        conn.close()
        
        return jsonify({'message': 'Report updated successfully'})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/reports/<int:report_id>', methods=['DELETE'])
def delete_report(report_id):
    try:
        conn = get_db_connection()
        if not conn:
            return jsonify({'error': 'Database connection failed'}), 500

        cursor = conn.cursor()
        cursor.execute("DELETE FROM reports WHERE id = %s", (report_id,))
        
        if cursor.rowcount == 0:
            cursor.close()
            conn.close()
            return jsonify({'error': 'Report not found'}), 404
        
        conn.commit()
        cursor.close()
        conn.close()
        
        return jsonify({'message': 'Report deleted successfully'})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    # Run Flask app on public IP
    app.run(host='0.0.0.0', port=5022, debug=True)