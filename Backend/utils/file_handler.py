"""
Utility functions for handling PDF and DOCX file reading.
"""
import pypdf
import io
from docx import Document


def read_pdf(file_bytes: bytes) -> str:
    """Extract text from a PDF file."""
    pdf_reader = pypdf.PdfReader(io.BytesIO(file_bytes))
    text = ""
    for page in pdf_reader.pages:
        text += page.extract_text() or ""
    return text.strip()


def read_docx(file_bytes: bytes) -> str:
    """Extract text from a Word document."""
    doc = Document(io.BytesIO(file_bytes))
    text = "\n".join([para.text for para in doc.paragraphs])
    return text.strip()
