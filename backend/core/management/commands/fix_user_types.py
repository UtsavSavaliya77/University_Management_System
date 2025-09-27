from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from core.models import CustomUser, Staffs, Students, HODs

class Command(BaseCommand):
    help = 'Fix incorrect user_type values based on related models (Admin=1, HOD=2, Staff=3, Student=4).'

    def handle(self, *args, **options):
        User = get_user_model()

        # Staffs -> user_type '3'
        staff_qs = User.objects.filter(staffs__isnull=False)
        updated_staff = staff_qs.update(user_type='3')
        self.stdout.write(self.style.SUCCESS(f'Updated {updated_staff} staff user(s) to user_type=3'))

        # Students -> user_type '4'
        student_qs = User.objects.filter(students__isnull=False)
        updated_students = student_qs.update(user_type='4')
        self.stdout.write(self.style.SUCCESS(f'Updated {updated_students} student user(s) to user_type=4'))

        # HODs -> user_type '2'
        hod_qs = User.objects.filter(hods__isnull=False)
        updated_hods = hod_qs.update(user_type='2')
        self.stdout.write(self.style.SUCCESS(f'Updated {updated_hods} HOD user(s) to user_type=2'))

        # Superusers/Admins -> user_type '1'
        admin_qs = User.objects.filter(is_superuser=True)
        updated_admins = admin_qs.update(user_type='1')
        self.stdout.write(self.style.SUCCESS(f'Updated {updated_admins} admin user(s) to user_type=1'))

        self.stdout.write(self.style.SUCCESS('User type fixing completed.'))
