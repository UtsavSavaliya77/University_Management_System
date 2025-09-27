from django.core.management.base import BaseCommand
from core.models import *
import random
from datetime import date

class Command(BaseCommand):
    help = 'Seed database with only courses, staff, and students (email & password included)'

    def handle(self, *args, **options):
        self.stdout.write('Clearing existing data...')

        # Clear all existing data
        Students.objects.all().delete()
        Staffs.objects.all().delete()
        Courses.objects.all().delete()
        CustomUser.objects.all().delete()

        self.stdout.write('Creating new data...')

        # Create courses
        courses_data = [
            {'name': 'Computer Science Engineering', 'duration': 4},
            {'name': 'Mechanical Engineering', 'duration': 4},
            {'name': 'Electrical Engineering', 'duration': 4},
            {'name': 'Civil Engineering', 'duration': 4}
        ]

        courses = []
        for course_data in courses_data:
            course = Courses.objects.create(**course_data)
            courses.append(course)
            self.stdout.write(f'Created course: {course.name}')

        # Create staff members (4 staff)
        staff_names = [
            'Rajesh Kumar',
            'Priya Sharma',
            'Amit Patel',
            'Neha Singh',
        ]

        staff_members = []
        for i, name in enumerate(staff_names):
            first_name, last_name = name.split(' ', 1)
            email = f"{first_name.lower()}staff@gmail.com"

            user = CustomUser.objects.create_user(
                username=email,
                email=email,
                password=f"{first_name.lower()}123",
                first_name=first_name,
                last_name=last_name,
                user_type='3'   # Staff user type
            )

            staff = Staffs.objects.create(
                admin=user,
                address=f"Faculty Quarters, Block {i+1}, University Campus, Mumbai"
            )
            staff_members.append(staff)
            self.stdout.write(f'Created staff: {name} ({email})')

        # Create students (8 students, 2 per course)
        student_names = [
            'Rahul Sharma',
            'Priya Patel',
            'Amit Kumar',
            'Neha Singh',
            'Vikram Verma',
            'Anjali Gupta',
            'Ramesh Kumar',
            'Sunita Patel'
        ]

        students = []
        for i, name in enumerate(student_names):
            first_name, last_name = name.split(' ', 1)
            email = f"{first_name.lower()}@gmail.com"
            course = courses[i // 2]  # 2 students per course

            user = CustomUser.objects.create_user(
                username=email,
                email=email,
                password=f"{first_name.lower()}123",
                first_name=first_name,
                last_name=last_name,
                user_type='4'   # Student user type
            )

            student = Students.objects.create(
                admin=user,
                course=course,
                address=f"Hostel Room {i+1}, University Campus, Mumbai",
                gender=random.choice(['Male', 'Female']),
                mobile_number=f"9{random.randint(100000000, 999999999)}",
                session_start=date(2024, 8, 1),
                session_end=date(2028, 7, 31)
            )
            students.append(student)
            self.stdout.write(f'Created student: {name} ({email}) for {course.name}')

        self.stdout.write(self.style.SUCCESS('✅ Successfully seeded database with courses, staff, and students!'))
        self.stdout.write(f'Created: {len(courses)} courses, {len(staff_members)} staff, {len(students)} students')
        self.stdout.write('Login credentials:')
        self.stdout.write('Staff: firstnameStaff@gmail.com / firstname123')
        self.stdout.write('Students: firstname@gmail.com / firstname123')
