from flask import Blueprint, request, jsonify, current_app
from models.schemas import user_schema
from utils.auth import hash_password, verify_password, generate_token

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    try:
        db = current_app.db
        data = request.get_json()
        
        if not all(k in data for k in ['name', 'email', 'password']):
            return jsonify({'error': 'Name, email and password required'}), 400
        
        existing = db.users.find_one({'email': data['email']})
        if existing:
            return jsonify({'error': 'Email already registered'}), 409
        
        hashed = hash_password(data['password'])
        user = user_schema(data['name'], data['email'], hashed, role='user')
        result = db.users.insert_one(user)
        
        token = generate_token(str(result.inserted_id), 'user', data['email'])
        
        return jsonify({
            'message': 'Registration successful',
            'token': token,
            'user': {
                'id': str(result.inserted_id),
                'name': data['name'],
                'email': data['email'],
                'role': 'user'
            }
        }), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@auth_bp.route('/login', methods=['POST'])
def login():
    try:
        db = current_app.db
        data = request.get_json()
        
        if not all(k in data for k in ['email', 'password']):
            return jsonify({'error': 'Email and password required'}), 400
        
        user = db.users.find_one({'email': data['email']})
        if not user or not verify_password(data['password'], user['password']):
            return jsonify({'error': 'Invalid email or password'}), 401
        
        token = generate_token(str(user['_id']), user['role'], user['email'])
        
        return jsonify({
            'message': 'Login successful',
            'token': token,
            'user': {
                'id': str(user['_id']),
                'name': user['name'],
                'email': user['email'],
                'role': user['role']
            }
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@auth_bp.route('/admin/login', methods=['POST'])
def admin_login():
    try:
        db = current_app.db
        data = request.get_json()
        
        user = db.users.find_one({'email': data.get('email'), 'role': 'admin'})
        if not user or not verify_password(data.get('password', ''), user['password']):
            return jsonify({'error': 'Invalid admin credentials'}), 401
        
        token = generate_token(str(user['_id']), 'admin', user['email'])
        
        return jsonify({
            'message': 'Admin login successful',
            'token': token,
            'user': {
                'id': str(user['_id']),
                'name': user['name'],
                'email': user['email'],
                'role': 'admin'
            }
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@auth_bp.route('/me', methods=['GET'])
def get_me():
    try:
        from utils.auth import decode_token
        auth_header = request.headers.get('Authorization')
        if not auth_header or not auth_header.startswith('Bearer '):
            return jsonify({'error': 'No token'}), 401
        token = auth_header.split(' ')[1]
        data = decode_token(token)
        db = current_app.db
        from bson import ObjectId
        user = db.users.find_one({'_id': ObjectId(data['user_id'])})
        if not user:
            return jsonify({'error': 'User not found'}), 404
        return jsonify({
            'id': str(user['_id']),
            'name': user['name'],
            'email': user['email'],
            'role': user['role']
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500
