import os
import xml.etree.ElementTree as ET
import json
import logging

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

MEDQUAD_DIR = "data/MedQuAD"
OUTPUT_FILE = "medical_dataset.json"

def parse_medquad():
    qa_pairs = []
    
    if not os.path.exists(MEDQUAD_DIR):
        logger.error(f"MedQuAD directory not found at {MEDQUAD_DIR}. Please clone it first.")
        return

    logger.info(f"Scanning {MEDQUAD_DIR} for XML files...")
    
    for root, dirs, files in os.walk(MEDQUAD_DIR):
        for file in files:
            if file.endswith(".xml"):
                file_path = os.path.join(root, file)
                try:
                    tree = ET.parse(file_path)
                    xml_root = tree.getroot()
                    
                    # Extract QAPairs
                    for qa_pair in xml_root.findall(".//QAPair"):
                        question = qa_pair.find("Question")
                        answer = qa_pair.find("Answer")
                        
                        if question is not None and answer is not None:
                            q_text = question.text.strip() if question.text else ""
                            a_text = answer.text.strip() if answer.text else ""
                            
                            if q_text and a_text:
                                # Combine Q and A into a single document string for RAG
                                document = f"Question: {q_text}\nAnswer: {a_text}"
                                qa_pairs.append(document)
                except Exception as e:
                    logger.warning(f"Failed to parse {file_path}: {e}")

    logger.info(f"Extracted {len(qa_pairs)} QA pairs.")
    
    with open(OUTPUT_FILE, 'w') as f:
        json.dump(qa_pairs, f, indent=2)
        
    logger.info(f"Saved dataset to {OUTPUT_FILE}")

if __name__ == "__main__":
    parse_medquad()
