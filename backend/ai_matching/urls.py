from django.urls import path

from . import views

urlpatterns = [
    path(
        'recommended-jobs/',
        views.RecommendedJobsView.as_view(),
        name='ai_recommended_jobs',
    ),
    path(
        'jobs/<int:job_id>/ranked-applicants/',
        views.RankedApplicantsView.as_view(),
        name='ai_ranked_applicants',
    ),
]
