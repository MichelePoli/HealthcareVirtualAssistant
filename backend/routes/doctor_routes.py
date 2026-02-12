from flask import Blueprint, request, jsonify
from models import db, Doctor

doctor_bp = Blueprint('doctors', __name__)

@doctor_bp.route('/', methods=['POST'])
def create_doctor():
    data = request.get_json()
    try:
        new_doctor = Doctor(
            first_name=data['first_name'],
            last_name=data['last_name'],
            specialization=data['specialization'],
            email=data['email'],
            bio=data.get('bio', ''),
            available_slots=data.get('available_slots', [])
        )
        db.session.add(new_doctor)
        db.session.commit()
        return jsonify(new_doctor.to_dict()), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 400

@doctor_bp.route('/<int:id>', methods=['GET'])
def get_doctor(id):
    doctor = Doctor.query.get_or_404(id)
    return jsonify(doctor.to_dict())

@doctor_bp.route('/<int:id>', methods=['PUT'])
def update_doctor(id):
    doctor = Doctor.query.get_or_404(id)
    data = request.get_json()
    try:
        if 'first_name' in data: doctor.first_name = data['first_name']
        if 'last_name' in data: doctor.last_name = data['last_name']
        if 'specialization' in data: doctor.specialization = data['specialization']
        if 'email' in data: doctor.email = data['email']
        if 'bio' in data: doctor.bio = data['bio']
        if 'available_slots' in data: doctor.available_slots = data['available_slots']
        
        db.session.commit()
        return jsonify(doctor.to_dict())
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 400

@doctor_bp.route('/<int:id>', methods=['DELETE'])
def delete_doctor(id):
    doctor = Doctor.query.get_or_404(id)
    try:
        db.session.delete(doctor)
        db.session.commit()
        return jsonify({'message': 'Doctor deleted successfully'})
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 400

@doctor_bp.route('/', methods=['GET'])
def get_doctors():
    doctors = Doctor.query.all()
    return jsonify([d.to_dict() for d in doctors])
