from services.rag_service import ingest_documents
from config import Config
import logging
import torch
import json
import os

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# Sample data fallback
SAMPLE_MEDICAL_DATA = [
    "Influenza (flu) is a contagious respiratory illness caused by influenza viruses.",
    "Symptoms of flu include fever, cough, sore throat, runny or stuffy nose, muscle or body aches.",
    "The best way to prevent flu is by getting a flu vaccine each year.",
    "COVID-19 is a disease caused by a virus named SARS-CoV-2.",
    "Common symptoms of COVID-19 include fever or chills, cough, shortness of breath, fatigue."
]

def load_data_from_file(filepath):
    """Loads medical data from a JSON file (list of strings)."""
    if not os.path.exists(filepath):
        logger.warning(f"File {filepath} not found. Using sample data.")
        return None
    
    try:
        with open(filepath, 'r') as f:
            data = json.load(f)
            if isinstance(data, list):
                return [str(item) for item in data]
            else:
                logger.error("JSON file must contain a list of strings.")
                return None
    except Exception as e:
        logger.error(f"Error reading file {filepath}: {e}")
        return None

def seed_data():
    # PATH for external dataset (e.g., MedQuAD subset)
    DATASET_PATH = "medical_dataset.json" # Place your MedQuAD/MIMIC-III json here
    
    logger.info("Starting data ingestion process...")
    
    docs_to_ingest = load_data_from_file(DATASET_PATH)
    
    if not docs_to_ingest:
        logger.info("Using built-in sample data.")
        docs_to_ingest = SAMPLE_MEDICAL_DATA
    else:
        logger.info(f"Loaded {len(docs_to_ingest)} documents from {DATASET_PATH}")

    try:
        count = ingest_documents(docs_to_ingest)
        logger.info(f"Successfully ingested {count} documents into vector store '{Config.VECTOR_COLLECTION_NAME}'.")
    except Exception as e:
        logger.error(f"Error ingesting data: {e}")

    # GPU Check
    logger.info("-" * 30)
    logger.info("Checking GPU availability for Embeddings...")
    # GPU Check for Mac/Linux
    device = "cpu"
    if torch.cuda.is_available():
        device = "cuda"
        logger.info("✅ GPU (CUDA) DETECTED! Seeding will be fast.")
    elif hasattr(torch.backends, 'mps') and torch.backends.mps.is_available():
        device = "mps"
        logger.info("✅ GPU (Apple Silicon MPS) DETECTED! Seeding will be fast.")
    else:
        logger.warning("⚠️  NO GPU DETECTED. Embeddings will run on CPU (slower).")
    logger.info("-" * 30)

if __name__ == "__main__":
    seed_data()
