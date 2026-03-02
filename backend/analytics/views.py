from rest_framework.views import APIView
from rest_framework.response import Response
from django.contrib.auth import get_user_model
from django.db.models import Count
from django.db.models.functions import TruncMonth

from accounts.permissions import IsAdmin
from jobs.models import Job, Application, Company

User = get_user_model()


class DashboardStatsView(APIView):
    """Admin: get platform-wide statistics."""
    permission_classes = [IsAdmin]

    def get(self, request):
        total_users = User.objects.count()
        total_candidates = User.objects.filter(role='candidate').count()
        total_recruiters = User.objects.filter(role='recruiter').count()
        total_jobs = Job.objects.count()
        active_jobs = Job.objects.filter(is_active=True).count()
        total_applications = Application.objects.count()
        total_companies = Company.objects.count()

        # Applications by status
        status_breakdown = dict(
            Application.objects.values_list('status')
            .annotate(count=Count('id'))
            .values_list('status', 'count')
        )

        # Monthly job postings (last 6 months)
        monthly_jobs = list(
            Job.objects.annotate(month=TruncMonth('created_at'))
            .values('month')
            .annotate(count=Count('id'))
            .order_by('-month')[:6]
        )

        # Monthly applications (last 6 months)
        monthly_applications = list(
            Application.objects.annotate(month=TruncMonth('applied_at'))
            .values('month')
            .annotate(count=Count('id'))
            .order_by('-month')[:6]
        )

        # Top companies by job count
        top_companies = list(
            Company.objects.annotate(job_count=Count('jobs'))
            .order_by('-job_count')
            .values('name', 'job_count')[:5]
        )

        return Response({
            'total_users': total_users,
            'total_candidates': total_candidates,
            'total_recruiters': total_recruiters,
            'total_jobs': total_jobs,
            'active_jobs': active_jobs,
            'total_applications': total_applications,
            'total_companies': total_companies,
            'status_breakdown': status_breakdown,
            'monthly_jobs': monthly_jobs,
            'monthly_applications': monthly_applications,
            'top_companies': top_companies,
        })


class RecruiterStatsView(APIView):
    """Recruiter: get own dashboard statistics."""

    def get(self, request):
        user = request.user
        my_jobs = Job.objects.filter(posted_by=user)
        total_jobs = my_jobs.count()
        active_jobs = my_jobs.filter(is_active=True).count()
        total_applications = Application.objects.filter(
            job__posted_by=user
        ).count()

        status_breakdown = dict(
            Application.objects.filter(job__posted_by=user)
            .values_list('status')
            .annotate(count=Count('id'))
            .values_list('status', 'count')
        )

        recent_applications = list(
            Application.objects.filter(job__posted_by=user)
            .select_related('applicant', 'job')
            .order_by('-applied_at')[:5]
            .values(
                'id', 'applicant__username', 'applicant__first_name',
                'applicant__last_name', 'job__id', 'job__title', 'status', 'applied_at',
            )
        )

        return Response({
            'total_jobs': total_jobs,
            'active_jobs': active_jobs,
            'total_applications': total_applications,
            'status_breakdown': status_breakdown,
            'recent_applications': recent_applications,
        })
