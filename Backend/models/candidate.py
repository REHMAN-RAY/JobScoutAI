from pydantic import BaseModel
from typing import List, Optional

class CandidateProfile(BaseModel):
    """Structured data extracted from a CV."""
    name: Optional[str] = None
    email: Optional[str] = None
    skills: List[str] = []
    job_titles: List[str] = []          # e.g. ["Senior Python Developer", "ML Engineer"]
    years_of_experience: Optional[int] = None
    education: List[str] = []           # e.g. ["BSc Computer Science, MIT"]
    industries: List[str] = []          # e.g. ["FinTech", "SaaS"]
    location_preference: Optional[str] = None
    raw_text: str = ""                  # Full CV text for RAG retrieval
