from django.contrib import admin
from .models import Company, Job, Application, Profile


@admin.register(Company)
class CompanyAdmin(admin.ModelAdmin):
    list_display = ('name', 'industry', 'location', 'owner', 'created_at')
    list_filter = ('industry',)
    search_fields = ('name', 'location')


@admin.register(Job)
class JobAdmin(admin.ModelAdmin):
    list_display = (
        'title', 'company', 'location', 'job_type',
        'experience_level', 'is_active', 'created_at',
    )
    list_filter = ('job_type', 'experience_level', 'is_active')
    search_fields = ('title', 'description', 'skills')


@admin.register(Application)
class ApplicationAdmin(admin.ModelAdmin):
    list_display = ('applicant', 'job', 'status', 'applied_at')
    list_filter = ('status',)
    search_fields = ('applicant__username', 'job__title')


@admin.register(Profile)
class ProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'headline', 'experience_years', 'location')
    search_fields = ('user__username', 'headline')
