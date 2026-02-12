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
    Analyze the following medical query and classify it into one of these triage levels:
    - ROSSO (Emergenza: Pericolo di vita, dolore toracico acuto, difficoltà respiratoria grave, incoscienza)
    - GIALLO (Urgente: Sintomi gravi che richiedono attenzione rapida, ma non immediato pericolo di vita)
    - VERDE (Non urgente: Sintomi lievi, ferite superficiali, febbre moderata)
    - BIANCO (Info/Consulenza: Richieste di informazioni, sintomi cronici lievi)

    Query: {query}

    Return ONLY a JSON object with:
    "level": (the color in uppercase),
    "reason": (a short string in Italian explaining why this level was chosen),
    "summary": (a 1-sentence medical summary in Italian)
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
