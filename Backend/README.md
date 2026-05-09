# JobScout AI

An autonomous career agent that analyzes your CV, searches for real-time 
job listings, and explains every recommendation.

## Architecture

CV Upload → RAG Extraction → LLM Query Planning → Tavily Search → 
LLM Scoring → Ranked Results

## Tech Stack
- **FastAPI** — REST API backend
- **LangGraph** — Agentic workflow orchestration  
- **LangChain + Groq (Llama 3)** — CV parsing and job evaluation
- **Tavily** — Real-time job search
- **FAISS + HuggingFace** — CV vector embeddings (RAG)
- **Railway** — Hosting

## Setup

```bash
git clone https://github.com/YOUR_USERNAME/jobscout-ai.git
cd jobscout-ai
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env  # Add your API keys
uvicorn main:app --reload
```

## Environment Variables
| Variable | Description |
|---|---|
| GROQ_API_KEY | From https://console.groq.com |
| TAVILY_API_KEY | From https://app.tavily.com |

## API Endpoints
- `POST /upload-cv` — Upload a PDF or DOCX CV
- `GET /status/{session_id}` — Check processing status
- `GET /results/{session_id}` — Get ranked job matches
- `POST /search` — Manual job search using a typed query
- `POST /search-with-cv` — Manual query search scored against an uploaded CV profile
- `GET /health` — Health check
