import logging
import math
import threading
from pathlib import Path
from typing import Dict, List, Optional, Tuple

import chromadb
from django.conf import settings

from .embedder import get_embedder
from .pdf_utils import chunk_text, extract_pdf_text

logger = logging.getLogger(__name__)

JOBS_COLLECTION = 'jobs'
RESUMES_COLLECTION = 'resumes'

_client = None
_client_path = None
_client_lock = threading.Lock()
_index_lock = threading.Lock()


def is_ai_matching_enabled() -> bool:
    return bool(getattr(settings, 'AI_MATCHING_ENABLED', True))


def get_chroma_path() -> str:
    default_path = Path(settings.BASE_DIR) / 'chroma_db'
    return str(getattr(settings, 'CHROMA_PATH', default_path))


def reset_client() -> None:
    """Reset cached Chroma client (primarily for tests using override_settings)."""
    global _client, _client_path
    _client = None
    _client_path = None


def get_chroma_client():
    global _client, _client_path
    target_path = get_chroma_path()
    with _client_lock:
        if _client is None or _client_path != target_path:
            Path(target_path).mkdir(parents=True, exist_ok=True)
            _client = chromadb.PersistentClient(path=target_path)
            _client_path = target_path
        return _client


def get_collection(name: str):
    client = get_chroma_client()
    return client.get_or_create_collection(
        name=name,
        metadata={'hnsw:space': 'cosine'},
    )


def build_job_text(job) -> str:
    parts = [
        f"Title: {job.title}" if job.title else '',
        f"Skills: {job.skills}" if job.skills else '',
        f"Description: {job.description}" if job.description else '',
        f"Requirements: {job.requirements}" if job.requirements else '',
        f"Responsibilities: {job.responsibilities}" if job.responsibilities else '',
        f"Location: {job.location}" if job.location else '',
        f"Experience: {job.experience_level}" if job.experience_level else '',
        f"Type: {job.job_type}" if job.job_type else '',
    ]
    return '\n'.join(p for p in parts if p).strip()


def _distance_to_score(distance: float) -> float:
    similarity = max(0.0, min(1.0, 1.0 - float(distance)))
    return round(similarity * 100.0, 1)


def _cosine_similarity(vec_a: List[float], vec_b: List[float]) -> float:
    if not vec_a or not vec_b or len(vec_a) != len(vec_b):
        return 0.0
    dot = sum(a * b for a, b in zip(vec_a, vec_b))
    norm_a = math.sqrt(sum(a * a for a in vec_a))
    norm_b = math.sqrt(sum(b * b for b in vec_b))
    if norm_a == 0.0 or norm_b == 0.0:
        return 0.0
    return max(0.0, min(1.0, dot / (norm_a * norm_b)))


def upsert_job(job) -> bool:
    """Embed and upsert a Job record into the `jobs` Chroma collection."""
    if not is_ai_matching_enabled():
        return False

    try:
        text = build_job_text(job)
        if not text:
            return False
        vector = get_embedder().embed_query(text)
        if not vector:
            return False

        collection = get_collection(JOBS_COLLECTION)
        collection.upsert(
            ids=[f'job_{job.id}'],
            embeddings=[vector],
            metadatas=[{
                'job_id': int(job.id),
                'is_active': bool(job.is_active),
            }],
        )
        return True
    except Exception:
        logger.exception('Failed to upsert job vector for job_id=%s', getattr(job, 'id', None))
        return False


def delete_job(job_id: int) -> bool:
    """Delete a Job vector from the `jobs` Chroma collection."""
    if not is_ai_matching_enabled():
        return False

    try:
        collection = get_collection(JOBS_COLLECTION)
        collection.delete(ids=[f'job_{int(job_id)}'])
        return True
    except Exception:
        logger.exception('Failed to delete job vector for job_id=%s', job_id)
        return False


def _delete_resume_chunks(source: str, object_id: int) -> None:
    collection = get_collection(RESUMES_COLLECTION)
    collection.delete(
        where={'$and': [{'source': source}, {'object_id': int(object_id)}]}
    )


def _upsert_resume_file(
    source: str,
    object_id: int,
    user_id: int,
    file_field,
    job_id: int = -1,
) -> bool:
    if not is_ai_matching_enabled():
        return False

    try:
        _delete_resume_chunks(source, object_id)
        if not file_field:
            return False

        text = extract_pdf_text(file_field)
        chunks = chunk_text(text)
        if not chunks:
            return False

        vectors = get_embedder().embed_documents(chunks)
        if not vectors:
            return False

        ids = [f'{source}_{object_id}_chunk_{idx}' for idx in range(len(chunks))]
        metadatas = [
            {
                'source': source,
                'object_id': int(object_id),
                'user_id': int(user_id),
                'job_id': int(job_id),
                'chunk_index': idx,
            }
            for idx in range(len(chunks))
        ]
        collection = get_collection(RESUMES_COLLECTION)
        collection.upsert(ids=ids, embeddings=vectors, metadatas=metadatas)
        return True
    except Exception:
        logger.exception(
            'Failed to upsert resume vectors for source=%s object_id=%s',
            source,
            object_id,
        )
        return False


def upsert_resume_for_application(application) -> bool:
    return _upsert_resume_file(
        source='application',
        object_id=application.id,
        user_id=application.applicant_id,
        file_field=application.resume,
        job_id=application.job_id,
    )


def delete_resume_for_application(application_id: int) -> bool:
    if not is_ai_matching_enabled():
        return False
    try:
        _delete_resume_chunks('application', application_id)
        return True
    except Exception:
        logger.exception('Failed to delete resume vectors for application_id=%s', application_id)
        return False


def upsert_resume_for_profile(profile) -> bool:
    return _upsert_resume_file(
        source='profile',
        object_id=profile.id,
        user_id=profile.user_id,
        file_field=profile.resume,
        job_id=-1,
    )


def delete_resume_for_profile(profile_id: int) -> bool:
    if not is_ai_matching_enabled():
        return False
    try:
        _delete_resume_chunks('profile', profile_id)
        return True
    except Exception:
        logger.exception('Failed to delete resume vectors for profile_id=%s', profile_id)
        return False


def _get_latest_candidate_resume(user) -> Optional[Tuple[str, object]]:
    from jobs.models import Application, Profile

    latest_app = (
        Application.objects.filter(applicant=user)
        .exclude(resume='')
        .exclude(resume__isnull=True)
        .order_by('-applied_at')
        .first()
    )
    profile = (
        Profile.objects.filter(user=user)
        .exclude(resume='')
        .exclude(resume__isnull=True)
        .first()
    )

    if latest_app and profile:
        if profile.updated_at and latest_app.applied_at and profile.updated_at > latest_app.applied_at:
            return ('profile', profile)
        return ('application', latest_app)
    if latest_app:
        return ('application', latest_app)
    if profile:
        return ('profile', profile)
    return None


def _get_or_index_resume_vectors(source: str, obj) -> List[List[float]]:
    resumes_col = get_collection(RESUMES_COLLECTION)
    res = resumes_col.get(
        where={'$and': [{'source': source}, {'object_id': int(obj.id)}]},
        include=['embeddings'],
    )
    embeddings = res.get('embeddings')
    if embeddings is not None and len(embeddings) > 0:
        return [list(e) for e in embeddings]

    if source == 'application':
        upsert_resume_for_application(obj)
    else:
        upsert_resume_for_profile(obj)

    res = resumes_col.get(
        where={'$and': [{'source': source}, {'object_id': int(obj.id)}]},
        include=['embeddings'],
    )
    embeddings = res.get('embeddings')
    if embeddings is None:
        return []
    return [list(e) for e in embeddings]


def _ensure_jobs_indexed() -> int:
    from jobs.models import Job

    with _index_lock:
        jobs_col = get_collection(JOBS_COLLECTION)
        count = jobs_col.count()
        if count > 0:
            return count

        for job in Job.objects.filter(is_active=True):
            upsert_job(job)
        return jobs_col.count()


def recommend_jobs_for_user(user, limit: int = 5) -> Tuple[List[Tuple[object, float]], str]:
    """
    Return top matching active Jobs with match_score (0-100) for the candidate's latest resume.
    Returns ([(Job, score), ...], status) where status is 'ok', 'disabled', 'no_resume', or 'error'.
    """
    if not is_ai_matching_enabled():
        return ([], 'disabled')

    try:
        from jobs.models import Job

        latest = _get_latest_candidate_resume(user)
        if latest is None:
            return ([], 'no_resume')

        source, obj = latest
        resume_vectors = _get_or_index_resume_vectors(source, obj)
        if not resume_vectors:
            return ([], 'no_resume')

        total_indexed = _ensure_jobs_indexed()
        if total_indexed == 0:
            return ([], 'ok')

        jobs_col = get_collection(JOBS_COLLECTION)
        active_count = Job.objects.filter(is_active=True).count()
        if active_count == 0:
            return ([], 'ok')

        n_results = min(max(limit * 3, limit), total_indexed)
        query_res = jobs_col.query(
            query_embeddings=resume_vectors,
            n_results=n_results,
            where={'is_active': True},
            include=['metadatas', 'distances'],
        )

        best_scores: Dict[int, float] = {}
        metadatas_list = query_res.get('metadatas') or []
        distances_list = query_res.get('distances') or []

        for metas, dists in zip(metadatas_list, distances_list):
            for meta, dist in zip(metas, dists):
                job_id = int(meta['job_id'])
                score = _distance_to_score(dist)
                if job_id not in best_scores or score > best_scores[job_id]:
                    best_scores[job_id] = score

        if not best_scores:
            return ([], 'ok')

        sorted_ids = sorted(best_scores.keys(), key=lambda jid: best_scores[jid], reverse=True)
        jobs_by_id = {
            j.id: j
            for j in Job.objects.filter(id__in=sorted_ids, is_active=True).select_related('company')
        }

        ranked: List[Tuple[object, float]] = []
        for jid in sorted_ids:
            if jid in jobs_by_id:
                ranked.append((jobs_by_id[jid], best_scores[jid]))
            if len(ranked) >= limit:
                break

        return (ranked, 'ok')
    except Exception:
        logger.exception('Failed to recommend jobs for user_id=%s', getattr(user, 'id', None))
        return ([], 'error')


def rank_applicants_for_job(job) -> List[Tuple[object, float]]:
    """Return [(Application, match_score), ...] sorted descending by resume-to-job similarity."""
    if not is_ai_matching_enabled():
        return []

    try:
        from jobs.models import Application

        applications = list(
            Application.objects.filter(job=job).select_related('applicant', 'job')
        )
        if not applications:
            return []

        jobs_col = get_collection(JOBS_COLLECTION)
        job_res = jobs_col.get(ids=[f'job_{job.id}'], include=['embeddings'])
        job_embeddings = job_res.get('embeddings')
        if job_embeddings is None or len(job_embeddings) == 0:
            upsert_job(job)
            job_res = jobs_col.get(ids=[f'job_{job.id}'], include=['embeddings'])
            job_embeddings = job_res.get('embeddings')

        if job_embeddings is None or len(job_embeddings) == 0:
            return [(app, 0.0) for app in applications]

        job_vector = list(job_embeddings[0])

        scored: List[Tuple[object, float]] = []
        for app in applications:
            chunk_vectors = _get_or_index_resume_vectors('application', app) if app.resume else []
            if chunk_vectors:
                best_sim = max(_cosine_similarity(job_vector, cv) for cv in chunk_vectors)
                score = round(best_sim * 100.0, 1)
            else:
                score = 0.0
            scored.append((app, score))

        scored.sort(key=lambda pair: pair[1], reverse=True)
        return scored
    except Exception:
        logger.exception('Failed to rank applicants for job_id=%s', getattr(job, 'id', None))
        return []


def rebuild_all_vectors() -> Dict[str, int]:
    """Rebuild both `jobs` and `resumes` Chroma collections from PostgreSQL."""
    if not is_ai_matching_enabled():
        return {'jobs': 0, 'application_resumes': 0, 'profile_resumes': 0}

    from jobs.models import Application, Job, Profile

    client = get_chroma_client()
    for name in (JOBS_COLLECTION, RESUMES_COLLECTION):
        try:
            client.delete_collection(name)
        except Exception:
            pass

    jobs_count = 0
    for job in Job.objects.all().iterator():
        if upsert_job(job):
            jobs_count += 1

    app_count = 0
    for app in (
        Application.objects.exclude(resume='').exclude(resume__isnull=True).iterator()
    ):
        if upsert_resume_for_application(app):
            app_count += 1

    profile_count = 0
    for profile in (
        Profile.objects.exclude(resume='').exclude(resume__isnull=True).iterator()
    ):
        if upsert_resume_for_profile(profile):
            profile_count += 1

    return {
        'jobs': jobs_count,
        'application_resumes': app_count,
        'profile_resumes': profile_count,
    }
