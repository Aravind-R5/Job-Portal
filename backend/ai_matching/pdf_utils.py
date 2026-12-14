import io
import logging
from pathlib import Path
from typing import List

from pypdf import PdfReader

logger = logging.getLogger(__name__)


def extract_pdf_text(file_source) -> str:
    """Safely extract text from a Django FieldFile, file-like object, or filesystem path."""
    if not file_source:
        return ''

    try:
        if isinstance(file_source, (str, Path)):
            path = Path(file_source)
            if not path.exists():
                return ''
            reader = PdfReader(str(path))
        elif hasattr(file_source, 'open'):
            # Django FieldFile
            if not getattr(file_source, 'name', ''):
                return ''
            with file_source.open('rb') as fh:
                raw_bytes = fh.read()
            if not raw_bytes:
                return ''
            reader = PdfReader(io.BytesIO(raw_bytes))
        else:
            reader = PdfReader(file_source)

        pages = []
        for page in reader.pages:
            page_text = page.extract_text() or ''
            if page_text.strip():
                pages.append(page_text.strip())
        return '\n'.join(pages).strip()
    except Exception as exc:
        logger.warning('Failed to extract PDF text: %s', exc)
        return ''


def chunk_text(text: str, chunk_size: int = 800, overlap: int = 120) -> List[str]:
    """Split text into overlapping character chunks aligned to word boundaries."""
    normalized = ' '.join((text or '').split())
    if not normalized:
        return []

    if len(normalized) <= chunk_size:
        return [normalized]

    chunks = []
    start = 0
    length = len(normalized)

    while start < length:
        end = min(start + chunk_size, length)
        if end < length:
            split_at = normalized.rfind(' ', start, end)
            if split_at > start + chunk_size // 2:
                end = split_at

        chunk = normalized[start:end].strip()
        if chunk:
            chunks.append(chunk)

        if end >= length:
            break
        start = max(end - overlap, start + 1)

    return chunks
