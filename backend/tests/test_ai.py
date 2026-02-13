import sys
import os
import logging
from datetime import datetime

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

from app import create_app
from services.rag_service import get_triage_info, get_semantic_doctor_recommendation
from models import db, Doctor

def test_ai():
    app = create_app()
    with app.app_context(), open('ai_test_results.txt', 'w') as f:
        def log(msg):
            print(msg)
            f.write(msg + '\n')

        all_docs = Doctor.query.all()
        
        # Case 1: Emergency (Heart)
        log("\n--- Test 1: Emergency (Pain in chest) ---")
        query1 = "Ho un dolore fortissimo al petto da 10 minuti e faccio fatica a respirare"
        triage1 = get_triage_info(query1)
        log(f"Triage Result: {triage1}")
        
        doc1 = get_semantic_doctor_recommendation(query1, all_docs)
        if doc1:
            log(f"Recommended Doctor: Dr. {doc1.last_name} ({doc1.specialization})")
        else:
            log("No doctor recommended")

        # Case 2: Non-urgent (Skin)
        log("\n--- Test 2: Non-urgent (Skin itch) ---")
        query2 = "Ho un leggero prurito sul braccio dopo aver mangiato fragole"
        triage2 = get_triage_info(query2)
        log(f"Triage Result: {triage2}")
        
        doc2 = get_semantic_doctor_recommendation(query2, all_docs)
        if doc2:
            log(f"Recommended Doctor: Dr. {doc2.last_name} ({doc2.specialization})")
        else:
            log("No doctor recommended")

        # Case 3: Eyes (Ophthalmologist)
        log("\n--- Test 3: Eyes (Blurred vision) ---")
        query3 = "Vedo tutto sfocato da stamattina e mi bruciano gli occhi"
        triage3 = get_triage_info(query3)
        log(f"Triage Result: {triage3}")
        
        doc3 = get_semantic_doctor_recommendation(query3, all_docs)
        if doc3:
            log(f"Recommended Doctor: Dr. {doc3.last_name} ({doc3.specialization})")
        else:
            log("No doctor recommended")

if __name__ == "__main__":
    test_ai()
