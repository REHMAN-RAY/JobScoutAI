from langchain_groq import ChatGroq
from langchain_core.prompts import ChatPromptTemplate
from models.candidate import CandidateProfile
import os
import json
from dotenv import load_dotenv

load_dotenv()


def generate_search_queries(profile: CandidateProfile) -> list[str]:
    """
    Autonomously generate 5 targeted job search queries from the candidate profile.
    The LLM decides what combination of skills and titles will yield the best results.
    """
    llm = ChatGroq(
        model="llama-3.1-8b-instant",
        api_key=os.getenv("GROQ_API_KEY"),
        temperature=0.3   # Slightly creative for query variety
    )

    prompt = ChatPromptTemplate.from_messages([
        ("system", """You are a job search strategist. Given a candidate's profile, 
generate 5 optimized job search queries that will find the most relevant job listings.

Rules:
- Each query should be 3-7 words, like what you'd type into a job board
- Vary the queries: mix role-based, skill-based, and industry-based queries
- Include location if provided in the profile
- Return ONLY a JSON array of strings, no explanation

Example output:
["Senior Python Developer Remote", "Machine Learning Engineer FinTech", 
"Backend Engineer FastAPI Jobs", "Data Scientist Python SQL", 
"ML Engineer NLP Deep Learning"]"""),
        ("human", """Candidate Profile:
- Job Titles: {job_titles}
- Key Skills: {skills}
- Industries: {industries}
- Years Experience: {years_exp}
- Location: {location}

Generate 5 search queries:""")
    ])

    chain = prompt | llm

    response = chain.invoke({
        "job_titles": ", ".join(profile.job_titles) if profile.job_titles else "Not specified",
        "skills": ", ".join(profile.skills[:15]) if profile.skills else "Not specified",
        "industries": ", ".join(profile.industries) if profile.industries else "Not specified",
        "years_exp": str(profile.years_of_experience) if profile.years_of_experience else "Not specified",
        "location": profile.location_preference or "Not specified"
    })

    try:
        queries = json.loads(response.content)
        if isinstance(queries, list):
            return queries[:5]  # Cap at 5 queries
    except json.JSONDecodeError:
        pass

    # Fallback: build basic queries from profile data
    fallback = []
    if profile.job_titles:
        fallback.append(profile.job_titles[0] + " jobs")
    if profile.skills:
        fallback.append(" ".join(profile.skills[:3]) + " developer")
    return fallback or ["software engineer jobs"]
