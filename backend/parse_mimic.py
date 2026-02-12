import pandas as pd
import json
import os
import logging

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

MIMIC_DIR = "data/MIMIC-III-demo"
OUTPUT_FILE = "medical_dataset.json" # Append to existing file

def parse_mimic():
    if not os.path.exists(MIMIC_DIR):
        logger.error(f"MIMIC directory not found at {MIMIC_DIR}")
        return

    docs = []
    
    # Load existing data if available
    if os.path.exists(OUTPUT_FILE):
        try:
            with open(OUTPUT_FILE, 'r') as f:
                docs = json.load(f)
            logger.info(f"Loaded {len(docs)} existing documents from {OUTPUT_FILE}")
        except json.JSONDecodeError:
            logger.warning(f"Could not read existing {OUTPUT_FILE}, starting fresh.")
            docs = []

    # 1. Process NOTEEVENTS.csv (Clinical Notes)
    notes_file = os.path.join(MIMIC_DIR, "NOTEEVENTS.csv")
    if os.path.exists(notes_file):
        logger.info(f"Processing {notes_file}...")
        try:
            df = pd.read_csv(notes_file)
            # Extract relevant columns: category, description, text
            for _, row in df.iterrows():
                category = row.get('category', 'Unknown')
                description = row.get('description', 'No Description')
                text = row.get('text', '')
                
                if pd.notna(text) and len(str(text)) > 50: # Filter short/empty notes
                    doc = f"Appunto Clinico ({category} - {description}):\n{text}"
                    docs.append(doc)
            logger.info(f"Added {len(df)} clinical notes.")
        except Exception as e:
            logger.error(f"Error processing NOTEEVENTS.csv: {e}")
    else:
        logger.warning(f"{notes_file} not found.")

    # 2. Process DIAGNOSES (D_ICD_DIAGNOSES.csv) - Definitions/Descriptions
    diag_file = os.path.join(MIMIC_DIR, "D_ICD_DIAGNOSES.csv")
    if os.path.exists(diag_file):
        logger.info(f"Processing {diag_file}...")
        try:
            df = pd.read_csv(diag_file)
            for _, row in df.iterrows():
                code = row.get('ICD9_CODE', '')
                title = row.get('LONG_TITLE', '')
                if pd.notna(title):
                    doc = f"Definizione ICD-9 {code}: {title}"
                    docs.append(doc)
            logger.info(f"Added {len(df)} diagnosis definitions.")
        except Exception as e:
            logger.error(f"Error processing D_ICD_DIAGNOSES.csv: {e}")

    # Save outputs
    logger.info(f"Total documents: {len(docs)}")
    with open(OUTPUT_FILE, 'w') as f:
        json.dump(docs, f, indent=2)
    logger.info(f"Saved merged dataset to {OUTPUT_FILE}")

if __name__ == "__main__":
    parse_mimic()
