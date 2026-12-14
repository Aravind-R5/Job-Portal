from django.core.management.base import BaseCommand

from ai_matching.vector_store import is_ai_matching_enabled, rebuild_all_vectors


class Command(BaseCommand):
    help = 'Rebuild ChromaDB job and resume vector collections from PostgreSQL.'

    def handle(self, *args, **options):
        if not is_ai_matching_enabled():
            self.stdout.write(
                self.style.WARNING('AI_MATCHING_ENABLED is False; skipping rebuild.')
            )
            return

        self.stdout.write('Rebuilding AI matching vectors...')
        counts = rebuild_all_vectors()
        self.stdout.write(
            self.style.SUCCESS(
                f"Done! Indexed {counts['jobs']} jobs, "
                f"{counts['application_resumes']} application resumes, "
                f"{counts['profile_resumes']} profile resumes."
            )
        )
