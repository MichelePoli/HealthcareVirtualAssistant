from flask import Blueprint, request, jsonify
from models import db, Patient, Doctor
import uuid

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')
    first_name = data.get('first_name')
    last_name = data.get('last_name')

    if not email or not password:
        return jsonify({'error': 'Email and password are required'}), 400

    if Patient.query.filter_by(email=email).first() or Doctor.query.filter_by(email=email).first():
        return jsonify({'error': 'Email already registered'}), 409

    patient = Patient(
        email=email,
        first_name=first_name,
        last_name=last_name
    )
    patient.set_password(password)
    
    db.session.add(patient)
    db.session.commit()

    return jsonify({
        'message': 'Patient registered successfully',
        'user': patient.to_dict()
    }), 201

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')
    role = data.get('role') # 'patient' or 'doctor'

    if not email or not password:
        return jsonify({'error': 'Email and password are required'}), 400

    user = None
    if role == 'doctor':
        user = Doctor.query.filter_by(email=email).first()
    else:
        user = Patient.query.filter_by(email=email).first()

    if not user or not user.check_password(password):
        return jsonify({'error': 'Invalid email or password'}), 401

    # In a real app we would return a JWT. 
    # For this project, we return a mock token and user info.
    mock_token = f"token-{uuid.uuid4()}"
    
    return jsonify({
        'token': mock_token,
        'user': user.to_dict(),
        'role': role
    }), 200

@auth_bp.route('/me', methods=['GET'])
def get_me():
    # In a real app, this would verify the JWT from headers
    # For now, we expect client to send user_id and role as params or headers
    user_id = request.args.get('user_id')
    role = request.args.get('role')

    if not user_id or not role:
        return jsonify({'error': 'Unauthorized'}), 401

    if role == 'doctor':
        user = Doctor.query.get(user_id)
    else:
        user = Patient.query.get(user_id)

    if not user:
        return jsonify({'error': 'User not found'}), 404

    return jsonify({
        'user': user.to_dict(),
        'role': role
    })
