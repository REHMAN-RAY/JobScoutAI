from pydantic import BaseModel
from typing import Optional

class JobListing(BaseModel):
    """A single job result from Tavily search."""
    title: str
    company: Optional[str] = None
    location: Optional[str] = None
    url: str
    description: str
    source: Optional[str] = None

class ScoredJob(BaseModel):
    """A job with a match score and reasoning from the LLM."""
    job: JobListing
    score: int                  # 0-100
    match_level: str            # "Strong", "Good", "Weak"
    reasoning: str              # LLM-generated explanation
    matched_skills: list[str]   # Skills from CV that matched this job
    missing_skills: list[str]   # Skills required but not in CV
