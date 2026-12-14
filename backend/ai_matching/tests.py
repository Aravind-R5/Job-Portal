import io
import math
import shutil
import tempfile
from unittest.mock import MagicMock, patch

from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from rest_framework import status
from rest_framework.test import APITestCase

from ai_matching import vector_store
from ai_matching.embedder import Embedder
from ai_matching.pdf_utils import chunk_text, extract_pdf_text
from jobs.models import Application, Company, Job

User = get_user_model()


def make_test_pdf(text: str, filename: str = 'resume.pdf') -> SimpleUploadedFile:
    """Build a minimal valid PDF containing extractable ASCII text."""
    safe_text = text.replace('\\', '\\\\').replace('(', '\\(').replace(')', '\\)')
    stream_body = f'BT /F1 12 Tf 72 720 Td ({safe_text}) Tj ET'.encode('latin-1')

    objects = [
        b'1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
        b'2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
        (
            b'3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] '
            b'/Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n'
        ),
        (
            f'4 0 obj\n<< /Length {len(stream_body)} >>\nstream\n'.encode('latin-1')
            + stream_body
            + b'\nendstream\nendobj\n'
        ),
        b'5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    ]

    buf = io.BytesIO()
    buf.write(b'%PDF-1.4\n')
    offsets = []
    for obj in objects:
        offsets.append(buf.tell())
        buf.write(obj)

    xref_pos = buf.tell()
    buf.write(f'xref\n0 {len(objects) + 1}\n'.encode('latin-1'))
    buf.write(b'0000000000 65535 f \n')
    for off in offsets:
        buf.write(f'{off:010d} 00000 n \n'.encode('latin-1'))

    buf.write(
        f'trailer\n<< /Size {len(objects) + 1} /Root 1 0 R >>\nstartxref\n{xref_pos}\n%%EOF\n'.encode(
            'latin-1'
        )
    )
    return SimpleUploadedFile(filename, buf.getvalue(), content_type='application/pdf')


class DeterministicEmbedder:
    """Fast deterministic keyword-axis embedder for offline unit & API tests."""

    AXES = (
        ('python', 'django', 'postgresql', 'backend', 'api'),
        ('react', 'typescript', 'css', 'frontend', 'javascript'),
        ('photoshop', 'illustrator', 'figma', 'design', 'typography'),
        ('aws', 'docker', 'kubernetes', 'terraform', 'devops'),
    )

    def embed_documents(self, texts):
        return [self.embed_query(t) for t in texts]

    def embed_query(self, text):
        lower = (text or '').lower()
        vec = []
        for group in self.AXES:
            score = sum(1.0 for kw in group if kw in lower)
            vec.append(score)
        norm = math.sqrt(sum(v * v for v in vec))
        if norm == 0.0:
            return [0.25, 0.25, 0.25, 0.25]
        return [v / norm for v in vec]


class EmbedderWrapperTests(APITestCase):
    def test_unsupported_backend_raises(self):
        embedder = Embedder(backend='unknown-backend')
        with self.assertRaises(ValueError):
            embedder.embed_query('hello world')

    def test_empty_texts_return_empty_list(self):
        embedder = Embedder(backend='fastembed')
        self.assertEqual(embedder.embed_documents(['   ', '']), [])

    def test_fastembed_backend_calls_text_embedding(self):
        fake_model = MagicMock()
        fake_model.embed.return_value = [[0.1, 0.2, 0.3]]
        with patch('fastembed.TextEmbedding', return_value=fake_model) as mock_cls:
            embedder = Embedder(backend='fastembed', model_name='BAAI/bge-small-en-v1.5')
            result = embedder.embed_query('Python Django backend')
        mock_cls.assert_called_once_with(model_name='BAAI/bge-small-en-v1.5')
        self.assertEqual(result, [0.1, 0.2, 0.3])

    def test_sentence_transformers_optional_backend(self):
        fake_model = MagicMock()
        fake_model.encode.return_value = [[0.4, 0.5, 0.6]]
        fake_module = MagicMock(SentenceTransformer=MagicMock(return_value=fake_model))
        with patch.dict('sys.modules', {'sentence_transformers': fake_module}):
            embedder = Embedder(backend='sentence-transformers', model_name='all-MiniLM-L6-v2')
            result = embedder.embed_query('React developer')
        fake_module.SentenceTransformer.assert_called_once_with('all-MiniLM-L6-v2')
        self.assertEqual(result, [0.4, 0.5, 0.6])


class PdfUtilsTests(APITestCase):
    def test_extract_and_chunk_pdf(self):
        pdf = make_test_pdf('Python Django PostgreSQL API developer')
        text = extract_pdf_text(pdf)
        self.assertIn('Python', text)
        self.assertIn('Django', text)
        chunks = chunk_text(text * 30, chunk_size=120, overlap=20)
        self.assertGreater(len(chunks), 1)


class AiMatchingIntegrationTests(APITestCase):
    def setUp(self):
        self.chroma_dir = tempfile.mkdtemp(prefix='chroma_test_')
        self.media_dir = tempfile.mkdtemp(prefix='media_test_')
        self.override = override_settings(
            CHROMA_PATH=self.chroma_dir,
            MEDIA_ROOT=self.media_dir,
            AI_MATCHING_ENABLED=True,
        )
        self.override.enable()
        vector_store.reset_client()

        self.embedder_patch = patch(
            'ai_matching.vector_store.get_embedder',
            return_value=DeterministicEmbedder(),
        )
        self.embedder_patch.start()

        self.recruiter = User.objects.create_user(
            username='recruiter_ai',
            email='rec@example.com',
            password='password123',
            role='recruiter',
        )
        self.other_recruiter = User.objects.create_user(
            username='recruiter_other',
            email='other@example.com',
            password='password123',
            role='recruiter',
        )
        self.candidate = User.objects.create_user(
            username='candidate_ai',
            email='cand@example.com',
            password='password123',
            role='candidate',
            first_name='Asha',
            last_name='Rao',
        )
        self.candidate_two = User.objects.create_user(
            username='candidate_design',
            email='design@example.com',
            password='password123',
            role='candidate',
            first_name='Vikram',
            last_name='Sen',
        )

        self.company = Company.objects.create(
            name='TechCorp',
            owner=self.recruiter,
            location='Bengaluru',
        )

        self.backend_job = Job.objects.create(
            title='Senior Python Django Engineer',
            description='Build REST APIs with Python, Django, and PostgreSQL.',
            skills='Python, Django, PostgreSQL, API',
            company=self.company,
            posted_by=self.recruiter,
            location='Bengaluru',
            is_active=True,
        )
        self.design_job = Job.objects.create(
            title='Graphic Designer',
            description='Design brand assets in Photoshop, Illustrator, and Figma.',
            skills='Photoshop, Illustrator, Figma, Design',
            company=self.company,
            posted_by=self.recruiter,
            location='Mumbai',
            is_active=True,
        )
        self.inactive_job = Job.objects.create(
            title='Closed Python Architect',
            description='Python Django PostgreSQL backend architecture.',
            skills='Python, Django, PostgreSQL',
            company=self.company,
            posted_by=self.recruiter,
            location='Remote',
            is_active=False,
        )

    def tearDown(self):
        self.embedder_patch.stop()
        vector_store.reset_client()
        self.override.disable()
        shutil.rmtree(self.chroma_dir, ignore_errors=True)
        shutil.rmtree(self.media_dir, ignore_errors=True)

    def test_job_signals_sync_create_update_and_delete(self):
        col = vector_store.get_collection(vector_store.JOBS_COLLECTION)
        self.assertEqual(col.count(), 3)

        # Update job to active
        self.inactive_job.is_active = True
        self.inactive_job.save()
        updated = col.get(ids=[f'job_{self.inactive_job.id}'], include=['metadatas'])
        self.assertTrue(updated['metadatas'][0]['is_active'])

        # Delete job removes vector
        deleted_id = self.design_job.id
        self.design_job.delete()
        remaining = col.get(ids=[f'job_{deleted_id}'])
        self.assertEqual(len(remaining['ids']), 0)

    def test_recommended_jobs_permissions_and_empty_resume(self):
        # Unauthenticated
        res = self.client.get('/api/ai/recommended-jobs/')
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

        # Recruiter forbidden
        self.client.force_authenticate(user=self.recruiter)
        res = self.client.get('/api/ai/recommended-jobs/')
        self.assertEqual(res.status_code, status.HTTP_403_FORBIDDEN)

        # Candidate with no resume -> empty list
        self.client.force_authenticate(user=self.candidate)
        res = self.client.get('/api/ai/recommended-jobs/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data, [])

    def test_recommended_jobs_ranking_and_active_filter(self):
        Application.objects.create(
            job=self.design_job,
            applicant=self.candidate,
            resume=make_test_pdf('Experienced Python Django PostgreSQL API engineer'),
        )

        self.client.force_authenticate(user=self.candidate)
        res = self.client.get('/api/ai/recommended-jobs/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)

        returned_ids = [item['id'] for item in res.data]
        self.assertNotIn(self.inactive_job.id, returned_ids)
        self.assertEqual(returned_ids[0], self.backend_job.id)
        self.assertGreaterEqual(res.data[0]['match_score'], res.data[1]['match_score'])
        self.assertLessEqual(res.data[0]['match_score'], 100.0)
        self.assertGreaterEqual(res.data[0]['match_score'], 0.0)

    def test_ranked_applicants_permissions_and_ordering(self):
        Application.objects.create(
            job=self.backend_job,
            applicant=self.candidate_two,
            resume=make_test_pdf('Graphic designer skilled in Photoshop Illustrator Figma'),
        )
        app_python = Application.objects.create(
            job=self.backend_job,
            applicant=self.candidate,
            resume=make_test_pdf('Senior Python Django PostgreSQL REST API engineer'),
        )

        url = f'/api/ai/jobs/{self.backend_job.id}/ranked-applicants/'

        # Candidate forbidden
        self.client.force_authenticate(user=self.candidate)
        self.assertEqual(self.client.get(url).status_code, status.HTTP_403_FORBIDDEN)

        # Different recruiter gets 404
        self.client.force_authenticate(user=self.other_recruiter)
        self.assertEqual(self.client.get(url).status_code, status.HTTP_404_NOT_FOUND)

        # Owner recruiter gets ranked applicants
        self.client.force_authenticate(user=self.recruiter)
        res = self.client.get(url)
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(res.data), 2)
        self.assertEqual(res.data[0]['id'], app_python.id)
        self.assertGreater(res.data[0]['match_score'], res.data[1]['match_score'])

    @override_settings(AI_MATCHING_ENABLED=False)
    def test_disabled_flag_returns_empty_and_skips_signals(self):
        col = vector_store.get_collection(vector_store.JOBS_COLLECTION)
        before_count = col.count()
        Job.objects.create(
            title='Disabled Sync Job',
            description='Should not be indexed while disabled.',
            skills='Python',
            company=self.company,
            posted_by=self.recruiter,
            location='Delhi',
        )
        self.assertEqual(col.count(), before_count)

        self.client.force_authenticate(user=self.candidate)
        res = self.client.get('/api/ai/recommended-jobs/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data, [])

        self.client.force_authenticate(user=self.recruiter)
        res = self.client.get(f'/api/ai/jobs/{self.backend_job.id}/ranked-applicants/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data, [])

    def test_fail_safe_when_chromadb_raises(self):
        with patch(
            'ai_matching.vector_store.get_collection',
            side_effect=RuntimeError('ChromaDB unavailable'),
        ):
            # Signal sync on Job and Application must not fail PostgreSQL writes
            job = Job.objects.create(
                title='Resilient DevOps Role',
                description='AWS Docker Kubernetes',
                skills='AWS, Docker',
                company=self.company,
                posted_by=self.recruiter,
                location='Pune',
            )
            self.assertIsNotNone(job.id)

            app = Application.objects.create(
                job=job,
                applicant=self.candidate,
                resume=make_test_pdf('DevOps engineer AWS Docker'),
            )
            self.assertIsNotNone(app.id)

            # Endpoints fail safely with 200 [] instead of 500
            self.client.force_authenticate(user=self.candidate)
            rec_res = self.client.get('/api/ai/recommended-jobs/')
            self.assertEqual(rec_res.status_code, status.HTTP_200_OK)
            self.assertEqual(rec_res.data, [])

            self.client.force_authenticate(user=self.recruiter)
            rank_res = self.client.get(f'/api/ai/jobs/{job.id}/ranked-applicants/')
            self.assertEqual(rank_res.status_code, status.HTTP_200_OK)
            self.assertEqual(rank_res.data, [])
