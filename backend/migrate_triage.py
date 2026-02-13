from flask import Flask
from models import db
from config import Config
from sqlalchemy import text
import os

def create_app():
    app = Flask(__name__)
    app.config['SQLALCHEMY_DATABASE_URI'] = Config.DATABASE_URL
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    db.init_app(app)
    return app

def migrate_triage():
    app = create_app()
    with app.app_context():
        try:
            # Add columns if they don't exist
            db.session.execute(text("ALTER TABLE patients ADD COLUMN IF NOT EXISTS triage_level VARCHAR(20)"))
            db.session.execute(text("ALTER TABLE patients ADD COLUMN IF NOT EXISTS triage_summary TEXT"))
            db.session.commit()
            print("Successfully added triage_level and triage_summary columns to patients table.")
        except Exception as e:
            db.session.rollback()
            print(f"Migration failed: {e}")

if __name__ == "__main__":
    migrate_triage()
