import os
from dotenv import load_dotenv
import logging

# Load environment variables from .env file
load_dotenv()

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

class Config:
    """Centralized configuration management."""
    
    # Database
    DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://localhost/healthcare_assistant")
    if not DATABASE_URL:
        logger.critical("DATABASE_URL is missing!")
        raise ValueError("DATABASE_URL must be set in environment variables.")

    # AI / Embeddings
    EMBEDDING_MODEL_NAME = 'paraphrase-multilingual-MiniLM-L12-v2'  # Local, fast, efficient
    LLM_MODEL_NAME = "mistral" # External Ollama model
    VISION_MODEL_NAME = "llava" # Multimodal model for image analysis
    
    # Vector Store
    VECTOR_COLLECTION_NAME = "medical_knowledge"

    # App
    PORT = int(os.getenv("PORT", 5000))
    DEBUG = os.getenv("DEBUG", "True").lower() == "true"

    @classmethod
    def get_db_params(cls):
        """Extracts host, port, user, etc. from DATABASE_URL for psycopg2."""
        from urllib.parse import urlparse
        result = urlparse(cls.DATABASE_URL)
        return {
            "dbname": result.path[1:],
            "user": result.username,
            "password": result.password,
            "host": result.hostname,
            "port": result.port
        }
