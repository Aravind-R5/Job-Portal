from django.urls import path
from . import views

urlpatterns = [
    path('dashboard/', views.DashboardStatsView.as_view(), name='admin_dashboard'),
    path('recruiter/', views.RecruiterStatsView.as_view(), name='recruiter_stats'),
]
