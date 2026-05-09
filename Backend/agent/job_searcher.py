from tavily import TavilyClient
from models.job import JobListing
import os
from dotenv import load_dotenv

load_dotenv()


def search_jobs(queries: list[str]) -> list[JobListing]:
    """
    Execute all search queries against Tavily and return deduplicated job listings.
    """
    client = TavilyClient(api_key=os.getenv("TAVILY_API_KEY"))

    all_jobs = []
    seen_urls = set()   # Prevent duplicate results

    for query in queries:
        try:
            # Append "job listing" to bias results toward actual job postings
            search_query = f"{query} job listing site:linkedin.com OR site:indeed.com OR site:glassdoor.com"

            results = client.search(
                query=search_query,
                search_depth="advanced",
                max_results=5,
                include_answer=False,
                include_raw_content=False
            )

            for result in results.get("results", []):
                url = result.get("url", "")
                if url in seen_urls:
                    continue
                seen_urls.add(url)

                job = JobListing(
                    title=result.get("title", "Unknown Position"),
                    url=url,
                    description=result.get("content", "")[:1500],  # Truncate long descriptions
                    company=_extract_company_from_url(url),
                    source=_extract_domain(url)
                )
                all_jobs.append(job)

        except Exception as e:
            # Log and continue — don't crash the whole agent on one failed query
            print(f"[JobSearcher] Query failed for '{query}': {e}")
            continue

    return all_jobs[:20]   # Cap total results at 20


def _extract_domain(url: str) -> str:
    """Extract readable domain name from URL."""
    try:
        from urllib.parse import urlparse
        return urlparse(url).netloc.replace("www.", "")
    except Exception:
        return "Unknown"


def _extract_company_from_url(url: str) -> str:
    """Best-effort company name from URL (Tavily doesn't always include this)."""
    domain = _extract_domain(url)
    parts = domain.split(".")
    if parts:
        return parts[0].capitalize()
    return "Unknown Company"
