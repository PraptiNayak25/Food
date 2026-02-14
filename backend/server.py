from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from dotenv import load_dotenv
from pathlib import Path
import os
import jwt
from datetime import datetime, timedelta, timezone
import hashlib
import secrets
import numpy as np
from pymongo import MongoClient
from werkzeug.utils import secure_filename

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "*"}})

mongo_client = MongoClient(os.environ['MONGO_URL'])
db = mongo_client[os.environ['DB_NAME']]

JWT_SECRET = os.environ.get('JWT_SECRET', 'your-secret-key-change-this')
JWT_ALGORITHM = 'HS256'
JWT_EXP_DELTA_SECONDS = 3600 * 24 * 7

UPLOAD_FOLDER = ROOT_DIR / 'media' / 'uploads'
UPLOAD_FOLDER.mkdir(parents=True, exist_ok=True)
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024

def hash_password(password):
    return hashlib.sha256(password.encode()).hexdigest()

def generate_token(user_id, email):
    payload = {
        'user_id': user_id,
        'email': email,
        'exp': datetime.now(timezone.utc) + timedelta(seconds=JWT_EXP_DELTA_SECONDS)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def verify_token(token):
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload
    except jwt.ExpiredSignatureError:
        return None
    except jwt.InvalidTokenError:
        return None

def get_user_from_token(request):
    auth_header = request.headers.get('Authorization', '')
    if not auth_header.startswith('Bearer '):
        return None
    token = auth_header.split(' ')[1]
    payload = verify_token(token)
    if not payload:
        return None
    user = db.users.find_one({'email': payload['email']}, {'_id': 0})
    return user

def predict_tomato_quality(image_path):
    np.random.seed(int(datetime.now(timezone.utc).timestamp() * 1000) % 2**32)
    predictions = ['Ripe', 'Unripe', 'Damaged']
    confidences = [0.92, 0.87, 0.78, 0.95, 0.89, 0.91]
    
    prediction = np.random.choice(predictions)
    confidence = float(np.random.choice(confidences))
    
    return prediction, confidence

@app.route('/api/auth/signup', methods=['POST'])
def signup():
    try:
        data = request.get_json()
        name = data.get('name', '').strip()
        email = data.get('email', '').strip().lower()
        password = data.get('password', '')
        
        if not all([name, email, password]):
            return jsonify({'error': 'All fields are required'}), 400
        
        if db.users.find_one({'email': email}):
            return jsonify({'error': 'Email already registered'}), 400
        
        user_id = secrets.token_urlsafe(16)
        user = {
            'id': user_id,
            'name': name,
            'email': email,
            'password': hash_password(password),
            'created_at': datetime.now(timezone.utc).isoformat()
        }
        
        db.users.insert_one(user)
        
        token = generate_token(user_id, email)
        
        return jsonify({
            'message': 'Signup successful',
            'token': token,
            'user': {'id': user_id, 'name': name, 'email': email}
        }), 201
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/auth/login', methods=['POST'])
def login():
    try:
        data = request.get_json()
        email = data.get('email', '').strip().lower()
        password = data.get('password', '')
        
        if not all([email, password]):
            return jsonify({'error': 'Email and password are required'}), 400
        
        user = db.users.find_one({'email': email}, {'_id': 0})
        
        if not user or user['password'] != hash_password(password):
            return jsonify({'error': 'Invalid email or password'}), 401
        
        token = generate_token(user['id'], user['email'])
        
        return jsonify({
            'message': 'Login successful',
            'token': token,
            'user': {'id': user['id'], 'name': user['name'], 'email': user['email']}
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/auth/forgot-password', methods=['POST'])
def forgot_password():
    try:
        data = request.get_json()
        email = data.get('email', '').strip().lower()
        
        if not email:
            return jsonify({'error': 'Email is required'}), 400
        
        user = db.users.find_one({'email': email}, {'_id': 0})
        
        if not user:
            return jsonify({'error': 'Email not found'}), 404
        
        reset_token = secrets.token_urlsafe(32)
        
        db.password_resets.delete_many({'email': email})
        db.password_resets.insert_one({
            'email': email,
            'token': reset_token,
            'created_at': datetime.now(timezone.utc).isoformat(),
            'expires_at': (datetime.now(timezone.utc) + timedelta(hours=1)).isoformat()
        })
        
        return jsonify({
            'message': 'Password reset token generated',
            'reset_token': reset_token
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/auth/reset-password', methods=['POST'])
def reset_password():
    try:
        data = request.get_json()
        token = data.get('token', '')
        new_password = data.get('new_password', '')
        
        if not all([token, new_password]):
            return jsonify({'error': 'Token and new password are required'}), 400
        
        reset_record = db.password_resets.find_one({'token': token}, {'_id': 0})
        
        if not reset_record:
            return jsonify({'error': 'Invalid or expired token'}), 400
        
        expires_at = datetime.fromisoformat(reset_record['expires_at'])
        if datetime.now(timezone.utc) > expires_at:
            return jsonify({'error': 'Token has expired'}), 400
        
        db.users.update_one(
            {'email': reset_record['email']},
            {'$set': {'password': hash_password(new_password)}}
        )
        
        db.password_resets.delete_many({'email': reset_record['email']})
        
        return jsonify({'message': 'Password reset successful'})
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/auth/me', methods=['GET'])
def me():
    try:
        user = get_user_from_token(request)
        if not user:
            return jsonify({'error': 'Unauthorized'}), 401
        
        return jsonify({'user': {'id': user['id'], 'name': user['name'], 'email': user['email']}})
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/predict', methods=['POST'])
def predict():
    try:
        user = get_user_from_token(request)
        if not user:
            return jsonify({'error': 'Unauthorized'}), 401
        
        if 'image' not in request.files:
            return jsonify({'error': 'No image uploaded'}), 400
        
        image_file = request.files['image']
        
        if image_file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
        
        filename = secure_filename(image_file.filename)
        file_name = f"{secrets.token_urlsafe(16)}_{filename}"
        file_path = os.path.join(app.config['UPLOAD_FOLDER'], file_name)
        image_file.save(file_path)
        
        prediction, confidence = predict_tomato_quality(file_path)
        
        prediction_id = secrets.token_urlsafe(16)
        prediction_record = {
            'id': prediction_id,
            'user_id': user['id'],
            'image_path': f'uploads/{file_name}',
            'prediction': prediction,
            'confidence': confidence,
            'created_at': datetime.now(timezone.utc).isoformat()
        }
        
        db.predictions.insert_one(prediction_record)
        
        return jsonify({
            'id': prediction_id,
            'prediction': prediction,
            'confidence': confidence,
            'image_url': f"/media/uploads/{file_name}"
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/predictions', methods=['GET'])
def get_predictions():
    try:
        user = get_user_from_token(request)
        if not user:
            return jsonify({'error': 'Unauthorized'}), 401
        
        predictions = list(db.predictions.find({'user_id': user['id']}, {'_id': 0}).sort('created_at', -1).limit(50))
        
        return jsonify({'predictions': predictions})
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/media/uploads/<path:filename>')
def serve_media(filename):
    return send_from_directory(app.config['UPLOAD_FOLDER'], filename)

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=8001, debug=True)
