from app import create_app
from models import db, Patient, Doctor

app = create_app()
with app.app_context():
    patients = Patient.query.all()
    for p in patients:
        p.set_password('password123')
        print(f"Updated password for Patient: {p.email}")
    
    doctors = Doctor.query.all()
    for d in doctors:
        d.set_password('password123')
        print(f"Updated password for Doctor: {d.email}")
    
    db.session.commit()
    print("All existing users updated with password: password123")
# script di utilità "usa e getta" creato per aggiornare i record già presenti nel database, assegnando loro la password di default (password123) in modo da poter testare subito il login.