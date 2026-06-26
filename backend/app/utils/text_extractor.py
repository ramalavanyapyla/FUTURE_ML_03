"""
Text extraction utilities for PDF, DOCX, TXT files
"""
import io
from typing import Optional

def extract_text_from_file(file_bytes: bytes, filename: str) -> str:
    """Extract text from PDF, DOCX, or TXT file bytes."""
    ext = filename.lower().split('.')[-1]
    if ext == 'txt':
        return _extract_txt(file_bytes)
    elif ext == 'pdf':
        return _extract_pdf(file_bytes)
    elif ext in ('doc', 'docx'):
        return _extract_docx(file_bytes)
    else:
        return file_bytes.decode('utf-8', errors='ignore')

def _extract_txt(file_bytes: bytes) -> str:
    for enc in ('utf-8', 'latin-1', 'cp1252'):
        try:
            return file_bytes.decode(enc)
        except UnicodeDecodeError:
            continue
    return file_bytes.decode('utf-8', errors='ignore')

def _extract_pdf(file_bytes: bytes) -> str:
    try:
        import pdfplumber
        with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
            texts = []
            for page in pdf.pages:
                t = page.extract_text()
                if t:
                    texts.append(t)
            return '\n'.join(texts)
    except ImportError:
        pass
    try:
        import PyPDF2
        reader = PyPDF2.PdfReader(io.BytesIO(file_bytes))
        return '\n'.join(
            page.extract_text() or '' for page in reader.pages
        )
    except Exception as e:
        return f"[PDF extraction failed: {e}]"

def _extract_docx(file_bytes: bytes) -> str:
    try:
        from docx import Document
        doc = Document(io.BytesIO(file_bytes))
        return '\n'.join(para.text for para in doc.paragraphs if para.text.strip())
    except Exception as e:
        return f"[DOCX extraction failed: {e}]"
