import logging

from django.db.models.signals import post_delete, post_save
from django.dispatch import receiver

from jobs.models import Application, Job, Profile

from .vector_store import (
    delete_job,
    delete_resume_for_application,
    delete_resume_for_profile,
    is_ai_matching_enabled,
    upsert_job,
    upsert_resume_for_application,
    upsert_resume_for_profile,
)

logger = logging.getLogger(__name__)


@receiver(post_save, sender=Job)
def sync_job_on_save(sender, instance, **kwargs):
    if not is_ai_matching_enabled():
        return
    try:
        upsert_job(instance)
    except Exception:
        logger.exception('Signal sync_job_on_save failed for job_id=%s', instance.id)


@receiver(post_delete, sender=Job)
def delete_job_on_delete(sender, instance, **kwargs):
    if not is_ai_matching_enabled():
        return
    try:
        delete_job(instance.id)
    except Exception:
        logger.exception('Signal delete_job_on_delete failed for job_id=%s', instance.id)


@receiver(post_save, sender=Application)
def sync_application_resume_on_save(sender, instance, **kwargs):
    if not is_ai_matching_enabled():
        return
    try:
        if instance.resume:
            upsert_resume_for_application(instance)
        else:
            delete_resume_for_application(instance.id)
    except Exception:
        logger.exception(
            'Signal sync_application_resume_on_save failed for app_id=%s', instance.id
        )


@receiver(post_delete, sender=Application)
def delete_application_resume_on_delete(sender, instance, **kwargs):
    if not is_ai_matching_enabled():
        return
    try:
        delete_resume_for_application(instance.id)
    except Exception:
        logger.exception(
            'Signal delete_application_resume_on_delete failed for app_id=%s', instance.id
        )


@receiver(post_save, sender=Profile)
def sync_profile_resume_on_save(sender, instance, **kwargs):
    if not is_ai_matching_enabled():
        return
    try:
        if instance.resume:
            upsert_resume_for_profile(instance)
        else:
            delete_resume_for_profile(instance.id)
    except Exception:
        logger.exception(
            'Signal sync_profile_resume_on_save failed for profile_id=%s', instance.id
        )


@receiver(post_delete, sender=Profile)
def delete_profile_resume_on_delete(sender, instance, **kwargs):
    if not is_ai_matching_enabled():
        return
    try:
        delete_resume_for_profile(instance.id)
    except Exception:
        logger.exception(
            'Signal delete_profile_resume_on_delete failed for profile_id=%s', instance.id
        )
