# Healthcare Virtual Assistant 🏥

AI-powered healthcare assistant using RAG (Retrieval Augmented Generation) with local LLMs for medical Q&A and appointment management.

## Tech Stack
- **Backend**: Python (Flask), SQLAlchemy, LangChain, PostgreSQL (pgvector)
- **Frontend**: React (Vite), TypeScript, TailwindCSS
- **AI**: Ollama (Mistral), Local Embeddings

## Prerequisites
- **Conda** (for Python environment)
- **Node.js** (v18+)
- **Ollama** with Mistral model
  ```bash
  ollama pull mistral
  ```

## Quick Start

### 1. Setup Backend
```bash
cd backend
conda env create -f environment.yml
conda activate healthcare_assistant
python init_db_script.py  # Initialize database
python seed_rag.py        # Seed medical data
```

### 2. Setup Frontend
```bash
cd frontend
npm install
```

### 3. Run the Application

**Terminal 1 - Start Database & Backend:**
```bash
conda run -n healthcare_assistant pg_ctl -D backend/postgres_data -l backend/logfile start
cd backend
conda activate healthcare_assistant
python app.py
```
Backend runs on `http://localhost:5001`

**Terminal 2 - Start Frontend:**
```bash
cd frontend
npm run dev
```
Frontend runs on `http://localhost:5173`

## Features
✅ **Smart Triage**: AI-powered urgency classification (RED, YELLOW, GREEN, WHITE).  
✅ **Semantic Doctor Discovery**: Intelligent matching using multilingual embeddings.  
✅ **Full Booking System**: Real-time slot reservation and appointment management.  
✅ **Conversation History**: Persistent chat storage with date-grouped viewing.  
✅ **Diagnostic Photo Analysis**: Placeholder for uploading medical reports/photos.  
✅ **Advanced RAG**: Contextual medical knowledge retrieval using Vector DB.  

## API Endpoints
- `GET /health` - Health check
- `POST /api/chat/ask` - Chat with AI assistant
- `GET/POST /api/patients` - Patient management
- `GET/POST /api/doctors` - Doctor management
- `GET/POST /api/appointments` - Appointment management

## Stopping the Application
```bash
# In each terminal: Ctrl + C
# Stop database:
conda run -n healthcare_assistant pg_ctl -D backend/postgres_data stop
```

## Project Structure
```
ProjectShoring/
├── backend/
│   ├── app.py              # Flask app
│   ├── models.py           # Database models
│   ├── routes/             # API routes
│   ├── services/           # RAG service
│   └── environment.yml     # Conda dependencies
├── frontend/
│   ├── src/
│   │   ├── components/     # React components
│   │   └── App.tsx         # Main app
│   └── package.json
└── .gitignore
```

## License
This is a challenge project for educational purposes.
