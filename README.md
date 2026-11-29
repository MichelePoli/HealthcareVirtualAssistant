# Healthcare Virtual Assistant 🏥

AI-powered healthcare assistant using RAG (Retrieval Augmented Generation) with local LLMs for medical Q&A and appointment management.

## Tech Stack
- **Backend**: Python (Flask), SQLAlchemy, LangChain, PostgreSQL (pgvector)
- **Frontend**: React (Vite), TypeScript, TailwindCSS
- **AI**: Ollama (Mistral & Llava), Local Embeddings (MiniLM)

## Prerequisites
- **Conda** (for Python environment)
- **Node.js** (v18+)
- **Ollama** models:
  ```bash
  ollama pull mistral  # For Chat & Triage
  ollama pull llava    # For Image Analysis
  ```

## Quick Start

### 1. Setup Backend
```bash
cd backend
conda env create -f environment.yml
conda activate healthcare_assistant

# Create .env file with your credentials (example)
echo "DATABASE_URL=postgresql://localhost/healthcare_assistant" > .env
echo "PORT=5001" >> .env

python init_db_script.py  # Initialize database & seed doctors
python seed_rag.py        # Seed medical knowledge
```

### 2. Setup Frontend
```bash
cd frontend
npm install
```

### 3. Run the Application

**Terminal 1 - Start Backend:**
```bash
cd backend
conda activate healthcare_assistant
python app.py
```
Backend runs on `http://localhost:5001` (Note: Ensure your PostgreSQL service is running).

**Terminal 2 - Start Frontend:**
```bash
cd frontend
npm run dev
```
Frontend runs on `http://localhost:5173`

## Features
✅ **Advanced Authentication**: Secure login and registration flow for Patients and Doctors.  
✅ **Dynamic AI Triage**: Real-time persisted urgency classification (RED/YELLOW/GREEN).  
✅ **Multi-modal Diagnostics**: Direct medical image/document analysis via Llava.  
✅ **Clinical PDF Export**: Professional medical reports generated for doctor archives.  
✅ **Semantic Doctor Discovery**: Intelligent matching using multilingual embeddings.  
✅ **Full Booking System**: Real-time slot management with past-slot filtering.  
✅ **Advanced RAG**: Contextual medical knowledge retrieval from custom medical datasets.  

## API Endpoints
- `GET /health` - Health check
- `POST /api/chat/ask` - Chat with AI assistant
- `GET/POST /api/patients` - Patient management
- `GET/POST /api/doctors` - Doctor management
- `GET/POST /api/appointments` - Appointment management

## Stopping the Application
- **Frontend/Backend**: Press `Ctrl + C` in each terminal.
- **Stop Database**:
  ```bash
  conda run -n healthcare_assistant pg_ctl -D backend/postgres_data stop
  ```

## Project Structure
```
HealthcareVirtualAssistant/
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
Personal project for educational purposes. Not a medical device: answers are not medical advice.
