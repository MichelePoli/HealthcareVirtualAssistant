from flask_sqlalchemy import SQLAlchemy
from sqlalchemy.dialects.postgresql import JSONB
from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash # questa libreria (che è una dipendenza standard di Flask) serve per gestire le password in modo sicuro
db = SQLAlchemy() # SQLAlchemy è una libreria che permette di interagire con database relazionali in Python

class Patient(db.Model):
    """
    Represents a patient in the system.
    Stores personal info and medical history.
    """
    __tablename__ = 'patients'
    id = db.Column(db.Integer, primary_key=True)
    first_name = db.Column(db.String(100), nullable=False)
    last_name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(256), nullable=True) # Nullable for legacy seeded users
    date_of_birth = db.Column(db.Date, nullable=True)
    medical_history = db.Column(db.Text, nullable=True)
    triage_level = db.Column(db.String(20), nullable=True) # ROSSO, GIALLO, VERDE, BIANCO
    triage_summary = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        if not self.password_hash:
            return False
        return check_password_hash(self.password_hash, password)

    def to_dict(self):
        return {
            'id': self.id,
            'first_name': self.first_name,
            'last_name': self.last_name,
            'email': self.email,
            'date_of_birth': self.date_of_birth.isoformat() if self.date_of_birth else None,
            'medical_history': self.medical_history,
            'triage_level': self.triage_level,
            'triage_summary': self.triage_summary
        }

class Doctor(db.Model):
    """
    Represents a healthcare professional.
    Includes availability slots stored as a JSON list of ISO dates.
    """
    __tablename__ = 'doctors'
    id = db.Column(db.Integer, primary_key=True)
    first_name = db.Column(db.String(100), nullable=False)
    last_name = db.Column(db.String(100), nullable=False)
    specialization = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(256), nullable=True)
    bio = db.Column(db.Text, nullable=True)
    available_slots = db.Column(JSONB, nullable=True) # List of available ISO datetime strings
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        if not self.password_hash:
            return False
        return check_password_hash(self.password_hash, password)

    def to_dict(self):
        return {
            'id': self.id,
            'first_name': self.first_name,
            'last_name': self.last_name,
            'specialization': self.specialization,
            'email': self.email,
            'bio': self.bio,
            'available_slots': self.available_slots
        }

class Appointment(db.Model):
    """
    Links patients with doctors for a specific time and reason.
    Includes logic to serialize nested doctor info for the frontend.
    """
    __tablename__ = 'appointments'
    id = db.Column(db.Integer, primary_key=True)
    patient_id = db.Column(db.Integer, db.ForeignKey('patients.id'), nullable=False)
    doctor_id = db.Column(db.Integer, db.ForeignKey('doctors.id'), nullable=False)
    appointment_time = db.Column(db.DateTime, nullable=False)
    status = db.Column(db.String(20), default='confirmed') # confirmed, cancelled, completed
    reason = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    patient = db.relationship('Patient', backref=db.backref('appointments', lazy=True))
    doctor = db.relationship('Doctor', backref=db.backref('appointments', lazy=True))

    def to_dict(self):
        return {
            'id': self.id,
            'patient_id': self.patient_id,
            'doctor_id': self.doctor_id,
            'appointment_time': self.appointment_time.isoformat(),
            'status': self.status,
            'reason': self.reason,
            'doctor': {
                'id': self.doctor.id,
                'first_name': self.doctor.first_name,
                'last_name': self.doctor.last_name,
                'specialization': self.doctor.specialization
            },
            'patient_name': f"{self.patient.first_name} {self.patient.last_name}"
        }

class ChatHistory(db.Model):
    __tablename__ = 'chat_history'
    id = db.Column(db.Integer, primary_key=True)
    patient_id = db.Column(db.Integer, db.ForeignKey('patients.id'), nullable=True) # Optional for anonymous chat
    role = db.Column(db.String(20), nullable=False) # user, assistant
    content = db.Column(db.Text, nullable=False)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'role': self.role,
            'content': self.content,
            'timestamp': self.timestamp.isoformat()
        }
