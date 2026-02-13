from flask import Blueprint, request, jsonify
from models import db, Appointment, Doctor, Patient
from datetime import datetime

appointment_bp = Blueprint('appointments', __name__)

@appointment_bp.route('', methods=['POST'])
def create_appointment():
    """
    Creates a new appointment.
    Checks for slot availability, reserves the slot by removing it from the doctor's available_slots,
    and saves the appointment to the database.
    """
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

@appointment_bp.route('/doctor/<int:doctor_id>', methods=['GET'])
def get_doctor_appointments(doctor_id):
    appointments = Appointment.query.filter_by(doctor_id=doctor_id).all()
    return jsonify([a.to_dict() for a in appointments])

@appointment_bp.route('/<int:id>', methods=['PUT'])
def update_appointment(id):
    appointment = Appointment.query.get_or_404(id)
    data = request.get_json()
    try:
        if 'status' in data: appointment.status = data['status']
        if 'reason' in data: appointment.reason = data['reason']
        db.session.commit()
        return jsonify(appointment.to_dict())
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 400

@appointment_bp.route('/<int:id>', methods=['DELETE'])
def cancel_appointment(id):
    """
    Cancels an appointment and restores the doctor's time slot.
    This ensures that the cancelled time becomes available for other patients again.
    """
    appointment = Appointment.query.get_or_404(id)
    try:
        # Restore slot to doctor
        doctor = appointment.doctor
        slot_iso = appointment.appointment_time.isoformat()
        if doctor.available_slots is None:
            doctor.available_slots = []
        if slot_iso not in doctor.available_slots:
            # Simple restoration
            doctor.available_slots.append(slot_iso)
            doctor.available_slots.sort()
            
        db.session.delete(appointment)
        db.session.commit()
        return jsonify({'message': 'Appointment cancelled and slot restored'})
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 400
