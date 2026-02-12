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
✅ Real-time chat with AI medical assistant  
✅ RAG-powered contextual responses  
✅ PostgreSQL with vector similarity search  
✅ RESTful API for patients, doctors, appointments  
🚧 Appointment booking UI (in progress)  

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
