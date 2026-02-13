from langchain_community.llms import Ollama
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_community.vectorstores import PGVector
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain.chains import RetrievalQA
from langchain_core.documents import Document
from config import Config
import logging

logger = logging.getLogger(__name__)

# Initialize components
llm = Ollama(model=Config.LLM_MODEL_NAME)

# --- WHY HUGGINGFACE EMBEDDINGS? ---
# 1. Performance: Runs locally (CPU/GPU) without network overhead to Ollama.
# 2. Efficiency: 'all-MiniLM-L6-v2' is optimized for speed/quality balance.
# 3. Stability: Decouples embedding generation from the LLM service.
embeddings = HuggingFaceEmbeddings(model_name=Config.EMBEDDING_MODEL_NAME)

def get_vector_store():
    return PGVector(
        connection_string=Config.DATABASE_URL,
        embedding_function=embeddings,
        collection_name=Config.VECTOR_COLLECTION_NAME,
    )

def ingest_documents(text_data):
    """
    Ingests text data into the vector store.
    text_data: List of strings or dictionaries representing medical knowledge.
    """
    text_splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=200)
    docs = [Document(page_content=t) for t in text_data]
    splits = text_splitter.split_documents(docs)
    
    vector_store = get_vector_store()
    vector_store.add_documents(splits)
    return len(splits)

def get_rag_response(query):
    """
    Retrieves context and generates a response.
    """
    vector_store = get_vector_store()
    retriever = vector_store.as_retriever(search_kwargs={"k": 3})
    
    qa_chain = RetrievalQA.from_chain_type(
        llm=llm,
        chain_type="stuff",
        retriever=retriever,
        return_source_documents=True
    )
    
    result = qa_chain.invoke({"query": query})
    return {
        "answer": result["result"],
        "source_documents": [doc.page_content for doc in result["source_documents"]]
    }

def get_triage_info(query):
    """
    Classifies the user's symptoms into a triage level using the LLM.
    """
    prompt = f"""
    Analyze the following medical query and classify it into one of these triage levels. 
    CRITICAL: Distinguish between hyperbolic/dramatic language (e.g., 'I am dying' with a flu) and objective clinical emergencies.

    Triage Levels:
    - ROSSO (Emergency: Life-threatening. E.g., chest pain, severe difficulty breathing, unconsciousness, massive bleeding).
    - GIALLO (Urgent: Severe symptoms requiring quick attention but not immediate life-threat. E.g., very high fever, deep wounds, suspected fractures).
    - VERDE (Non-Urgent: Mild symptoms. E.g., moderate fever, flu/cold symptoms, mild cough, minor injuries). NOTE: Common flu should be VERDE even if described dramatically unless specific ROSSO/GIALLO symptoms are mentioned.
    - BIANCO (Info/Routine: General inquiries, chronic mild symptoms, administrative questions).

    Query: {query}

    Return ONLY a JSON object with:
    "level": (the color in uppercase),
    "reason": (a short string in Italian explaining the choice, noting if language seems hyperbolic),
    "summary": (a 1-sentence medical summary in Italian, focusing on objective symptoms)
    """
    try:
        response = llm.invoke(prompt)
        # Basic parsing - in production use a JSON output parser from langchain
        import json
        import re
        # Find JSON block
        match = re.search(r'\{.*\}', response, re.DOTALL)
        if match:
            return json.loads(match.group())
        return {"level": "BIANCO", "reason": "Non è stato possibile determinare l'urgenza", "summary": "Richiesta generale."}
    except Exception as e:
        logger.error(f"Triage error: {e}")
        return {"level": "BIANCO", "reason": "Errore analisi", "summary": "Analisi non disponibile."}

def get_semantic_doctor_recommendation(query, doctors):
    """
    Recommends a doctor based on semantic similarity between query and doctor info.
    """
    if not doctors:
        return None
        
    try:
        from sklearn.metrics.pairwise import cosine_similarity
        import numpy as np
        
        query_embedding = embeddings.embed_query(query)
        
        best_score = -1
        recommended = None
        
        for doc in doctors:
            # Combine specialization and bio for semantic context
            doc_text = f"{doc.specialization} {doc.bio}"
            doc_embedding = embeddings.embed_query(doc_text)
            
            # Reshape for sklearn
            score = float(cosine_similarity([query_embedding], [doc_embedding])[0][0])
            logger.info(f"Similarity with Dr. {doc.last_name}: {score:.4f}")
            
            if score > best_score:
                best_score = score
                recommended = doc
                
        # Only recommend if confidence is reasonable
        if recommended and best_score > 0.2:
            logger.info(f"✅ Recommended: Dr. {recommended.last_name} (Score: {best_score:.4f})")
            return recommended
            
        logger.warning(f"⚠️ No doctor met the threshold (Best: {best_score:.4f})")
        return None
    except Exception as e:
        logger.error(f"Semantic recommendation error: {e}")
        return None
def get_vision_response(image_bytes, filename):
    """
    Analyzes an image using a multimodal model (llava).
    """
    import base64
    import requests
    import json

    try:
        # Base64 encode the image
        img_base64 = base64.b64encode(image_bytes).decode('utf-8')
        
        # Prepare the request for Ollama
        # Note: Langchain's Ollama integration might not support vision easily in older versions,
        # so we use raw requests to ensure mobility.
        url = "http://localhost:11434/api/generate"
        payload = {
            "model": Config.VISION_MODEL_NAME,
            "prompt": "Analyze this medical image (photo, analysis, or document). Describe what you see in a clinical context and highlight any potential areas of concern for a doctor to review. Respond in English.",
            "images": [img_base64],
            "stream": False
        }

        logger.info(f"Sending vision request for {filename} to {Config.VISION_MODEL_NAME}...")
        response = requests.post(url, json=payload)
        response.raise_for_status()
        
        result = response.json()
        return result.get("response", "No visual analysis available.")
        
    except Exception as e:
        logger.error(f"Vision analysis error: {e}")
        return f"Error analyzing image: {str(e)}"
