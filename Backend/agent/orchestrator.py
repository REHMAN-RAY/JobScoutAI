from langgraph.graph import StateGraph, END
from typing import TypedDict, List, Optional
from models.candidate import CandidateProfile
from models.job import JobListing, ScoredJob
from agent.query_planner import generate_search_queries
from agent.job_searcher import search_jobs
from agent.evaluator import evaluate_all_jobs
import time


# --- Agent State ---
# LangGraph passes this dictionary between nodes
class AgentState(TypedDict):
    profile: CandidateProfile
    queries: List[str]
    raw_jobs: List[JobListing]
    scored_jobs: List[ScoredJob]
    status: str
    error: Optional[str]


# --- Graph Nodes ---
# Each function is one step in the autonomous loop

def plan_queries(state: AgentState) -> AgentState:
    """Node 1: Generate search queries from the candidate profile."""
    print("[Agent] Planning search queries...")
    try:
        queries = generate_search_queries(state["profile"])
        return {**state, "queries": queries, "status": "queries_planned"}
    except Exception as e:
        return {**state, "error": str(e), "status": "error"}


def search_for_jobs(state: AgentState) -> AgentState:
    """Node 2: Search for jobs using the generated queries."""
    print(f"[Agent] Searching with {len(state['queries'])} queries...")
    try:
        jobs = search_jobs(state["queries"])
        print(f"[Agent] Found {len(jobs)} job listings.")
        return {**state, "raw_jobs": jobs, "status": "jobs_found"}
    except Exception as e:
        return {**state, "error": str(e), "status": "error"}


def evaluate_jobs(state: AgentState) -> AgentState:
    """Node 3: Score and rank all found jobs against the candidate profile."""
    print(f"[Agent] Evaluating {len(state['raw_jobs'])} jobs...")
    try:
        scored = evaluate_all_jobs(state["profile"], state["raw_jobs"])
        return {**state, "scored_jobs": scored, "status": "complete"}
    except Exception as e:
        return {**state, "error": str(e), "status": "error"}


def should_continue(state: AgentState) -> str:
    """Conditional edge: continue or stop based on current state."""
    if state.get("error"):
        return "end"
    if state["status"] == "queries_planned":
        return "search"
    if state["status"] == "jobs_found":
        return "evaluate"
    return "end"


# --- Build the Graph ---

def build_agent() -> StateGraph:
    """Construct and compile the LangGraph agentic workflow."""
    graph = StateGraph(AgentState)

    # Add nodes
    graph.add_node("plan", plan_queries)
    graph.add_node("search", search_for_jobs)
    graph.add_node("evaluate", evaluate_jobs)

    # Set entry point
    graph.set_entry_point("plan")

    # Add conditional edges
    graph.add_conditional_edges(
        "plan",
        should_continue,
        {"search": "search", "end": END}
    )
    graph.add_conditional_edges(
        "search",
        should_continue,
        {"evaluate": "evaluate", "end": END}
    )
    graph.add_edge("evaluate", END)

    return graph.compile()


def run_agent(profile: CandidateProfile) -> list[ScoredJob]:
    """
    Run the full agentic loop for a given candidate profile.
    Returns a list of scored and ranked job matches.
    """
    agent = build_agent()

    initial_state: AgentState = {
        "profile": profile,
        "queries": [],
        "raw_jobs": [],
        "scored_jobs": [],
        "status": "start",
        "error": None
    }

    final_state = agent.invoke(initial_state)

    if final_state.get("error"):
        raise RuntimeError(f"Agent failed: {final_state['error']}")

    return final_state.get("scored_jobs", [])
