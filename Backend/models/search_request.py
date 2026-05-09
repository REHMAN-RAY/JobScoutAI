from pydantic import BaseModel
from typing import List, Optional


class ManualSearchRequest(BaseModel):
    """Request body for a typed manual job search."""
    query: str
    skills: Optional[List[str]] = []
    experience_years: Optional[int] = None
    location: Optional[str] = None
    job_type: Optional[str] = None


class CVSearchRequest(BaseModel):
    """Request body for a typed search that uses an existing CV profile."""
    session_id: str
    query: str
    location: Optional[str] = None
