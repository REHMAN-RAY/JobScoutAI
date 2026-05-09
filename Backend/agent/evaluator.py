from langchain_groq import ChatGroq
from langchain_core.prompts import ChatPromptTemplate
from models.candidate import CandidateProfile
from models.job import JobListing, ScoredJob
import os
import json
from dotenv import load_dotenv

load_dotenv()


def evaluate_job_match(profile: CandidateProfile, job: JobListing) -> ScoredJob:
    """
    Score a single job against the candidate profile using Groq Llama 3.
    Returns a ScoredJob with score (0-100), match level, and reasoning.
    """
    llm = ChatGroq(
        model="llama-3.1-8b-instant",
        api_key=os.getenv("GROQ_API_KEY"),
        temperature=0
    )

    prompt = ChatPromptTemplate.from_messages([
        ("system", """You are a career advisor and recruitment expert. Evaluate how 
well a job listing matches a candidate's profile.

Score the match from 0-100 using these criteria:
- Skills alignment (40 points): How many required skills does the candidate have?
- Experience level (25 points): Does the candidate's seniority match the role?
- Industry/domain fit (20 points): Is the industry relevant to the candidate?
- Title alignment (15 points): Does the job title match the candidate's trajectory?

Return ONLY valid JSON with no explanation, no markdown backticks:
{{
  "score": 85,
  "match_level": "Strong",
  "reasoning": "2-3 sentence explanation of why this is or isn't a good match",
  "matched_skills": ["Python", "FastAPI"],
  "missing_skills": ["Kubernetes", "Terraform"]
}}

match_level must be exactly one of: "Strong" (score 75+), "Good" (50-74), "Weak" (0-49)"""),
        ("human", """CANDIDATE PROFILE:
- Skills: {skills}
- Job Titles: {job_titles}
- Years of Experience: {years_exp}
- Industries: {industries}

JOB LISTING:
Title: {job_title}
Description: {job_description}

Evaluate the match:""")
    ])

    chain = prompt | llm

    try:
        response = chain.invoke({
            "skills": ", ".join(profile.skills[:20]),
            "job_titles": ", ".join(profile.job_titles),
            "years_exp": str(profile.years_of_experience or "Not specified"),
            "industries": ", ".join(profile.industries),
            "job_title": job.title,
            "job_description": job.description[:2000]
        })

        data = json.loads(response.content)

        return ScoredJob(
            job=job,
            score=int(data.get("score", 0)),
            match_level=data.get("match_level", "Weak"),
            reasoning=data.get("reasoning", "Unable to generate reasoning."),
            matched_skills=data.get("matched_skills", []),
            missing_skills=data.get("missing_skills", [])
        )

    except Exception as e:
        print(f"[Evaluator] Scoring failed for '{job.title}': {e}")
        return ScoredJob(
            job=job,
            score=0,
            match_level="Weak",
            reasoning="Could not evaluate this listing.",
            matched_skills=[],
            missing_skills=[]
        )


def evaluate_all_jobs(profile: CandidateProfile, jobs: list[JobListing]) -> list[ScoredJob]:
    """
    Score all jobs and return them sorted by score (highest first).
    """
    scored = []
    for job in jobs:
        scored_job = evaluate_job_match(profile, job)
        scored.append(scored_job)

    # Sort by score descending
    scored.sort(key=lambda x: x.score, reverse=True)
    return scored
