import os
import sys
from pathlib import Path
import django
from django.conf import settings
from django.core.wsgi import get_wsgi_application
from django.urls import path, include
from dotenv import load_dotenv

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Django Settings
BASE_DIR = Path(__file__).resolve().parent

INSTALLED_APPS = [
    'django.contrib.contenttypes',
    'django.contrib.auth',
    'rest_framework',
    'corsheaders',
]

MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
]

ROOT_URLCONF = '__main__'

DATABASES = {
    'default': {
        'ENGINE': 'djongo',
        'NAME': os.environ['DB_NAME'],
        'CLIENT': {
            'host': os.environ['MONGO_URL'],
        }
    }
}

ALLOWED_HOSTS = ['*']
CORS_ALLOW_ALL_ORIGINS = True
CORS_ALLOW_CREDENTIALS = True

SECRET_KEY = os.environ.get('SECRET_KEY', 'django-insecure-dev-key-change-in-production')
DEBUG = True

MEDIA_URL = '/media/'
MEDIA_ROOT = os.path.join(BASE_DIR, 'media')

USE_TZ = True

REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': [],
    'DEFAULT_PERMISSION_CLASSES': [],
}

settings.configure(
    DEBUG=DEBUG,
    SECRET_KEY=SECRET_KEY,
    ROOT_URLCONF=ROOT_URLCONF,
    ALLOWED_HOSTS=ALLOWED_HOSTS,
    INSTALLED_APPS=INSTALLED_APPS,
    MIDDLEWARE=MIDDLEWARE,
    DATABASES=DATABASES,
    CORS_ALLOW_ALL_ORIGINS=CORS_ALLOW_ALL_ORIGINS,
    CORS_ALLOW_CREDENTIALS=CORS_ALLOW_CREDENTIALS,
    MEDIA_URL=MEDIA_URL,
    MEDIA_ROOT=MEDIA_ROOT,
    USE_TZ=USE_TZ,
    REST_FRAMEWORK=REST_FRAMEWORK,
    BASE_DIR=BASE_DIR,
)

django.setup()

from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
import json
import jwt
from datetime import datetime, timedelta, timezone
import hashlib
import secrets
from django.core.files.storage import default_storage
from django.core.files.base import ContentFile
import numpy as np
from pymongo import MongoClient

# MongoDB Connection
mongo_client = MongoClient(os.environ['MONGO_URL'])
db = mongo_client[os.environ['DB_NAME']]

JWT_SECRET = os.environ.get('JWT_SECRET', 'your-secret-key-change-this')
JWT_ALGORITHM = 'HS256'
JWT_EXP_DELTA_SECONDS = 3600 * 24 * 7  # 7 days

# Helper Functions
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

# Mock CNN Model for Tomato Classification
def predict_tomato_quality(image_path):
    """
    Mock CNN prediction. Replace this with actual trained model.
    Returns: (prediction, confidence)
    """
    np.random.seed(int(datetime.now(timezone.utc).timestamp() * 1000) % 2**32)
    predictions = ['Ripe', 'Unripe', 'Damaged']
    confidences = [0.92, 0.87, 0.78, 0.95, 0.89, 0.91]
    
    prediction = np.random.choice(predictions)
    confidence = float(np.random.choice(confidences))
    
    return prediction, confidence

# API Views
@csrf_exempt
@api_view(['POST'])
def signup(request):
    try:
        data = json.loads(request.body)
        name = data.get('name', '').strip()
        email = data.get('email', '').strip().lower()
        password = data.get('password', '')
        
        if not all([name, email, password]):
            return JsonResponse({'error': 'All fields are required'}, status=400)
        
        if db.users.find_one({'email': email}):
            return JsonResponse({'error': 'Email already registered'}, status=400)
        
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
        
        return JsonResponse({
            'message': 'Signup successful',
            'token': token,
            'user': {'id': user_id, 'name': name, 'email': email}
        }, status=201)
        
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
@api_view(['POST'])
def login(request):
    try:
        data = json.loads(request.body)
        email = data.get('email', '').strip().lower()
        password = data.get('password', '')
        
        if not all([email, password]):
            return JsonResponse({'error': 'Email and password are required'}, status=400)
        
        user = db.users.find_one({'email': email}, {'_id': 0})
        
        if not user or user['password'] != hash_password(password):
            return JsonResponse({'error': 'Invalid email or password'}, status=401)
        
        token = generate_token(user['id'], user['email'])
        
        return JsonResponse({
            'message': 'Login successful',
            'token': token,
            'user': {'id': user['id'], 'name': user['name'], 'email': user['email']}
        })
        
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
@api_view(['POST'])
def forgot_password(request):
    try:
        data = json.loads(request.body)
        email = data.get('email', '').strip().lower()
        
        if not email:
            return JsonResponse({'error': 'Email is required'}, status=400)
        
        user = db.users.find_one({'email': email}, {'_id': 0})
        
        if not user:
            return JsonResponse({'error': 'Email not found'}, status=404)
        
        reset_token = secrets.token_urlsafe(32)
        
        db.password_resets.delete_many({'email': email})
        db.password_resets.insert_one({
            'email': email,
            'token': reset_token,
            'created_at': datetime.now(timezone.utc).isoformat(),
            'expires_at': (datetime.now(timezone.utc) + timedelta(hours=1)).isoformat()
        })
        
        return JsonResponse({
            'message': 'Password reset token generated',
            'reset_token': reset_token
        })
        
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
@api_view(['POST'])
def reset_password(request):
    try:
        data = json.loads(request.body)
        token = data.get('token', '')
        new_password = data.get('new_password', '')
        
        if not all([token, new_password]):
            return JsonResponse({'error': 'Token and new password are required'}, status=400)
        
        reset_record = db.password_resets.find_one({'token': token}, {'_id': 0})
        
        if not reset_record:
            return JsonResponse({'error': 'Invalid or expired token'}, status=400)
        
        expires_at = datetime.fromisoformat(reset_record['expires_at'])
        if datetime.now(timezone.utc) > expires_at:
            return JsonResponse({'error': 'Token has expired'}, status=400)
        
        db.users.update_one(
            {'email': reset_record['email']},
            {'$set': {'password': hash_password(new_password)}}
        )
        
        db.password_resets.delete_many({'email': reset_record['email']})
        
        return JsonResponse({'message': 'Password reset successful'})
        
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
@api_view(['POST'])
def predict(request):
    try:
        user = get_user_from_token(request)
        if not user:
            return JsonResponse({'error': 'Unauthorized'}, status=401)
        
        if 'image' not in request.FILES:
            return JsonResponse({'error': 'No image uploaded'}, status=400)
        
        image_file = request.FILES['image']
        
        file_name = f"{secrets.token_urlsafe(16)}_{image_file.name}"
        file_path = default_storage.save(f'uploads/{file_name}', ContentFile(image_file.read()))
        
        prediction, confidence = predict_tomato_quality(file_path)
        
        prediction_id = secrets.token_urlsafe(16)
        prediction_record = {
            'id': prediction_id,
            'user_id': user['id'],
            'image_path': file_path,
            'prediction': prediction,
            'confidence': confidence,
            'created_at': datetime.now(timezone.utc).isoformat()
        }
        
        db.predictions.insert_one(prediction_record)
        
        return JsonResponse({
            'id': prediction_id,
            'prediction': prediction,
            'confidence': confidence,
            'image_url': f"/media/{file_path}"
        })
        
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
@api_view(['GET'])
def get_predictions(request):
    try:
        user = get_user_from_token(request)
        if not user:
            return JsonResponse({'error': 'Unauthorized'}, status=401)
        
        predictions = list(db.predictions.find({'user_id': user['id']}, {'_id': 0}).sort('created_at', -1).limit(50))
        
        return JsonResponse({'predictions': predictions})
        
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
@api_view(['GET'])
def me(request):
    try:
        user = get_user_from_token(request)
        if not user:
            return JsonResponse({'error': 'Unauthorized'}, status=401)
        
        return JsonResponse({'user': {'id': user['id'], 'name': user['name'], 'email': user['email']}})
        
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

# URL Configuration
urlpatterns = [
    path('api/auth/signup', signup),
    path('api/auth/login', login),
    path('api/auth/forgot-password', forgot_password),
    path('api/auth/reset-password', reset_password),
    path('api/auth/me', me),
    path('api/predict', predict),
    path('api/predictions', get_predictions),
]

application = get_wsgi_application()

if __name__ == '__main__':
    from django.core.management import execute_from_command_line
    sys.argv = ['manage.py', 'runserver', '0.0.0.0:8001']
    execute_from_command_line(sys.argv)