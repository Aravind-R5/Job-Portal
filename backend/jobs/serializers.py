from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Company, Job, Application, Profile

User = get_user_model()


class CompanySerializer(serializers.ModelSerializer):
    owner_name = serializers.CharField(source='owner.get_full_name', read_only=True)
    job_count = serializers.SerializerMethodField()

    class Meta:
        model = Company
        fields = (
            'id', 'name', 'description', 'website', 'logo',
            'location', 'industry', 'size', 'founded',
            'owner', 'owner_name', 'job_count', 'created_at',
        )
        read_only_fields = ('id', 'owner', 'created_at')

    def get_job_count(self, obj):
        return obj.jobs.filter(is_active=True).count()


class CompanyMinimalSerializer(serializers.ModelSerializer):
    """Lightweight company serializer for job listings."""
    class Meta:
        model = Company
        fields = ('id', 'name', 'logo', 'location', 'industry')


class JobListSerializer(serializers.ModelSerializer):
    """Serializer for job listing cards."""
    company = CompanyMinimalSerializer(read_only=True)
    application_count = serializers.IntegerField(read_only=True)
    posted_by_name = serializers.CharField(
        source='posted_by.get_full_name', read_only=True
    )

    class Meta:
        model = Job
        fields = (
            'id', 'title', 'company', 'location', 'job_type',
            'experience_level', 'salary_min', 'salary_max',
            'skills', 'is_active', 'deadline', 'application_count',
            'posted_by_name', 'created_at',
        )


class JobDetailSerializer(serializers.ModelSerializer):
    """Full job detail serializer."""
    company = CompanySerializer(read_only=True)
    application_count = serializers.IntegerField(read_only=True)
    has_applied = serializers.SerializerMethodField()

    class Meta:
        model = Job
        fields = (
            'id', 'title', 'description', 'requirements',
            'responsibilities', 'company', 'location', 'job_type',
            'experience_level', 'salary_min', 'salary_max',
            'skills', 'is_active', 'deadline', 'application_count',
            'has_applied', 'posted_by', 'created_at', 'updated_at',
        )
        read_only_fields = ('id', 'posted_by', 'created_at', 'updated_at')

    def get_has_applied(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.applications.filter(applicant=request.user).exists()
        return False


class JobCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating/updating jobs (recruiter)."""

    class Meta:
        model = Job
        fields = (
            'id', 'title', 'description', 'requirements',
            'responsibilities', 'company', 'location', 'job_type',
            'experience_level', 'salary_min', 'salary_max',
            'skills', 'is_active', 'deadline',
        )

    def validate_company(self, value):
        request = self.context['request']
        if value.owner != request.user:
            raise serializers.ValidationError(
                "You can only post jobs for your own company."
            )
        return value


class ApplicantUserSerializer(serializers.ModelSerializer):
    """Minimal user info for application views."""
    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'first_name', 'last_name')


class ApplicationSerializer(serializers.ModelSerializer):
    """Serializer for applications (candidate view)."""
    job = JobListSerializer(read_only=True)

    class Meta:
        model = Application
        fields = (
            'id', 'job', 'resume', 'cover_letter',
            'status', 'applied_at', 'updated_at',
        )
        read_only_fields = ('id', 'status', 'applied_at', 'updated_at')


class ApplicationCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating an application."""

    class Meta:
        model = Application
        fields = ('id', 'job', 'resume', 'cover_letter')

    def validate(self, attrs):
        request = self.context['request']
        job = attrs['job']

        if not job.is_active:
            raise serializers.ValidationError("This job is no longer active.")

        if Application.objects.filter(job=job, applicant=request.user).exists():
            raise serializers.ValidationError(
                "You have already applied for this job."
            )
        return attrs


class ApplicationRecruiterSerializer(serializers.ModelSerializer):
    """Application view for recruiters (includes applicant info)."""
    applicant = ApplicantUserSerializer(read_only=True)
    job_title = serializers.CharField(source='job.title', read_only=True)

    class Meta:
        model = Application
        fields = (
            'id', 'job', 'job_title', 'applicant', 'resume',
            'cover_letter', 'status', 'applied_at', 'updated_at',
        )
        read_only_fields = (
            'id', 'job', 'applicant', 'resume',
            'cover_letter', 'applied_at',
        )


class ProfileSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)
    email = serializers.CharField(source='user.email', read_only=True)
    full_name = serializers.CharField(
        source='user.get_full_name', read_only=True
    )

    class Meta:
        model = Profile
        fields = (
            'id', 'username', 'email', 'full_name', 'headline',
            'summary', 'experience_years', 'skills', 'education',
            'resume', 'linkedin_url', 'github_url', 'portfolio_url',
            'location', 'created_at', 'updated_at',
        )
        read_only_fields = ('id', 'created_at', 'updated_at')
