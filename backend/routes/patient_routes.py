from flask import Blueprint, request, jsonify
from models import db, Patient
from datetime import datetime

patient_bp = Blueprint('patients', __name__)

@patient_bp.route('/', methods=['POST'])
def create_patient():
    data = request.get_json()
    try:
        new_patient = Patient(
            first_name=data['first_name'],
            last_name=data['last_name'],
            email=data['email'],
            date_of_birth=datetime.fromisoformat(data['date_of_birth']) if 'date_of_birth' in data else None,
            medical_history=data.get('medical_history', '')
        )
        db.session.add(new_patient)
        db.session.commit()
        return jsonify(new_patient.to_dict()), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 400

@patient_bp.route('/<int:id>', methods=['GET'])
def get_patient(id):
    patient = Patient.query.get_or_404(id)
    return jsonify(patient.to_dict())

@patient_bp.route('/<int:id>', methods=['PUT'])
def update_patient(id):
    patient = Patient.query.get_or_404(id)
    data = request.get_json()
    try:
        if 'first_name' in data: patient.first_name = data['first_name']
        if 'last_name' in data: patient.last_name = data['last_name']
        if 'email' in data: patient.email = data['email']
        if 'date_of_birth' in data: patient.date_of_birth = datetime.fromisoformat(data['date_of_birth'])
        if 'medical_history' in data: patient.medical_history = data['medical_history']
        
        db.session.commit()
        return jsonify(patient.to_dict())
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 400

@patient_bp.route('/<int:id>', methods=['DELETE'])
def delete_patient(id):
    patient = Patient.query.get_or_404(id)
    try:
        db.session.delete(patient)
        db.session.commit()
        return jsonify({'message': 'Patient deleted successfully'})
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 400

@patient_bp.route('/', methods=['GET'])
def get_all_patients():
    patients = Patient.query.all()
    return jsonify([p.to_dict() for p in patients])
