import psycopg2
from psycopg2.extensions import ISOLATION_LEVEL_AUTOCOMMIT
import sys
import logging
from config import Config
from datetime import datetime, timedelta

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


def create_database():
    """Step 1: Create the PostgreSQL database and enable pgvector extension."""
    db_params = Config.get_db_params()
    db_name = db_params['dbname']

    # Connection parameters for 'postgres' default DB to create new DB
    conn_params = db_params.copy()
    conn_params['dbname'] = 'postgres'

    logger.info(f"Attempting to connect to PostgreSQL to create database '{db_name}'...")

    try:
        conn = psycopg2.connect(**conn_params)
        conn.set_isolation_level(ISOLATION_LEVEL_AUTOCOMMIT)
        cur = conn.cursor()

        logger.info("Connected successfully to postgres.")

        # Check if DB exists
        cur.execute("SELECT 1 FROM pg_catalog.pg_database WHERE datname = %s", (db_name,))
        exists = cur.fetchone()

        if not exists:
            logger.info(f"Creating database {db_name}...")
            cur.execute(f"CREATE DATABASE {db_name}")
            logger.info(f"Database {db_name} created successfully.")
        else:
            logger.info(f"Database {db_name} already exists.")

        cur.close()
        conn.close()

    except Exception as e:
        logger.error(f"Failed to connect or create database: {e}")
        sys.exit(1)

    # Now connect to the new database to enable extensions
    logger.info(f"Connecting to {db_name} to enable extensions...")
    try:
        conn = psycopg2.connect(**db_params)
        conn.autocommit = True
        cur = conn.cursor()

        logger.info("Enabling vector extension...")
        cur.execute("CREATE EXTENSION IF NOT EXISTS vector;")
        logger.info("Vector extension enabled.")

        cur.close()
        conn.close()
        logger.info("Database initialization complete.")

    except Exception as e:
        logger.error(f"Error enabling extensions: {e}")
        sys.exit(1)


def create_tables_and_seed():
    """Step 2: Create SQLAlchemy tables and seed demo data (patient + doctors)."""
    from app import create_app
    from models import db, Patient, Doctor

    app = create_app()
    with app.app_context():
        # Create all tables
        db.create_all()
        logger.info("SQLAlchemy tables created (or already exist).")

        # --- Seed demo patient (id=1) so chat doesn't fail with ForeignKey ---
        if not Patient.query.get(1):
            demo_patient = Patient(
                first_name='Demo',
                last_name='User',
                email='demo@healthcare.local',
                medical_history='Demo patient for testing purposes.'
            )
            demo_patient.set_password('password123')
            db.session.add(demo_patient)
            db.session.commit()
            logger.info("✅ Demo patient created (id=1). Password: password123")
        else:
            logger.info("Demo patient already exists.")

        # --- Seed doctors with available_slots ---
        if Doctor.query.count() == 0:
            # ... generate_slots logic omitted for brevity ...
            def generate_slots(days_ahead=5):
                slots = []
                today = datetime.now().replace(hour=0, minute=0, second=0, microsecond=0)
                for d in range(1, days_ahead + 1):
                    day = today + timedelta(days=d)
                    if day.weekday() < 5:  # Mon-Fri only
                        for hour in [9, 10, 11, 14, 15, 16]:
                            slots.append((day + timedelta(hours=hour)).isoformat())
                return slots

            doctors_data = [
                # ... doc data ...
                {
                    'first_name': 'Mario', 'last_name': 'Rossi',
                    'specialization': 'Cardiologist',
                    'email': 'mario.rossi@healthcare.it',
                    'bio': 'Specialista in cardiologia, esperto in aritmie, ipertensione e salute del cuore.',
                },
                {
                    'first_name': 'Laura', 'last_name': 'Bianchi',
                    'specialization': 'Dermatologist',
                    'email': 'laura.bianchi@healthcare.it',
                    'bio': 'Dermatologa con focus su patologie della pelle, dermatiti, eczemi e controllo nei.',
                },
                {
                    'first_name': 'Luca', 'last_name': 'Russo',
                    'specialization': 'Gastroenterologist',
                    'email': 'luca.russo@healthcare.it',
                    'bio': 'Esperto in apparato digerente, gastriti, reflusso gastroesofageo e dolori addominali.',
                },
                {
                    'first_name': 'Anna', 'last_name': 'Gentile',
                    'specialization': 'Neurologist',
                    'email': 'anna.gentile@healthcare.it',
                    'bio': 'Neurologa specializzata in emicranie, cefalee, vertigini e disturbi del sistema nervoso.',
                },
                {
                    'first_name': 'Giovanni', 'last_name': 'Verdi',
                    'specialization': 'Orthopedist',
                    'email': 'giovanni.verdi@healthcare.it',
                    'bio': 'Ortopedico per traumi ossei, dolori articolari, schiena e riabilitazione motoria.',
                },
                {
                    'first_name': 'Sara', 'last_name': 'Neri',
                    'specialization': 'Ophthalmologist',
                    'email': 'sara.neri@healthcare.it',
                    'bio': 'Oculista per disturbi della vista, bruciore agli occhi, cataratta e controllo oculare.',
                },
                {
                    'first_name': 'Paolo', 'last_name': 'Mancini',
                    'specialization': 'Psychiatrist',
                    'email': 'paolo.mancini@healthcare.it',
                    'bio': 'Psichiatra esperto in benessere mentale, ansia, depressione e disturbi del somno.',
                },
                {
                    'first_name': 'Marco', 'last_name': 'Colombo',
                    'specialization': 'General Practitioner',
                    'email': 'marco.colombo@healthcare.it',
                    'bio': 'Medico di medicina generale per consulti primari, certificati e check-up completi.',
                }
            ]

            for doc_data in doctors_data:
                doctor = Doctor(
                    available_slots=generate_slots(),
                    **doc_data
                )
                doctor.set_password('password123')
                db.session.add(doctor)

            db.session.commit()
            logger.info(f"✅ Seeded {len(doctors_data)} doctors with available slots. Password: password123")
        else:
            logger.info(f"Doctors already exist ({Doctor.query.count()} found). Skipping seed.")


if __name__ == "__main__":
    create_database()
    create_tables_and_seed()
