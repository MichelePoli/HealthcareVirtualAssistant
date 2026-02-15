import os
from flask import Flask, jsonify
from flask_cors import CORS
from models import db
from config import Config, logging

# Set up logging for the RAG service to track embedding and retrieval steps
logger = logging.getLogger(__name__)

def create_app():
    app = Flask(__name__)
    CORS(app)

    # Database Configuration from Config
    app.config['SQLALCHEMY_DATABASE_URI'] = Config.DATABASE_URL
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

    # Initialize extensions
    db.init_app(app)

    # Register blueprints
    from routes.patient_routes import patient_bp
    from routes.doctor_routes import doctor_bp
    from routes.appointment_routes import appointment_bp
    from routes.chat_routes import chat_bp
    from routes.auth_routes import auth_bp

    app.register_blueprint(patient_bp, url_prefix='/api/patients')
    app.register_blueprint(doctor_bp, url_prefix='/api/doctors')
    app.register_blueprint(appointment_bp, url_prefix='/api/appointments')
    app.register_blueprint(chat_bp, url_prefix='/api/chat')
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    
    @app.route('/health', methods=['GET'])
    def health_check():
        return jsonify({"status": "healthy", "service": "Healthcare Assistant API"}), 200

    return app

if __name__ == '__main__':
    app = create_app()
    with app.app_context():
        # Create tables if they don't exist based on models.py
        # Note: In production environments, it is recommended to use Flask-Migrate
        db.create_all()
        print("Database tables initialized/verified successfully.")
    
    app.run(debug=True, port=int(os.getenv('PORT', 5000)))
