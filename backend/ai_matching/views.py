from django.shortcuts import get_object_or_404
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsCandidate, IsRecruiter
from jobs.models import Job
from jobs.serializers import ApplicationRecruiterSerializer, JobListSerializer

from .vector_store import (
    is_ai_matching_enabled,
    rank_applicants_for_job,
    recommend_jobs_for_user,
)


class RecommendedJobsView(APIView):
    """Candidate: return top 5 semantically recommended active jobs based on latest resume."""

    permission_classes = [IsCandidate]

    def get(self, request):
        if not is_ai_matching_enabled():
            return Response([])

        ranked_jobs, _ = recommend_jobs_for_user(request.user, limit=5)
        results = []
        for job, match_score in ranked_jobs:
            data = JobListSerializer(job, context={'request': request}).data
            data['match_score'] = match_score
            results.append(data)

        return Response(results)


class RankedApplicantsView(APIView):
    """Recruiter: return applicants for own job sorted by resume-to-job match_score."""

    permission_classes = [IsRecruiter]

    def get(self, request, job_id):
        job = get_object_or_404(Job, pk=job_id, posted_by=request.user)
        if not is_ai_matching_enabled():
            return Response([])

        ranked_apps = rank_applicants_for_job(job)
        results = []
        for application, match_score in ranked_apps:
            data = ApplicationRecruiterSerializer(
                application, context={'request': request}
            ).data
            data['match_score'] = match_score
            results.append(data)

        return Response(results)
