"""
Management command to seed the database with sample data.
Usage: python manage.py seed_data
"""
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from jobs.models import Company, Job, Application, Profile

User = get_user_model()


class Command(BaseCommand):
    help = 'Seed the database with sample data'

    def handle(self, *args, **options):
        self.stdout.write('Seeding database...')

        # ── Create Users ─────────────────────────────────────
        admin_user, _ = User.objects.get_or_create(
            username='admin',
            defaults={
                'email': 'admin@jobportal.com',
                'first_name': 'Admin',
                'last_name': 'User',
                'role': 'admin',
                'is_staff': True,
                'is_superuser': True,
            },
        )
        admin_user.set_password('admin123')
        admin_user.save()

        recruiter1, _ = User.objects.get_or_create(
            username='recruiter1',
            defaults={
                'email': 'recruiter1@techcorp.com',
                'first_name': 'Priya',
                'last_name': 'Sharma',
                'role': 'recruiter',
                'bio': 'Senior HR Manager at TechCorp Solutions',
            },
        )
        recruiter1.set_password('recruiter123')
        recruiter1.save()

        recruiter2, _ = User.objects.get_or_create(
            username='recruiter2',
            defaults={
                'email': 'recruiter2@designhub.com',
                'first_name': 'Arjun',
                'last_name': 'Patel',
                'role': 'recruiter',
                'bio': 'Talent Acquisition Lead at DesignHub Creative',
            },
        )
        recruiter2.set_password('recruiter123')
        recruiter2.save()

        candidate1, _ = User.objects.get_or_create(
            username='candidate1',
            defaults={
                'email': 'rahul@example.com',
                'first_name': 'Rahul',
                'last_name': 'Kumar',
                'role': 'candidate',
            },
        )
        candidate1.set_password('candidate123')
        candidate1.save()

        candidate2, _ = User.objects.get_or_create(
            username='candidate2',
            defaults={
                'email': 'ananya@example.com',
                'first_name': 'Ananya',
                'last_name': 'Reddy',
                'role': 'candidate',
            },
        )
        candidate2.set_password('candidate123')
        candidate2.save()

        # ── Create Companies ─────────────────────────────────
        techcorp, _ = Company.objects.get_or_create(
            name='TechCorp Solutions',
            owner=recruiter1,
            defaults={
                'description': 'Leading technology company specializing in AI and cloud solutions. We build cutting-edge products that transform businesses across India.',
                'website': 'https://techcorp.example.com',
                'location': 'Bengaluru, Karnataka',
                'industry': 'Technology',
                'size': '201-500',
                'founded': 2015,
            },
        )

        designhub, _ = Company.objects.get_or_create(
            name='DesignHub Creative',
            owner=recruiter2,
            defaults={
                'description': 'Award-winning design agency creating beautiful digital experiences for global brands.',
                'website': 'https://designhub.example.com',
                'location': 'Mumbai, Maharashtra',
                'industry': 'Design',
                'size': '51-200',
                'founded': 2018,
            },
        )

        dataflow, _ = Company.objects.get_or_create(
            name='DataFlow Analytics',
            owner=recruiter1,
            defaults={
                'description': 'Data-driven analytics firm helping enterprises make better decisions through machine learning and big data.',
                'website': 'https://dataflow.example.com',
                'location': 'Hyderabad, Telangana',
                'industry': 'Data Science',
                'size': '51-200',
                'founded': 2019,
            },
        )

        # ── Create Jobs ──────────────────────────────────────
        jobs_data = [
            {
                'title': 'Senior Full Stack Developer',
                'company': techcorp,
                'posted_by': recruiter1,
                'description': 'We are looking for an experienced Full Stack Developer to join our engineering team. You will work on building scalable web applications using modern technologies.',
                'requirements': 'Minimum 5 years experience with React and Node.js. Strong understanding of RESTful APIs and database design. Experience with cloud services (AWS/GCP).',
                'responsibilities': 'Design and implement new features. Code review and mentoring. System architecture decisions. Collaborate with product and design teams.',
                'location': 'Bengaluru, Karnataka',
                'job_type': 'full_time',
                'experience_level': 'senior',
                'salary_min': 1800000,
                'salary_max': 3000000,
                'skills': 'React, Node.js, Python, PostgreSQL, AWS',
            },
            {
                'title': 'UI/UX Designer',
                'company': designhub,
                'posted_by': recruiter2,
                'description': 'Join our creative team to design beautiful, user-centric interfaces for web and mobile applications.',
                'requirements': 'Portfolio demonstrating strong UI/UX skills. Proficiency in Figma and Adobe Creative Suite. Understanding of design systems.',
                'responsibilities': 'Create wireframes, prototypes, and high-fidelity designs. Conduct user research. Build and maintain design system. Collaborate with developers.',
                'location': 'Mumbai, Maharashtra',
                'job_type': 'full_time',
                'experience_level': 'mid',
                'salary_min': 800000,
                'salary_max': 1500000,
                'skills': 'Figma, Adobe XD, User Research, Prototyping',
            },
            {
                'title': 'Data Scientist',
                'company': dataflow,
                'posted_by': recruiter1,
                'description': 'Exciting opportunity to work with large datasets and build predictive models that drive business decisions.',
                'requirements': 'M.Tech/MS/PhD in Computer Science, Statistics, or related field. Strong Python skills. Experience with ML frameworks (TensorFlow, PyTorch).',
                'responsibilities': 'Build and deploy ML models. Analyze large datasets. Present findings to stakeholders. Collaborate on data pipeline architecture.',
                'location': 'Hyderabad, Telangana',
                'job_type': 'full_time',
                'experience_level': 'mid',
                'salary_min': 1200000,
                'salary_max': 2200000,
                'skills': 'Python, Machine Learning, TensorFlow, SQL, Statistics',
            },
            {
                'title': 'Frontend Developer (React)',
                'company': techcorp,
                'posted_by': recruiter1,
                'description': 'Build modern, responsive web applications using React and TypeScript.',
                'requirements': '3+ years React experience. TypeScript proficiency. Understanding of state management and testing.',
                'responsibilities': 'Implement UI components. Write unit and integration tests. Optimize web performance. Participate in agile sprints.',
                'location': 'Remote',
                'job_type': 'remote',
                'experience_level': 'mid',
                'salary_min': 1000000,
                'salary_max': 1800000,
                'skills': 'React, TypeScript, CSS, Jest, Redux',
            },
            {
                'title': 'DevOps Engineer',
                'company': techcorp,
                'posted_by': recruiter1,
                'description': 'Manage and scale our cloud infrastructure. Implement CI/CD pipelines and monitoring solutions.',
                'requirements': 'Experience with AWS, Docker, Kubernetes. Strong Linux administration skills. CI/CD experience.',
                'responsibilities': 'Manage cloud infrastructure. Build CI/CD pipelines. Implement monitoring. Ensure system reliability and security.',
                'location': 'Pune, Maharashtra',
                'job_type': 'full_time',
                'experience_level': 'senior',
                'salary_min': 1600000,
                'salary_max': 2800000,
                'skills': 'AWS, Docker, Kubernetes, Terraform, CI/CD',
            },
            {
                'title': 'Marketing Intern',
                'company': designhub,
                'posted_by': recruiter2,
                'description': 'Great opportunity to learn digital marketing in a fast-paced creative agency.',
                'requirements': 'Currently pursuing a degree in Marketing or related field. Strong communication skills.',
                'responsibilities': 'Assist with social media content. Help with marketing campaigns. Market research. Content creation.',
                'location': 'Mumbai, Maharashtra',
                'job_type': 'internship',
                'experience_level': 'entry',
                'salary_min': 180000,
                'salary_max': 300000,
                'skills': 'Social Media, Content Writing, Marketing',
            },
            {
                'title': 'Backend Developer (Python/Django)',
                'company': dataflow,
                'posted_by': recruiter1,
                'description': 'Build robust APIs and backend systems using Python and Django. Work with data processing pipelines.',
                'requirements': '3+ years Python development. Django/Flask experience. PostgreSQL expertise.',
                'responsibilities': 'Design and build APIs. Optimize database queries. Write tests. Document technical specifications.',
                'location': 'Chennai, Tamil Nadu',
                'job_type': 'full_time',
                'experience_level': 'mid',
                'salary_min': 900000,
                'salary_max': 1600000,
                'skills': 'Python, Django, PostgreSQL, REST APIs, Docker',
            },
            {
                'title': 'Part-Time Graphic Designer',
                'company': designhub,
                'posted_by': recruiter2,
                'description': 'Create stunning visual assets for our clients\' brands and marketing campaigns.',
                'requirements': 'Strong portfolio. Adobe Creative Suite proficiency. Typography and color theory knowledge.',
                'responsibilities': 'Design marketing materials. Create brand assets. Illustration. Photo editing.',
                'location': 'Delhi NCR',
                'job_type': 'part_time',
                'experience_level': 'entry',
                'salary_min': 300000,
                'salary_max': 500000,
                'skills': 'Photoshop, Illustrator, InDesign, Typography',
            },
        ]

        for job_data in jobs_data:
            Job.objects.get_or_create(
                title=job_data['title'],
                company=job_data['company'],
                defaults=job_data,
            )

        # ── Create Profiles ──────────────────────────────────
        Profile.objects.get_or_create(
            user=candidate1,
            defaults={
                'headline': 'Full Stack Developer | React & Python',
                'summary': 'Passionate developer with 3 years of experience building web applications.',
                'experience_years': 3,
                'skills': 'React, Python, Django, JavaScript, PostgreSQL',
                'education': 'B.Tech Computer Science, IIT Delhi',
                'location': 'Bengaluru, Karnataka',
                'linkedin_url': 'https://linkedin.com/in/rahulkumar',
                'github_url': 'https://github.com/rahulkumar',
            },
        )

        Profile.objects.get_or_create(
            user=candidate2,
            defaults={
                'headline': 'UX Designer & Frontend Developer',
                'summary': 'Creative designer with a passion for building beautiful user interfaces.',
                'experience_years': 2,
                'skills': 'Figma, React, CSS, User Research, Prototyping',
                'education': 'B.Des Interaction Design, NID Ahmedabad',
                'location': 'Pune, Maharashtra',
                'linkedin_url': 'https://linkedin.com/in/ananyareddy',
                'portfolio_url': 'https://ananyareddy.design',
            },
        )

        self.stdout.write(self.style.SUCCESS(
            'Successfully seeded database:\n'
            f'  - {User.objects.count()} users\n'
            f'  - {Company.objects.count()} companies\n'
            f'  - {Job.objects.count()} jobs\n'
            f'  - {Profile.objects.count()} profiles'
        ))
