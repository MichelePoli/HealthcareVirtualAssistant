from flask import Blueprint, request, jsonify
from models import db, Appointment, Doctor, Patient
from datetime import datetime

appointment_bp = Blueprint('appointments', __name__)

@appointment_bp.route('/', methods=['POST'])
def create_appointment():
    data = request.get_json()
    try:
        # Simple validation: check if doctor has slot
        # In a real app, we'd remove the slot from doctor's availability
        doctor = Doctor.query.get(data['doctor_id'])
        if not doctor:
            return jsonify({'error': 'Doctor not found'}), 404
            
        appointment_time_str = data['appointment_time']
        appointment_time = datetime.fromisoformat(appointment_time_str)
        
        # --- SLOT RESERVATION LOGIC ---
        if doctor.available_slots:
            # Try to find and remove the slot (handling potential format differences)
            new_slots = [s for s in doctor.available_slots if not s.startswith(appointment_time_str[:16])]
            if len(new_slots) < len(doctor.available_slots):
                doctor.available_slots = new_slots
            else:
                # If slot wasn't in list, we could either error out or proceed.
                # proceed for demo flexibility, but log it.
                print(f"Warning: Slot {appointment_time_str} not found in doctor's list")

        new_appointment = Appointment(
            patient_id=data['patient_id'],
            doctor_id=data['doctor_id'],
            appointment_time=appointment_time,
            reason=data.get('reason', '')
        )
        db.session.add(new_appointment)
        db.session.commit()
        return jsonify(new_appointment.to_dict()), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 400

@appointment_bp.route('/patient/<int:patient_id>', methods=['GET'])
def get_patient_appointments(patient_id):
    appointments = Appointment.query.filter_by(patient_id=patient_id).all()
    return jsonify([a.to_dict() for a in appointments])
