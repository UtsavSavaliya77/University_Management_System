from django.core.management.base import BaseCommand
from core.models import (
    CustomUser,
    Courses,
    Subjects,
    Staffs,
    Students,
    HODs,
    StaffSubjectAssignment,
    AttendanceReport,
    Attendance,
    LeaveReportStaff,
    FeedBackStudent,
    FeedBackStaff,
    StudentResult,
    PendingAccountRegistration,
    RegistrationApprovalHistory,
)
from datetime import date
import random


class Command(BaseCommand):
    help = 'Clear all data and seed with real Indian data: 4 courses (3 subjects each), 12 students, 8 staff (2 per course), and 2 HODs.'

    def handle(self, *args, **options):
        self.stdout.write('Clearing existing data...')

        # Order matters due to FKs
        RegistrationApprovalHistory.objects.all().delete()
        PendingAccountRegistration.objects.all().delete()
        StudentResult.objects.all().delete()
        FeedBackStaff.objects.all().delete()
        FeedBackStudent.objects.all().delete()
        LeaveReportStaff.objects.all().delete()
        AttendanceReport.objects.all().delete()
        Attendance.objects.all().delete()
        StaffSubjectAssignment.objects.all().delete()
        Students.objects.all().delete()
        Staffs.objects.all().delete()
        HODs.objects.all().delete()
        Subjects.objects.all().delete()
        Courses.objects.all().delete()
        CustomUser.objects.all().delete()

        self.stdout.write('Seeding courses...')
        courses_info = [
            {"name": "Computer Science Engineering", "duration": 4, "subjects": ["Data Structures", "Operating Systems", "Database Management Systems"]},
            {"name": "Mechanical Engineering", "duration": 4, "subjects": ["Thermodynamics", "Strength of Materials", "Fluid Mechanics"]},
            {"name": "Electrical Engineering", "duration": 4, "subjects": ["Circuit Theory", "Power Systems", "Control Systems"]},
            {"name": "Civil Engineering", "duration": 4, "subjects": ["Structural Analysis", "Geotechnical Engineering", "Transportation Engineering"]},
        ]

        courses = []
        course_subjects_map = {}
        for c in courses_info:
            course = Courses.objects.create(name=c["name"], duration=c["duration"], is_active=True)
            courses.append(course)
            subs = []
            for sub in c["subjects"]:
                subs.append(Subjects.objects.create(name=sub, course=course, is_active=True))
            course_subjects_map[course.id] = subs
            self.stdout.write(f"Created course: {course.name} with subjects: {', '.join([s.name for s in subs])}")

        self.stdout.write('Seeding HODs (2)...')
        hod_names = [
            'Vikram Singh',
            'Anita Verma',
        ]
        hods = []
        # Assign HODs to first 2 courses to satisfy OneToOne with Course
        for i, name in enumerate(hod_names):
            first, last = name.split(' ', 1)
            email = f"{first.lower()}@gmail.com"
            password = f"{first.lower()}123"
            user = CustomUser.objects.create_user(
                username=email,
                email=email,
                password=password,
                first_name=first,
                last_name=last,
                user_type='2',  # HOD
            )
            hod = HODs.objects.create(
                admin=user,
                course=courses[i],
                address=f"Department Office, {courses[i].name}, IIT Delhi",
            )
            hods.append(hod)
            self.stdout.write(f"Created HOD: {name} ({email}) -> {courses[i].name}")

        self.stdout.write('Seeding Staff (8, 2 per course)...')
        staff_names = [
            'Rajesh Kumar', 'Priya Sharma',   # CSE
            'Amit Patel', 'Neha Singh',        # Mech
            'Suresh Reddy', 'Pooja Mehta',     # EEE
            'Rohit Gupta', 'Kavya Iyer',       # Civil
        ]

        staff_objs = []
        for idx, name in enumerate(staff_names):
            first, last = name.split(' ', 1)
            email = f"{first.lower()}@gmail.com"
            password = f"{first.lower()}123"
            user = CustomUser.objects.create_user(
                username=email,
                email=email,
                password=password,
                first_name=first,
                last_name=last,
                user_type='3',  # Staff
            )
            course = courses[idx // 2]  # 2 staff per course
            staff = Staffs.objects.create(
                admin=user,
                course=course,
                address=f"Faculty Quarters, Block {idx+1}, IIT Delhi",
            )
            staff_objs.append(staff)
            self.stdout.write(f"Created Staff: {name} ({email}) -> {course.name}")

        # Assign staff to subjects (round-robin 2 staff per course)
        self.stdout.write('Assigning Staff to Subjects...')
        for ci, course in enumerate(courses):
            subs = course_subjects_map[course.id]
            course_staff = [s for s in staff_objs if s.course_id == course.id]
            if not course_staff:
                continue
            # If a HOD exists for course, use it as assigned_by; else None
            assigned_by = None
            try:
                assigned_by = course.hod
            except HODs.DoesNotExist:
                assigned_by = None
            for si, subject in enumerate(subs):
                staff = course_staff[si % len(course_staff)]
                # create unique assignment
                StaffSubjectAssignment.objects.get_or_create(
                    staff=staff,
                    subject=subject,
                    defaults={"assigned_by": assigned_by},
                )
                self.stdout.write(f"Assigned {staff.admin.first_name} to {subject.name} ({course.name})")

        self.stdout.write('Seeding Students (12, 3 per course)...')
        student_names = [
            'Arjun Mehta', 'Sneha Kapoor', 'Karan Malhotra',   # CSE
            'Isha Jain', 'Manish Kumar', 'Meera Sharma',       # Mech (renamed from Pooja to avoid email clash with staff Pooja)
            'Rahul Verma', 'Ananya Gupta', 'Vivek Singh',      # EEE
            'Sanjana Iyer', 'Rohan Das', 'Nikhil Patel',       # Civil
        ]

        genders = ['Male', 'Female']
        students = []
        for idx, name in enumerate(student_names):
            first, last = name.split(' ', 1)
            email = f"{first.lower()}@gmail.com"
            password = f"{first.lower()}123"
            user = CustomUser.objects.create_user(
                username=email,
                email=email,
                password=password,
                first_name=first,
                last_name=last,
                user_type='4',  # Student
            )
            course = courses[idx // 3]  # 3 students per course
            student = Students.objects.create(
                admin=user,
                course=course,
                address=f"Hostel {((idx % 6) + 1)}, Room {100 + idx}, IIT Delhi",
                gender=genders[idx % 2],
                mobile_number=f"9{random.randint(100000000, 999999999)}",
                session_start=date(2024, 8, 1),
                session_end=date(2028, 7, 31),
            )
            students.append(student)
            self.stdout.write(f"Created Student: {name} ({email}) -> {course.name}")

        self.stdout.write(self.style.SUCCESS('✅ Database cleared and seeded successfully.'))
        self.stdout.write(f"Created: {len(courses)} courses, {sum(len(v) for v in course_subjects_map.values())} subjects, {len(staff_objs)} staff, {len(students)} students, {len(hods)} HODs")
        self.stdout.write('Login format:')
        self.stdout.write('- HOD/Staff/Student email: firstname@gmail.com')
        self.stdout.write('- Password: firstname123')
