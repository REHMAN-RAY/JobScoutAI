from fastapi import FastAPI, UploadFile, File, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import uuid
import asyncio

from agent.cv_parser import parse_cv
from agent.orchestrator import run_agent
from agent.manual_searcher import run_manual_search
from models.candidate import CandidateProfile
from models.job import ScoredJob
from models.search_request import ManualSearchRequest, CVSearchRequest

app = FastAPI(
    title="JobScout AI",
    description="Autonomous career agent for intelligent job matching",
    version="1.0.0"
)

# CORS — allow the frontend to call this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],   # In production, restrict to your frontend domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory job store (replace with a database in production)
# Key: session_id → Value: list of ScoredJob results
job_results_store: dict = {}
processing_status: dict = {}   # Key: session_id → "processing" | "complete" | "error"
candidate_profiles_store: dict = {}  # Key: session_id → CandidateProfile


# --- Response Models ---

class UploadResponse(BaseModel):
    session_id: str
    message: str
    candidate_name: Optional[str]
    skills_found: int
    job_titles: List[str]


class StatusResponse(BaseModel):
    session_id: str
    status: str   # "processing" | "complete" | "error"
    jobs_found: Optional[int] = None


class JobResultsResponse(BaseModel):
    session_id: str
    total_jobs: int
    results: List[dict]


# --- Helper: Run agent in background ---

async def run_agent_background(session_id: str, profile: CandidateProfile):
    """Run the agentic workflow asynchronously without blocking the API."""
    try:
        processing_status[session_id] = "processing"
        loop = asyncio.get_event_loop()

        # Run the synchronous agent in a thread pool to avoid blocking
        scored_jobs = await loop.run_in_executor(None, run_agent, profile)

        job_results_store[session_id] = scored_jobs
        processing_status[session_id] = "complete"
        print(f"[API] Session {session_id} complete — {len(scored_jobs)} jobs found.")

    except Exception as e:
        processing_status[session_id] = "error"
        job_results_store[session_id] = []
        print(f"[API] Session {session_id} error: {e}")


# --- Endpoints ---

@app.get("/health")
async def health_check():
    """Simple health check for Railway deployment."""
    return {"status": "ok", "service": "JobScout AI"}


@app.post("/upload-cv", response_model=UploadResponse)
async def upload_cv(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...)
):
    """
    Step 1: Upload a CV file (PDF or DOCX).
    Parses the file, extracts candidate profile, and starts the agentic search.
    Returns a session_id to poll for results.
    """
    # Validate file type
    if not file.filename.lower().endswith((".pdf", ".docx", ".doc")):
        raise HTTPException(
            status_code=400,
            detail="Only PDF and Word (.docx) files are supported."
        )

    # Read file content
    file_bytes = await file.read()

    # Limit file size to 10MB
    if len(file_bytes) > 10 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File size must be under 10MB.")

    try:
        # Parse CV and build RAG store
        profile, vector_store = parse_cv(file_bytes, file.filename)
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))

    # Generate unique session ID
    session_id = str(uuid.uuid4())
    candidate_profiles_store[session_id] = profile

    # Start agent in background (non-blocking)
    background_tasks.add_task(run_agent_background, session_id, profile)

    return UploadResponse(
        session_id=session_id,
        message="CV uploaded successfully. Job search has started.",
        candidate_name=profile.name,
        skills_found=len(profile.skills),
        job_titles=profile.job_titles[:3]
    )


@app.get("/status/{session_id}", response_model=StatusResponse)
async def get_status(session_id: str):
    """
    Step 2: Poll this endpoint to check if the agent has finished.
    Frontend should call this every 3-5 seconds after upload.
    """
    if session_id not in processing_status:
        raise HTTPException(status_code=404, detail="Session not found.")

    status = processing_status[session_id]
    jobs = job_results_store.get(session_id, [])

    return StatusResponse(
        session_id=session_id,
        status=status,
        jobs_found=len(jobs) if status == "complete" else None
    )


@app.get("/results/{session_id}", response_model=JobResultsResponse)
async def get_results(session_id: str, min_score: int = 0, limit: int = 20):
    """
    Step 3: Retrieve the ranked job matches once processing is complete.
    Optional filters: min_score (0-100), limit (max results to return).
    """
    if session_id not in processing_status:
        raise HTTPException(status_code=404, detail="Session not found.")

    if processing_status[session_id] == "processing":
        raise HTTPException(
            status_code=202,
            detail="Results are still being processed. Please try again shortly."
        )

    if processing_status[session_id] == "error":
        raise HTTPException(
            status_code=500,
            detail="An error occurred during job search. Please try uploading again."
        )

    scored_jobs: list[ScoredJob] = job_results_store.get(session_id, [])

    # Apply filters
    filtered = [j for j in scored_jobs if j.score >= min_score]
    filtered = filtered[:limit]

    # Convert to serializable dicts
    results = []
    for sj in filtered:
        results.append({
            "title": sj.job.title,
            "company": sj.job.company,
            "location": sj.job.location,
            "url": sj.job.url,
            "source": sj.job.source,
            "description": sj.job.description[:500],  # Preview only
            "score": sj.score,
            "match_level": sj.match_level,
            "reasoning": sj.reasoning,
            "matched_skills": sj.matched_skills,
            "missing_skills": sj.missing_skills
        })

    return JobResultsResponse(
        session_id=session_id,
        total_jobs=len(results),
        results=results
    )


def _format_scored_jobs(session_id: str, scored_jobs: list[ScoredJob]) -> JobResultsResponse:
    results = []
    for sj in scored_jobs:
        results.append({
            "title": sj.job.title,
            "company": sj.job.company,
            "location": sj.job.location,
            "url": sj.job.url,
            "source": sj.job.source,
            "description": sj.job.description[:500],
            "score": sj.score,
            "match_level": sj.match_level,
            "reasoning": sj.reasoning,
            "matched_skills": sj.matched_skills,
            "missing_skills": sj.missing_skills
        })

    return JobResultsResponse(
        session_id=session_id,
        total_jobs=len(results),
        results=results
    )


@app.post("/search")
async def manual_job_search(request: ManualSearchRequest):
    """Allow users to type a query and see scored job matches without uploading a CV."""
    if not request.query:
        raise HTTPException(status_code=400, detail="Query text is required.")

    scored_jobs = run_manual_search(request)
    return _format_scored_jobs("manual", scored_jobs)


@app.post("/search-with-cv")
async def search_with_cv_context(request: CVSearchRequest):
    """Search using a typed query and score results against an existing uploaded CV profile."""
    if request.session_id not in candidate_profiles_store:
        raise HTTPException(status_code=404, detail="Session not found or CV profile unavailable.")

    profile = candidate_profiles_store[request.session_id]
    manual_request = ManualSearchRequest(
        query=request.query,
        skills=profile.skills,
        experience_years=profile.years_of_experience,
        location=request.location or profile.location_preference,
    )
    scored_jobs = run_manual_search(manual_request, profile)
    return _format_scored_jobs(request.session_id, scored_jobs)


@app.get("/candidate/{session_id}")
async def get_candidate_profile(session_id: str):
    """
    Optional: Return the extracted candidate profile for the session.
    Useful for the frontend to display "what we found in your CV".
    """
    if session_id not in candidate_profiles_store:
        raise HTTPException(status_code=404, detail="Session not found.")
    profile = candidate_profiles_store[session_id]
    return profile.dict()
