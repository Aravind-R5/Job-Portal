from rest_framework import permissions


class IsAdmin(permissions.BasePermission):
    """Allow access only to admin users."""
    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.role == 'admin'
        )


class IsRecruiter(permissions.BasePermission):
    """Allow access only to recruiter users."""
    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.role == 'recruiter'
        )


class IsCandidate(permissions.BasePermission):
    """Allow access only to candidate users."""
    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.role == 'candidate'
        )


class IsRecruiterOrAdmin(permissions.BasePermission):
    """Allow access to recruiter or admin users."""
    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.role in ('recruiter', 'admin')
        )
