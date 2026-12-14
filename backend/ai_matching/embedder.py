import logging
import os
import threading
from functools import lru_cache
from typing import List

from django.conf import settings

os.environ.setdefault('HF_HUB_DISABLE_SYMLINKS_WARNING', '1')

logger = logging.getLogger(__name__)

DEFAULT_EMBEDDING_BACKEND = 'fastembed'
DEFAULT_EMBEDDING_MODEL = 'BAAI/bge-small-en-v1.5'

_model_load_lock = threading.Lock()


class Embedder:
    """Thin embedding wrapper supporting fastembed (default) or sentence-transformers."""

    def __init__(self, backend: str = None, model_name: str = None):
        self.backend = (
            backend or getattr(settings, 'AI_EMBEDDING_BACKEND', DEFAULT_EMBEDDING_BACKEND)
        ).lower()
        self.model_name = model_name or getattr(
            settings, 'AI_EMBEDDING_MODEL', DEFAULT_EMBEDDING_MODEL
        )
        self._model = None

    def _load_model(self):
        if self._model is not None:
            return self._model

        with _model_load_lock:
            if self._model is not None:
                return self._model

            if self.backend == 'fastembed':
                from fastembed import TextEmbedding

                self._model = TextEmbedding(model_name=self.model_name)
            elif self.backend == 'sentence-transformers':
                from sentence_transformers import SentenceTransformer

                self._model = SentenceTransformer(self.model_name)
            else:
                raise ValueError(
                    f"Unsupported AI_EMBEDDING_BACKEND '{self.backend}'. "
                    "Use 'fastembed' or 'sentence-transformers'."
                )
        return self._model

    def embed_documents(self, texts: List[str]) -> List[List[float]]:
        """Embed a list of text strings into normalized float vectors."""
        cleaned = [t.strip() for t in texts if t and t.strip()]
        if not cleaned:
            return []

        model = self._load_model()
        if self.backend == 'fastembed':
            vectors = list(model.embed(cleaned))
            return [
                vec.tolist() if hasattr(vec, 'tolist') else list(vec)
                for vec in vectors
            ]

        vectors = model.encode(cleaned, normalize_embeddings=True)
        return [
            vec.tolist() if hasattr(vec, 'tolist') else list(vec)
            for vec in vectors
        ]

    def embed_query(self, text: str) -> List[float]:
        """Embed a single query string into a float vector."""
        vectors = self.embed_documents([text])
        return vectors[0] if vectors else []


@lru_cache(maxsize=4)
def _cached_embedder(backend: str, model_name: str) -> Embedder:
    return Embedder(backend=backend, model_name=model_name)


def get_embedder() -> Embedder:
    """Return a cached Embedder configured from Django settings."""
    backend = getattr(settings, 'AI_EMBEDDING_BACKEND', DEFAULT_EMBEDDING_BACKEND).lower()
    model_name = getattr(settings, 'AI_EMBEDDING_MODEL', DEFAULT_EMBEDDING_MODEL)
    return _cached_embedder(backend, model_name)
