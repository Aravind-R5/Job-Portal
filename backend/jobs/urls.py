from django.urls import path
from . import views

urlpatterns = [
    # Public job browsing
    path('', views.JobListView.as_view(), name='job_list'),
    path('<int:pk>/', views.JobDetailView.as_view(), name='job_detail'),

    # Company
    path('companies/', views.CompanyListCreateView.as_view(), name='company_list'),
    path('companies/<int:pk>/', views.CompanyDetailView.as_view(), name='company_detail'),

    # Recruiter job management
    path('recruiter/', views.RecruiterJobListCreateView.as_view(), name='recruiter_jobs'),
    path('recruiter/<int:pk>/', views.RecruiterJobDetailView.as_view(), name='recruiter_job_detail'),

    # Applications
    path('apply/', views.ApplyJobView.as_view(), name='apply_job'),
    path('applications/', views.CandidateApplicationListView.as_view(), name='candidate_applications'),
    path('<int:job_id>/applicants/', views.RecruiterApplicationListView.as_view(), name='job_applicants'),
    path('applications/<int:pk>/status/', views.UpdateApplicationStatusView.as_view(), name='update_application_status'),

    # Profile
    path('profile/', views.ProfileView.as_view(), name='profile'),
]
