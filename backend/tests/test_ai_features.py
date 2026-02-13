import sys
import os
import logging
from datetime import datetime

# Add backend to path
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

from backend.app import create_app
from backend.services.rag_service import get_triage_info, get_semantic_doctor_recommendation
from backend.models import db, Doctor

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def test_ai():
    app = create_app()
    with app.app_context():
        # Case 1: Emergency (Heart)
        print("\n--- Test 1: Emergency (Pain in chest) ---")
        query1 = "Ho un dolore fortissimo al petto da 10 minuti e faccio fatica a respirare"
        triage1 = get_triage_info(query1)
        print(f"Triage Result: {triage1}")
        
        all_docs = Doctor.query.all()
        doc1 = get_semantic_doctor_recommendation(query1, all_docs)
        if doc1:
            print(f"Recommended Doctor: Dr. {doc1.last_name} ({doc1.specialization})")
        else:
            print("No doctor recommended")

        # Case 2: Non-urgent (Skin)
        print("\n--- Test 2: Non-urgent (Skin itch) ---")
        query2 = "Ho un leggero prurito sul braccio dopo aver mangiato fragole"
        triage2 = get_triage_info(query2)
        print(f"Triage Result: {triage2}")
        
        doc2 = get_semantic_doctor_recommendation(query2, all_docs)
        if doc2:
            print(f"Recommended Doctor: Dr. {doc2.last_name} ({doc2.specialization})")
        else:
            print("No doctor recommended")

        # Case 3: Eyes (Ophthalmologist)
        print("\n--- Test 3: Eyes (Blurred vision) ---")
        query3 = "Vedo tutto sfocato da stamattina e mi bruciano gli occhi"
        triage3 = get_triage_info(query3)
        print(f"Triage Result: {triage3}")
        
        doc3 = get_semantic_doctor_recommendation(query3, all_docs)
        if doc3:
            print(f"Recommended Doctor: Dr. {doc3.last_name} ({doc3.specialization})")
        else:
            print("No doctor recommended")

if __name__ == "__main__":
    test_ai()
