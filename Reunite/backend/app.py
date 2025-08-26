from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
from database import init_database, test_database, get_db_connection
import os
import re
from datetime import datetime
import uuid
from werkzeug.utils import secure_filename

# Create Flask app
app = Flask(__name__)

# Configure CORS to allow requests from React frontend
CORS(app, origins=['http://localhost:3000'])

# Configuration for file uploads
UPLOAD_FOLDER = 'uploads'
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp'}
MAX_FILE_SIZE = 5 * 1024 * 1024  # 5MB limit

# Ensure upload directory exists
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = MAX_FILE_SIZE

def allowed_file(filename):
    """Check if file extension is allowed."""
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def generate_unique_filename(original_filename):
    """Generate a unique filename to prevent conflicts."""
    if not original_filename:
        return None
    
    # Get file extension
    ext = original_filename.rsplit('.', 1)[1].lower() if '.' in original_filename else ''
    
    # Generate unique filename with timestamp and UUID
    timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
    unique_id = str(uuid.uuid4())[:8]
    
    return f"item_{timestamp}_{unique_id}.{ext}"

# Initialize database on startup
with app.app_context():
    init_database()

# Basic health check endpoint
@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint to verify server is running."""
    return jsonify({
        'status': 'healthy',
        'message': 'ReuniteU API is running',
        'database': 'connected' if test_database() else 'error',
        'upload_folder': os.path.exists(UPLOAD_FOLDER)
    })

# Serve uploaded files
@app.route('/uploads/<filename>')
def uploaded_file(filename):
    """Serve uploaded images."""
    return send_from_directory(app.config['UPLOAD_FOLDER'], filename)

# Photo upload endpoint
@app.route('/api/upload', methods=['POST'])
def upload_photo():
    """Handle photo uploads."""
    try:
        # Check if photo was included in request
        if 'photo' not in request.files:
            return jsonify({'error': 'No photo file provided'}), 400
        
        file = request.files['photo']
        
        # Check if file was selected
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
        
        # Validate file type
        if not allowed_file(file.filename):
            return jsonify({
                'error': f'Invalid file type. Allowed types: {", ".join(ALLOWED_EXTENSIONS)}'
            }), 400
        
        # Generate unique filename
        filename = generate_unique_filename(file.filename)
        if not filename:
            return jsonify({'error': 'Invalid filename'}), 400
        
        # Save file
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)
        
        # Return success with filename
        return jsonify({
            'message': 'Photo uploaded successfully',
            'filename': filename,
            'url': f'/uploads/{filename}'
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Failed to upload photo', 'details': str(e)}), 500

# Validation helper functions
def validate_email(email):
    """Basic email validation."""
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    return re.match(pattern, email) is not None

def validate_phone(phone):
    """Basic phone validation - allows various formats."""
    # Remove all non-digit characters for validation
    digits_only = re.sub(r'[^\d]', '', phone)
    # Accept 10-15 digits (covers most international formats)
    return len(digits_only) >= 10 and len(digits_only) <= 15

def validate_contact(contact):
    """Validate contact info as either email or phone."""
    return validate_email(contact) or validate_phone(contact)

def validate_coordinates(lat, lng):
    """Validate latitude and longitude coordinates."""
    try:
        lat_float = float(lat)
        lng_float = float(lng)
        return (-90 <= lat_float <= 90) and (-180 <= lng_float <= 180)
    except (ValueError, TypeError):
        return False

# API endpoint to get all items
@app.route('/api/items', methods=['GET'])
def get_items():
    """Retrieve all items from the database."""
    try:
        conn = get_db_connection()
        cursor = conn.execute('''
            SELECT id, type, name, contact, description, category, 
                   latitude, longitude, photo_filename, timestamp
            FROM items 
            ORDER BY timestamp DESC
        ''')
        items = cursor.fetchall()
        conn.close()
        
        # Convert rows to dictionaries and format for JSON response
        items_list = []
        for item in items:
            item_dict = {
                'id': item['id'],
                'type': item['type'],
                'name': item['name'],
                'contact': item['contact'],
                'description': item['description'],
                'category': item['category'],
                'latitude': item['latitude'],
                'longitude': item['longitude'],
                'photo_url': f"http://localhost:5000/uploads/{item['photo_filename']}" if item['photo_filename'] else None,
                'timestamp': item['timestamp']
            }
            items_list.append(item_dict)
        
        return jsonify({'items': items_list}), 200
        
    except Exception as e:
        return jsonify({'error': 'Failed to retrieve items', 'details': str(e)}), 500

# API endpoint to create new items
@app.route('/api/items', methods=['POST'])
def create_item():
    """Save a new item to the database."""
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No JSON data provided'}), 400
        
        # Validation errors dictionary
        errors = {}
        
        # Validate required fields according to requirements 1.1-1.7
        
        # Requirement 1.1: Post type validation
        item_type = data.get('type', '').lower().strip()
        if not item_type:
            errors['type'] = 'Post type is required'
        elif item_type not in ['lost', 'found']:
            errors['type'] = 'Post type must be "lost" or "found"'
        
        # Requirement 1.2: Name validation
        name = data.get('name', '').strip()
        if not name:
            errors['name'] = 'Name is required'
        elif len(name) < 1 or len(name) > 50:
            errors['name'] = 'Name must be between 1 and 50 characters'
        
        # Requirement 1.3: Contact validation
        contact = data.get('contact', '').strip()
        if not contact:
            errors['contact'] = 'Contact information is required'
        elif not validate_contact(contact):
            errors['contact'] = 'Contact must be a valid email or phone number'
        
        # Requirement 1.5: Description validation
        description = data.get('description', '').strip()
        if not description:
            errors['description'] = 'Description is required'
        elif len(description) < 1 or len(description) > 200:
            errors['description'] = 'Description must be between 1 and 200 characters'
        
        # Requirement 1.6: Category validation
        category = data.get('category', '').lower().strip()
        valid_categories = ['keys', 'wallet', 'phone', 'other']
        if not category:
            errors['category'] = 'Category is required'
        elif category not in valid_categories:
            errors['category'] = f'Category must be one of: {", ".join(valid_categories)}'
        
        # Requirement 1.7: Location validation
        latitude = data.get('latitude')
        longitude = data.get('longitude')
        if latitude is None or longitude is None:
            errors['coordinates'] = 'Both latitude and longitude are required'
        elif not validate_coordinates(latitude, longitude):
            errors['coordinates'] = 'Invalid coordinates provided'
        
        # Photo filename (optional - Requirement 1.4)
        photo_filename = data.get('photo_filename', '').strip() or None
        
        # If there are validation errors, return them
        if errors:
            return jsonify({'error': 'Validation failed', 'details': errors}), 400
        
        # Insert item into database
        conn = get_db_connection()
        cursor = conn.execute('''
            INSERT INTO items (type, name, contact, description, category, 
                             latitude, longitude, photo_filename, timestamp)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (item_type, name, contact, description, category, 
              float(latitude), float(longitude), photo_filename, 
              datetime.now().isoformat()))
        
        item_id = cursor.lastrowid
        conn.commit()
        conn.close()
        
        # Return success response (Requirement 1.8)
        return jsonify({
            'id': item_id,
            'message': 'Item posted successfully',
            'timestamp': datetime.now().isoformat(),
            'photo_url': f"http://localhost:5000/uploads/{photo_filename}" if photo_filename else None
        }), 201
        
    except Exception as e:
        return jsonify({'error': 'Failed to create item', 'details': str(e)}), 500

# Basic route for testing
@app.route('/', methods=['GET'])
def home():
    """Basic home route."""
    return jsonify({
        'message': 'ReuniteU Lost & Found API',
        'version': '1.0.0',
        'endpoints': [
            '/api/health - Health check',
            '/api/items - GET: Retrieve all items, POST: Create new item',
            '/api/upload - POST: Photo upload',
            '/uploads/<filename> - GET: Serve uploaded photos'
        ]
    })

if __name__ == '__main__':
    # Initialize database
    print("Initializing ReuniteU database...")
    init_database()
    
    # Test database connection
    if test_database():
        print("Database test passed!")
    else:
        print("Database test failed!")
        exit(1)
    
    # Start Flask development server
    print("Starting ReuniteU API server...")
    print(f"Upload folder: {os.path.abspath(UPLOAD_FOLDER)}")
    app.run(debug=True, host='0.0.0.0', port=5000)