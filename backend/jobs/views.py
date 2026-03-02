from rest_framework import generics, status, permissions, parsers
from rest_framework.response import Response
from rest_framework.views import APIView
from django.shortcuts import get_object_or_404

from .models import Company, Job, Application, Profile
from .serializers import (
    CompanySerializer,
    JobListSerializer,
    JobDetailSerializer,
    JobCreateSerializer,
    ApplicationSerializer,
    ApplicationCreateSerializer,
    ApplicationRecruiterSerializer,
    ProfileSerializer,
)
from .filters import JobFilter
from accounts.permissions import IsRecruiter, IsCandidate, IsRecruiterOrAdmin


# ──────────────────────────────────────────────────────────────────
#  COMPANY VIEWS
# ──────────────────────────────────────────────────────────────────


class CompanyListCreateView(generics.ListCreateAPIView):
    """List companies or create a new one (recruiter only)."""
    serializer_class = CompanySerializer

    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsRecruiter()]
        return [permissions.AllowAny()]

    def get_queryset(self):
        if self.request.user.is_authenticated and self.request.user.role == 'recruiter':
            return Company.objects.filter(owner=self.request.user)
        return Company.objects.all()

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)


class CompanyDetailView(generics.RetrieveUpdateDestroyAPIView):
    """View, update, or delete a company."""
    queryset = Company.objects.all()
    serializer_class = CompanySerializer

    def get_permissions(self):
        if self.request.method in ('PUT', 'PATCH', 'DELETE'):
            return [IsRecruiter()]
        return [permissions.AllowAny()]

    def perform_update(self, serializer):
        if serializer.instance.owner != self.request.user:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied("You can only edit your own company.")
        serializer.save()

    def perform_destroy(self, instance):
        if instance.owner != self.request.user:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied("You can only delete your own company.")
        instance.delete()


# ──────────────────────────────────────────────────────────────────
#  JOB VIEWS
# ──────────────────────────────────────────────────────────────────


class JobListView(generics.ListAPIView):
    """Browse all active job listings (public)."""
    serializer_class = JobListSerializer
    permission_classes = [permissions.AllowAny]
    filterset_class = JobFilter
    search_fields = ['title', 'description', 'skills', 'location']
    ordering_fields = ['created_at', 'salary_min', 'salary_max']

    def get_queryset(self):
        return Job.objects.filter(is_active=True).select_related('company')


class JobDetailView(generics.RetrieveAPIView):
    """View job details (public)."""
    queryset = Job.objects.select_related('company')
    serializer_class = JobDetailSerializer
    permission_classes = [permissions.AllowAny]


class RecruiterJobListCreateView(generics.ListCreateAPIView):
    """Recruiter: list own jobs or create a new job."""
    permission_classes = [IsRecruiter]

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return JobCreateSerializer
        return JobListSerializer

    def get_queryset(self):
        return Job.objects.filter(
            posted_by=self.request.user
        ).select_related('company')

    def perform_create(self, serializer):
        serializer.save(posted_by=self.request.user)


class RecruiterJobDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Recruiter: view, update, or delete own job."""
    permission_classes = [IsRecruiter]

    def get_serializer_class(self):
        if self.request.method in ('PUT', 'PATCH'):
            return JobCreateSerializer
        return JobDetailSerializer

    def get_queryset(self):
        return Job.objects.filter(posted_by=self.request.user)


# ──────────────────────────────────────────────────────────────────
#  APPLICATION VIEWS
# ──────────────────────────────────────────────────────────────────


class ApplyJobView(generics.CreateAPIView):
    """Candidate: apply to a job."""
    serializer_class = ApplicationCreateSerializer
    permission_classes = [IsCandidate]
    parser_classes = [parsers.MultiPartParser, parsers.FormParser]

    def perform_create(self, serializer):
        serializer.save(applicant=self.request.user)


class CandidateApplicationListView(generics.ListAPIView):
    """Candidate: view own applications."""
    serializer_class = ApplicationSerializer
    permission_classes = [IsCandidate]

    def get_queryset(self):
        return Application.objects.filter(
            applicant=self.request.user
        ).select_related('job', 'job__company')


class RecruiterApplicationListView(generics.ListAPIView):
    """Recruiter: view applications for a specific job."""
    serializer_class = ApplicationRecruiterSerializer
    permission_classes = [IsRecruiter]

    def get_queryset(self):
        job_id = self.kwargs['job_id']
        return Application.objects.filter(
            job_id=job_id,
            job__posted_by=self.request.user,
        ).select_related('applicant', 'job')


class UpdateApplicationStatusView(APIView):
    """Recruiter: accept or reject an application."""
    permission_classes = [IsRecruiter]

    def patch(self, request, pk):
        application = get_object_or_404(
            Application,
            pk=pk,
            job__posted_by=request.user,
        )
        new_status = request.data.get('status')
        valid_statuses = [s[0] for s in Application.Status.choices]

        if new_status not in valid_statuses:
            return Response(
                {'error': f'Invalid status. Choose from: {valid_statuses}'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        application.status = new_status
        application.save()
        serializer = ApplicationRecruiterSerializer(application)
        return Response(serializer.data)


# ──────────────────────────────────────────────────────────────────
#  PROFILE VIEWS
# ──────────────────────────────────────────────────────────────────


class ProfileView(generics.RetrieveUpdateAPIView):
    """Candidate: view or update own profile."""
    serializer_class = ProfileSerializer
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [parsers.JSONParser, parsers.MultiPartParser, parsers.FormParser]

    def get_object(self):
        profile, _ = Profile.objects.get_or_create(user=self.request.user)
        return profile
