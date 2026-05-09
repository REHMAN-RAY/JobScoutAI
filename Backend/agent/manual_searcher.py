from typing import Optional
import os
from dotenv import load_dotenv
from tavily import TavilyClient
from models.candidate import CandidateProfile
from models.job import JobListing, ScoredJob
from models.search_request import ManualSearchRequest
from agent.job_searcher import search_jobs
from agent.evaluator import evaluate_all_jobs

load_dotenv()


def build_search_query(request: ManualSearchRequest) -> str:
    """Construct a Tavily search query from manual criteria."""
    query_parts = [request.query.strip()]
    if request.location:
        query_parts.append(request.location.strip())
    if request.job_type:
        query_parts.append(request.job_type.strip())
    return " ".join(query_parts).strip()


def build_profile_from_request(request: ManualSearchRequest) -> CandidateProfile:
    """Build a lightweight profile from manual search request for scoring."""
    return CandidateProfile(
        name=None,
        email=None,
        skills=request.skills or [],
        job_titles=[request.query] if request.query else [],
        years_of_experience=request.experience_years,
        education=[],
        industries=[],
        location_preference=request.location,
        raw_text=request.query
    )


def search_jobs_manual(request: ManualSearchRequest) -> list[JobListing]:
    """Search Tavily for jobs using a manual query."""
    search_query = build_search_query(request)
    if not search_query:
        return []

    return search_jobs([search_query])


def score_jobs_for_manual_search(request: ManualSearchRequest, jobs: list[JobListing]) -> list[ScoredJob]:
    """Score jobs against the manual search profile."""
    profile = build_profile_from_request(request)
    return evaluate_all_jobs(profile, jobs)


def run_manual_search(request: ManualSearchRequest, profile: Optional[CandidateProfile] = None) -> list[ScoredJob]:
    """Run manual search and return scored jobs."""
    jobs = search_jobs_manual(request)
    if profile is None:
        profile = build_profile_from_request(request)
    return evaluate_all_jobs(profile, jobs)
