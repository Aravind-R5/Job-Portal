import django_filters
from .models import Job


class JobFilter(django_filters.FilterSet):
    """Filter for job listings."""
    salary_min = django_filters.NumberFilter(
        field_name='salary_min', lookup_expr='gte'
    )
    salary_max = django_filters.NumberFilter(
        field_name='salary_max', lookup_expr='lte'
    )
    skills = django_filters.CharFilter(
        field_name='skills', lookup_expr='icontains'
    )
    location = django_filters.CharFilter(
        field_name='location', lookup_expr='icontains'
    )

    class Meta:
        model = Job
        fields = [
            'job_type', 'experience_level', 'location',
            'salary_min', 'salary_max', 'skills', 'is_active',
        ]
