
from docx import Document
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_community.vectorstores import FAISS
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_groq import ChatGroq
from langchain_core.prompts import ChatPromptTemplate
from models.candidate import CandidateProfile
import os
import json
from dotenv import load_dotenv

load_dotenv()


import io
import pypdf

def extract_text_from_pdf(file_bytes: bytes) -> str:
    """Extract all text from a PDF file."""
    pdf_reader = pypdf.PdfReader(io.BytesIO(file_bytes))
    text = ""
    for page in pdf_reader.pages:
        text += page.extract_text() or ""
    return text.strip()


def extract_text_from_docx(file_bytes: bytes) -> str:
    """Extract all text from a Word document."""
    import io
    doc = Document(io.BytesIO(file_bytes))
    text = "\n".join([para.text for para in doc.paragraphs])
    return text.strip()


def build_rag_store(text: str) -> FAISS:
    """
    Chunk the CV text and embed it into a FAISS vector store.
    This enables semantic retrieval of specific sections later.
    """
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=500,
        chunk_overlap=80
    )
    chunks = splitter.create_documents([text])

    embeddings = HuggingFaceEmbeddings(
        model_name="all-MiniLM-L6-v2"   # Free, runs locally, no API needed
    )
    vector_store = FAISS.from_documents(chunks, embeddings)
    return vector_store


def extract_candidate_profile(cv_text: str) -> CandidateProfile:
    """
    Use Groq (Llama 3) to extract structured candidate data from CV text.
    Returns a CandidateProfile with all fields populated.
    """
    llm = ChatGroq(
        model="llama-3.1-8b-instant",
        api_key=os.getenv("GROQ_API_KEY"),
        temperature=0
    )

    prompt = ChatPromptTemplate.from_messages([
        ("system", """You are a CV parsing expert. Extract structured information 
from the provided CV text. Return ONLY valid JSON with no explanation, no markdown 
backticks, and no additional text.

JSON format:
{{
  "name": "Full Name or null",
  "email": "email@example.com or null",
  "skills": ["Python", "React", "SQL"],
  "job_titles": ["Most Recent Title", "Previous Title"],
  "years_of_experience": 5,
  "education": ["Degree, Institution, Year"],
  "industries": ["Industry1", "Industry2"],
  "location_preference": "City, Country or Remote or null"
}}"""),
        ("human", "CV Text:\n\n{cv_text}")
    ])

    chain = prompt | llm
    response = chain.invoke({"cv_text": cv_text[:6000]})  # Truncate for token limit

    try:
        data = json.loads(response.content)
        profile = CandidateProfile(**data, raw_text=cv_text)
        return profile
    except (json.JSONDecodeError, Exception) as e:
        # Fallback: return minimal profile with raw text so agent can still run
        return CandidateProfile(raw_text=cv_text)


def parse_cv(file_bytes: bytes, filename: str) -> tuple[CandidateProfile, FAISS]:
    """
    Main entry point for CV processing.
    Returns: (CandidateProfile, FAISS vector store)
    """
    # Step 1: Extract raw text
    if filename.lower().endswith(".pdf"):
        text = extract_text_from_pdf(file_bytes)
    elif filename.lower().endswith((".docx", ".doc")):
        text = extract_text_from_docx(file_bytes)
    else:
        raise ValueError("Unsupported file type. Please upload a PDF or DOCX file.")

    if not text.strip():
        raise ValueError("Could not extract text from the uploaded file.")

    # Step 2: Build RAG vector store
    vector_store = build_rag_store(text)

    # Step 3: Extract structured profile with LLM
    profile = extract_candidate_profile(text)

    return profile, vector_store
