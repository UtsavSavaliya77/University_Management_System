
from django.shortcuts import render
from django.http import JsonResponse
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.decorators import login_required
from django.views.decorators.csrf import csrf_exempt
from .models import *
import json
from datetime import datetime, date
from django.db.models import Q, Count

# Authentication
@csrf_exempt
def login_user(request):
    if request.method == 'POST':
        data = json.loads(request.body)
        email = data.get('email')
        password = data.get('password')
        print(f"[DEBUG] Login attempt: email={email}, password={password}")
        # Check if user with this email exists
        try:
            user_obj = CustomUser.objects.get(email=email)
        except CustomUser.DoesNotExist:
            print("[DEBUG] Email not found:", email)
            return JsonResponse({'status': 'error', 'message': 'Invalid credentials'})
        # Authenticate with email as username and password
        user = authenticate(request, username=user_obj.username, password=password)
        if user:
            print(f"[DEBUG] Authenticated user: id={user.id}, email={user.email}, user_type={user.user_type}")
            login(request, user)
            return JsonResponse({'status': 'success', 'user_type': user.user_type})
        print("[DEBUG] Authentication failed for email:", email)
        return JsonResponse({'status': 'error', 'message': 'Invalid credentials'})
    return JsonResponse({'status': 'error', 'message': 'Invalid method'})

@login_required
def hod_delete_student(request, student_id):
    """Allow HOD to delete a student only if the student belongs to the HOD's course."""
    if request.user.user_type != '2':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    
    if request.method == 'DELETE':
        try:
            hod = HODs.objects.get(admin=request.user)
            student = Students.objects.get(id=student_id)
            
            # Ensure the student belongs to this HOD's course
            if student.course_id != hod.course_id:
                return JsonResponse({'status': 'error', 'message': 'You can only delete students from your course.'})
            
            user = student.admin
            student.delete()
            user.delete()
            return JsonResponse({'status': 'success', 'message': 'Student deleted successfully.'})
        except HODs.DoesNotExist:
            return JsonResponse({'status': 'error', 'message': 'HOD not found.'})
        except Students.DoesNotExist:
            return JsonResponse({'status': 'error', 'message': 'Student not found.'})
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': str(e)})
    
    return JsonResponse({'status': 'error', 'message': 'Invalid method'})

def logout_user(request):
    logout(request)
    return JsonResponse({'status': 'success'})

def check_session(request):
    if request.user.is_authenticated:
        return JsonResponse({'is_authenticated': True, 'user_type': request.user.user_type})
    return JsonResponse({'is_authenticated': False})

# Admin Views
@login_required
def admin_home(request):
    if request.user.user_type != '1':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    
    # Show all courses for HOD dashboard overview
    courses = Courses.objects.all().values('id', 'name', 'duration', 'created_at', 'updated_at', 'is_active')
    
    return JsonResponse({'status': 'success', 'courses': list(courses)})

# HOD Views
@login_required
def hod_home(request):
    if request.user.user_type != '2':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    
    try:
        hod = HODs.objects.get(admin=request.user)
        course = hod.course
        
        # Get course statistics
        total_students = Students.objects.filter(course=course).count()
        total_staff = Staffs.objects.filter(course=course).count()
        total_subjects = Subjects.objects.filter(course=course).count()
        pending_leaves = LeaveReportStaff.objects.filter(
            staff__course=course, 
            status=0
        ).count()
        
        stats = {
            'total_students': total_students,
            'total_staff': total_staff,
            'total_subjects': total_subjects,
            'pending_leaves': pending_leaves,
        }
        
        course_data = {
            'id': course.id,
            'name': course.name,
            'duration': course.duration,
            'is_active': course.is_active,
            'total_students': total_students,
            'total_staff': total_staff,
            'total_subjects': total_subjects,
        }
        
        return JsonResponse({
            'status': 'success', 
            'course': course_data,
            'stats': stats
        })
    except HODs.DoesNotExist:
        return JsonResponse({'status': 'error', 'message': 'HOD not found'})

@login_required
def hod_manage_course(request):
    if request.user.user_type != '2':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    
    try:
        hod = HODs.objects.get(admin=request.user)
        course = hod.course
        
        if request.method == 'GET':
            # Get course details with statistics
            total_students = Students.objects.filter(course=course).count()
            total_staff = Staffs.objects.filter(course=course).count()
            total_subjects = Subjects.objects.filter(course=course).count()
            
            course_data = {
                'id': course.id,
                'name': course.name,
                'duration': course.duration,
                'is_active': course.is_active,
                'total_students': total_students,
                'total_staff': total_staff,
                'total_subjects': total_subjects,
            }
            
            return JsonResponse({'status': 'success', 'course': course_data})
        
        elif request.method == 'POST':
            data = json.loads(request.body)
            course_name = data.get('name')
            course_duration = data.get('duration')
            
            if not course_name or not course_duration:
                return JsonResponse({'status': 'error', 'message': 'Name and duration are required'})
            
            # Check if course name already exists (excluding current course)
            if Courses.objects.filter(name=course_name).exclude(id=course.id).exists():
                return JsonResponse({'status': 'error', 'message': 'Course name already exists'})
            
            # Validate duration
            if not isinstance(course_duration, int) or course_duration < 1 or course_duration > 5:
                return JsonResponse({'status': 'error', 'message': 'Duration must be between 1 and 5 years'})
            
            # Update course
            course.name = course_name
            course.duration = course_duration
            course.save()
            
            # Return updated course data
            total_students = Students.objects.filter(course=course).count()
            total_staff = Staffs.objects.filter(course=course).count()
            total_subjects = Subjects.objects.filter(course=course).count()
            
            updated_course_data = {
                'id': course.id,
                'name': course.name,
                'duration': course.duration,
                'is_active': course.is_active,
                'total_students': total_students,
                'total_staff': total_staff,
                'total_subjects': total_subjects,
            }
            
            return JsonResponse({'status': 'success', 'course': updated_course_data})
    
    except HODs.DoesNotExist:
        return JsonResponse({'status': 'error', 'message': 'HOD not found'})
    
    return JsonResponse({'status': 'error', 'message': 'Invalid method'})

@login_required
def hod_assign_staff_subject(request):
    if request.user.user_type != '2':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    
    try:
        hod = HODs.objects.get(admin=request.user)
        course = hod.course
        
        if request.method == 'GET':
            # Get course staff and subjects
            staff = Staffs.objects.filter(course=course).select_related('admin')
            subjects = Subjects.objects.filter(course=course)
            assignments = StaffSubjectAssignment.objects.filter(
                staff__course=course,
                subject__course=course
            ).values('staff_id', 'subject_id')
            
            staff_data = []
            for s in staff:
                staff_data.append({
                    'id': s.id,
                    'admin': {
                        'first_name': s.admin.first_name,
                        'last_name': s.admin.last_name,
                        'email': s.admin.email,
                    }
                })
            
            subjects_data = []
            for subj in subjects:
                subjects_data.append({
                    'id': subj.id,
                    'name': subj.name,
                })
            
            assignments_data = []
            for assignment in assignments:
                assignments_data.append({
                    'staff_id': assignment['staff_id'],
                    'subject_id': assignment['subject_id'],
                })
            
            return JsonResponse({
                'status': 'success',
                'staff': staff_data,
                'subjects': subjects_data,
                'assignments': assignments_data
            })
        
        elif request.method == 'POST':
            data = json.loads(request.body)
            staff_id = data.get('staff_id')
            subject_id = data.get('subject_id')
            
            if not staff_id or not subject_id:
                return JsonResponse({'status': 'error', 'message': 'Staff ID and Subject ID are required'})
            
            try:
                staff = Staffs.objects.get(id=staff_id, course=course)
                subject = Subjects.objects.get(id=subject_id, course=course)
            except (Staffs.DoesNotExist, Subjects.DoesNotExist):
                return JsonResponse({'status': 'error', 'message': 'Staff or Subject not found in your course'})
            
            # Check if assignment already exists
            if StaffSubjectAssignment.objects.filter(staff=staff, subject=subject).exists():
                return JsonResponse({'status': 'error', 'message': 'Assignment already exists'})
            
            # Check if subject is already assigned to another staff member
            existing_assignment = StaffSubjectAssignment.objects.filter(subject=subject).first()
            if existing_assignment:
                existing_staff = existing_assignment.staff
                return JsonResponse({
                    'status': 'error', 
                    'message': f'Subject "{subject.name}" is already assigned to {existing_staff.admin.first_name} {existing_staff.admin.last_name}. Please unassign it first.'
                })
            
            # Create assignment
            StaffSubjectAssignment.objects.create(
                staff=staff,
                subject=subject,
                assigned_by=hod
            )
            
            # Return updated assignments
            assignments = StaffSubjectAssignment.objects.filter(
                staff__course=course,
                subject__course=course
            ).values('staff_id', 'subject_id')
            
            assignments_data = []
            for assignment in assignments:
                assignments_data.append({
                    'staff_id': assignment['staff_id'],
                    'subject_id': assignment['subject_id'],
                })
            
            return JsonResponse({
                'status': 'success',
                'assignments': assignments_data
            })
        
        elif request.method == 'DELETE':
            data = json.loads(request.body)
            staff_id = data.get('staff_id')
            subject_id = data.get('subject_id')
            
            if not staff_id or not subject_id:
                return JsonResponse({'status': 'error', 'message': 'Staff ID and Subject ID are required'})
            
            try:
                assignment = StaffSubjectAssignment.objects.get(
                    staff_id=staff_id,
                    subject_id=subject_id,
                    staff__course=course,
                    subject__course=course
                )
                assignment.delete()
            except StaffSubjectAssignment.DoesNotExist:
                return JsonResponse({'status': 'error', 'message': 'Assignment not found'})
            
            # Return updated assignments
            assignments = StaffSubjectAssignment.objects.filter(
                staff__course=course,
                subject__course=course
            ).values('staff_id', 'subject_id')
            
            assignments_data = []
            for assignment in assignments:
                assignments_data.append({
                    'staff_id': assignment['staff_id'],
                    'subject_id': assignment['subject_id'],
                })
            
            return JsonResponse({
                'status': 'success',
                'assignments': assignments_data
            })
    
    except HODs.DoesNotExist:
        return JsonResponse({'status': 'error', 'message': 'HOD not found'})
    
    return JsonResponse({'status': 'error', 'message': 'Invalid method'})

@login_required
def hod_manage_students(request):
    if request.user.user_type != '2':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    
    try:
        hod = HODs.objects.get(admin=request.user)
        course = hod.course
        
        students = Students.objects.filter(course=course).select_related('admin')
        students_data = []
        
        for student in students:
            students_data.append({
                'id': student.id,
                'admin': {
                    'first_name': student.admin.first_name,
                    'last_name': student.admin.last_name,
                    'email': student.admin.email,
                },
                'course': {
                    'name': course.name,
                },
                'address': student.address,
                'gender': student.gender,
                'mobile_number': student.mobile_number,
                'session_start': student.session_start.isoformat(),
                'session_end': student.session_end.isoformat(),
            })
        
        return JsonResponse({
            'status': 'success',
            'students': students_data
        })
    
    except HODs.DoesNotExist:
        return JsonResponse({'status': 'error', 'message': 'HOD not found'})

@login_required
def hod_manage_subjects(request):
    if request.user.user_type != '2':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    
    try:
        hod = HODs.objects.get(admin=request.user)
        course = hod.course
        
        if request.method == 'GET':
            subjects = Subjects.objects.filter(course=course)
            subjects_data = []
            
            for subject in subjects:
                # Compute student count for the subject's course
                total_students = Students.objects.filter(course=subject.course).count()

                subjects_data.append({
                    'id': subject.id,
                    'name': subject.name,
                    'is_active': subject.is_active,
                    'created_at': subject.created_at.isoformat(),
                    # Add course name for frontend display
                    'course__name': subject.course.name,
                    'course': subject.course.name,
                    # Add student counts with multiple keys for compatibility
                    'total_student_count': total_students,
                    'student_count': total_students,
                })
            
            return JsonResponse({
                'status': 'success',
                'subjects': subjects_data
            })
        
        elif request.method == 'POST':
            data = json.loads(request.body)
            subject_name = data.get('name')
            
            if not subject_name:
                return JsonResponse({'status': 'error', 'message': 'Subject name is required'})
            
            if Subjects.objects.filter(name=subject_name, course=course).exists():
                return JsonResponse({'status': 'error', 'message': 'Subject already exists in this course'})
            
            Subjects.objects.create(
                name=subject_name,
                course=course
            )
            
            return JsonResponse({'status': 'success'})
        
        elif request.method == 'PUT':
            data = json.loads(request.body)
            subject_id = data.get('id')
            subject_name = data.get('name')
            
            if not subject_id or not subject_name:
                return JsonResponse({'status': 'error', 'message': 'Subject ID and name are required'})
            
            try:
                subject = Subjects.objects.get(id=subject_id, course=course)
                subject.name = subject_name
                subject.save()
                return JsonResponse({'status': 'success'})
            except Subjects.DoesNotExist:
                return JsonResponse({'status': 'error', 'message': 'Subject not found'})
        
        elif request.method == 'DELETE':
            data = json.loads(request.body)
            subject_id = data.get('id')
            
            if not subject_id:
                return JsonResponse({'status': 'error', 'message': 'Subject ID is required'})
            
            try:
                subject = Subjects.objects.get(id=subject_id, course=course)
                # If the course has any students, mark subject inactive; else delete
                has_students = Students.objects.filter(course=subject.course).exists()
                if has_students:
                    subject.is_active = False
                    subject.save()
                    return JsonResponse({'status': 'success', 'message': 'Subject marked as inactive due to students being assigned', 'action': 'inactive'})
                else:
                    subject.delete()
                    return JsonResponse({'status': 'success', 'message': 'Subject deleted successfully', 'action': 'deleted'})
            except Subjects.DoesNotExist:
                return JsonResponse({'status': 'error', 'message': 'Subject not found'})
    
    except HODs.DoesNotExist:
        return JsonResponse({'status': 'error', 'message': 'HOD not found'})
    
    return JsonResponse({'status': 'error', 'message': 'Invalid method'})

@login_required
def manage_hods(request):
    if request.user.user_type != '1':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    
    if request.method == 'GET':
        hods = HODs.objects.all().select_related('admin', 'course')
        courses = Courses.objects.all()
        
        hods_data = []
        for hod in hods:
            hods_data.append({
                'id': hod.id,
                'admin': {
                    'first_name': hod.admin.first_name,
                    'last_name': hod.admin.last_name,
                    'email': hod.admin.email,
                },
                'course': {
                    'id': hod.course.id,
                    'name': hod.course.name,
                    'duration': hod.course.duration,
                },
                'address': hod.address,
            })
        
        courses_data = []
        for course in courses:
            has_hod = HODs.objects.filter(course=course).exists()
            courses_data.append({
                'id': course.id,
                'name': course.name,
                'duration': course.duration,
                'has_hod': has_hod,
            })
        
        return JsonResponse({
            'status': 'success',
            'hods': hods_data,
            'courses': courses_data
        })
    
    elif request.method == 'POST':
        data = json.loads(request.body)
        email = data.get('email')
        password = data.get('password')
        first_name = data.get('first_name')
        last_name = data.get('last_name')
        address = data.get('address')
        course_id = data.get('course_id')
        
        if not all([email, password, first_name, last_name, address, course_id]):
            return JsonResponse({'status': 'error', 'message': 'All fields are required'})
        
        if CustomUser.objects.filter(email=email).exists():
            return JsonResponse({'status': 'error', 'message': 'Email already exists'})
        
        try:
            course = Courses.objects.get(id=course_id)
            if HODs.objects.filter(course=course).exists():
                return JsonResponse({'status': 'error', 'message': 'Course already has an HOD assigned'})
            
            # Create user
            user = CustomUser.objects.create_user(
                username=email,
                email=email,
                password=password,
                first_name=first_name,
                last_name=last_name,
                user_type='2'
            )
            
            # Create HOD
            HODs.objects.create(
                admin=user,
                course=course,
                address=address
            )
            
            return JsonResponse({'status': 'success'})
        
        except Courses.DoesNotExist:
            return JsonResponse({'status': 'error', 'message': 'Course not found'})
    
    elif request.method == 'DELETE':
        data = json.loads(request.body)
        hod_id = data.get('id')
        
        if not hod_id:
            return JsonResponse({'status': 'error', 'message': 'HOD ID is required'})
        
        try:
            hod = HODs.objects.get(id=hod_id)
            user = hod.admin
            hod.delete()
            user.delete()
            return JsonResponse({'status': 'success'})
        except HODs.DoesNotExist:
            return JsonResponse({'status': 'error', 'message': 'HOD not found'})
    
    return JsonResponse({'status': 'error', 'message': 'Invalid method'})

@login_required
def assign_staff_courses(request):
    if request.user.user_type != '1':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    
    if request.method == 'GET':
        staff = Staffs.objects.all().select_related('admin', 'course')
        courses = Courses.objects.all()
        
        staff_data = []
        for s in staff:
            staff_data.append({
                'id': s.id,
                'admin': {
                    'first_name': s.admin.first_name,
                    'last_name': s.admin.last_name,
                    'email': s.admin.email,
                },
                'course': {
                    'id': s.course.id,
                    'name': s.course.name,
                    'duration': s.course.duration,
                } if s.course else None,
                'address': s.address,
            })
        
        courses_data = []
        for course in courses:
            courses_data.append({
                'id': course.id,
                'name': course.name,
                'duration': course.duration,
            })
        
        return JsonResponse({
            'status': 'success',
            'staff': staff_data,
            'courses': courses_data
        })
    
    elif request.method == 'POST':
        data = json.loads(request.body)
        staff_id = data.get('staff_id')
        course_id = data.get('course_id')
        
        if not staff_id or not course_id:
            return JsonResponse({'status': 'error', 'message': 'Staff ID and Course ID are required'})
        
        try:
            staff = Staffs.objects.get(id=staff_id)
            course = Courses.objects.get(id=course_id)
            
            staff.course = course
            staff.save()
            
            return JsonResponse({'status': 'success'})
        
        except (Staffs.DoesNotExist, Courses.DoesNotExist):
            return JsonResponse({'status': 'error', 'message': 'Staff or Course not found'})
    
    elif request.method == 'DELETE':
        data = json.loads(request.body)
        staff_id = data.get('staff_id')
        
        if not staff_id:
            return JsonResponse({'status': 'error', 'message': 'Staff ID is required'})
        
        try:
            staff = Staffs.objects.get(id=staff_id)
            staff.course = None
            staff.save()
            return JsonResponse({'status': 'success'})
        except Staffs.DoesNotExist:
            return JsonResponse({'status': 'error', 'message': 'Staff not found'})
    
    return JsonResponse({'status': 'error', 'message': 'Invalid method'})

@login_required
def add_course(request):
    if request.user.user_type != '1':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    if request.method == 'POST':
        data = json.loads(request.body)
        course_name = data.get('name')
        course_description = data.get('description', '')
        course_duration = data.get('duration', 4)
        
        if Courses.objects.filter(name=course_name).exists():
            return JsonResponse({'status': 'error', 'message': 'Course exists'})
        
        # Validate duration
        if not isinstance(course_duration, int) or course_duration < 1 or course_duration > 5:
            return JsonResponse({'status': 'error', 'message': 'Duration must be between 1 and 5 years'})
        
        Courses.objects.create(
            name=course_name,
            duration=course_duration
        )
        return JsonResponse({'status': 'success'})
    return JsonResponse({'status': 'error', 'message': 'Invalid method'})

@login_required
def manage_courses(request):
    if request.user.user_type != '1':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    
    courses = Courses.objects.all()
    courses_list = []
    
    for course in courses:
        # Check if course has active students
        active_students = Students.objects.filter(
            course=course,
            session_end__gte=date.today()
        )
        
        # Check if course has any students (active or inactive)
        total_students = Students.objects.filter(course=course).count()
        
        courses_list.append({
            'id': course.id,
            'name': course.name,
            'duration': course.duration,
            'created_at': course.created_at,
            'updated_at': course.updated_at,
            'is_active': course.is_active,
            'has_active_students': active_students.exists(),
            'active_student_count': active_students.count(),
            'total_student_count': total_students
        })
    
    return JsonResponse({'status': 'success', 'courses': courses_list})

@login_required
def add_staff(request):
    if request.user.user_type != '1':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    if request.method == 'POST':
        data = json.loads(request.body)
        email = data.get('email')
        password = data.get('password')
        first_name = data.get('first_name')
        last_name = data.get('last_name')
        address = data.get('address')
        course_id = data.get('course_id')
        if CustomUser.objects.filter(email=email).exists():
            return JsonResponse({'status': 'error', 'message': 'Email exists'})
        if not course_id:
            return JsonResponse({'status': 'error', 'message': 'course_id is required'})
        try:
            course = Courses.objects.get(id=course_id)
        except Courses.DoesNotExist:
            return JsonResponse({'status': 'error', 'message': 'Invalid course_id'})
        user = CustomUser.objects.create_user(
            username=email, email=email, password=password, first_name=first_name,
            last_name=last_name, user_type='3'
        )
        Staffs.objects.create(admin=user, address=address, course=course)
        return JsonResponse({'status': 'success'})
    return JsonResponse({'status': 'error', 'message': 'Invalid method'})

@login_required
def manage_staff(request):
    if request.user.user_type != '1':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    staffs = Staffs.objects.all()
    staff_list = []
    for s in staffs:
        # Use NEW MODEL only to get assigned subjects
        assigned_subjects = list(StaffSubjectAssignment.objects.filter(staff=s).values_list('subject_id', flat=True))
        staff_list.append({
            'id': s.id,
            'admin__first_name': s.admin.first_name,
            'admin__last_name': s.admin.last_name,
            'admin__email': s.admin.email,
            'address': s.address,
            'assigned_subjects': assigned_subjects,  # Use NEW MODEL only
        })
    return JsonResponse({'status': 'success', 'staffs': staff_list})

@login_required
def manage_subjects(request):
    if request.user.user_type != '1':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    
    subjects = Subjects.objects.all()
    subjects_list = []
    
    for subject in subjects:
        # Check if subject's course has active students
        active_students = Students.objects.filter(
            course=subject.course,
            session_end__gte=date.today()
        )
        
        # Use NEW MODEL only to get assigned staff
        staff_assignment = StaffSubjectAssignment.objects.filter(subject=subject).first()
        
        subjects_list.append({
            'id': subject.id,
            'name': subject.name,
            'course': subject.course.name,
            'course__name': subject.course.name,
            'staff__admin__first_name': staff_assignment.staff.admin.first_name if staff_assignment else None,
            'staff__admin__last_name': staff_assignment.staff.admin.last_name if staff_assignment else None,
            'staff': staff_assignment.staff.id if staff_assignment else None,
            'is_assigned': staff_assignment is not None,
            'is_active': subject.is_active,
            'has_active_students': active_students.exists(),
            'active_student_count': active_students.count(),
            'total_student_count': Students.objects.filter(course=subject.course).count()
        })
    
    return JsonResponse({'status': 'success', 'subjects': list(subjects_list)})

@login_required
def admin_view_attendance(request):
    if request.user.user_type != '1':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    subjects = Subjects.objects.all().values('id', 'name')
    return JsonResponse({'status': 'success', 'subjects': list(subjects)})

@login_required
def admin_get_attendance(request):
    if request.user.user_type != '1':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    if request.method == 'POST':
        data = json.loads(request.body)
        subject_id = data.get('subject_id')
        date_str = data.get('date')
        
        # Validate date - prevent future dates
        try:
            attendance_date = datetime.strptime(date_str, '%Y-%m-%d').date()
            today = date.today()
            if attendance_date > today:
                return JsonResponse({'status': 'error', 'message': 'Cannot view attendance for future dates.'})
        except ValueError:
            return JsonResponse({'status': 'error', 'message': 'Invalid date format.'})
        
        attendance = Attendance.objects.filter(subject_id=subject_id, date=attendance_date).values('id', 'date')
        reports = AttendanceReport.objects.filter(attendance__subject_id=subject_id, attendance__date=attendance_date).values(
            'student__admin__first_name', 'student__admin__last_name', 'status'
        )
        return JsonResponse({'status': 'success', 'attendance': list(attendance), 'reports': list(reports)})
    return JsonResponse({'status': 'error', 'message': 'Invalid method'})

@login_required
def admin_manage_leave(request):
    if request.user.user_type != '1':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    staff_leaves = LeaveReportStaff.objects.all().values(
        'id', 'staff__admin__first_name', 'staff__admin__last_name', 'date', 'message', 'status', 'created_at'
    )
    # Student leave feature removed; keep key for frontend compatibility
    return JsonResponse({'status': 'success', 'staff_leaves': list(staff_leaves), 'student_leaves': []})

@login_required
def admin_approve_leave_student(request, leave_id):
    if request.user.user_type != '1':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    return JsonResponse({'status': 'error', 'message': 'Student leave feature has been removed in the new workflow.'})

@login_required
def admin_reject_leave_student(request, leave_id):
    if request.user.user_type != '1':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    return JsonResponse({'status': 'error', 'message': 'Student leave feature has been removed in the new workflow.'})

@login_required
def admin_approve_leave_staff(request, leave_id):
    if request.user.user_type != '1':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    leave = LeaveReportStaff.objects.get(id=leave_id)
    leave.status = 1
    leave.save()
    return JsonResponse({'status': 'success'})

@login_required
def admin_reject_leave_staff(request, leave_id):
    if request.user.user_type != '1':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    leave = LeaveReportStaff.objects.get(id=leave_id)
    leave.status = 2
    leave.save()
    return JsonResponse({'status': 'success'})

@login_required
def admin_manage_feedback(request):
    if request.user.user_type != '1':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    student_feedback = FeedBackStudent.objects.all().values(
        'id', 'student__admin__first_name', 'student__admin__last_name', 'student__admin__email', 'feedback', 'reply', 'created_at'
    )
    staff_feedback = FeedBackStaff.objects.all().values(
        'id', 'staff__admin__first_name', 'staff__admin__last_name', 'staff__admin__email', 'feedback', 'reply', 'created_at'
    )
    return JsonResponse({'status': 'success', 'student_feedback': list(student_feedback), 'staff_feedback': list(staff_feedback)})

@login_required
def admin_reply_feedback_student(request, feedback_id):
    if request.user.user_type != '1':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    if request.method == 'POST':
        data = json.loads(request.body)
        feedback = FeedBackStudent.objects.get(id=feedback_id)
        feedback.reply = data.get('reply')
        feedback.save()
        return JsonResponse({'status': 'success'})
    return JsonResponse({'status': 'error', 'message': 'Invalid method'})

@login_required
def admin_reply_feedback_staff(request, feedback_id):
    if request.user.user_type != '1':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    if request.method == 'POST':
        data = json.loads(request.body)
        feedback = FeedBackStaff.objects.get(id=feedback_id)
        feedback.reply = data.get('reply')
        feedback.save()
        return JsonResponse({'status': 'success'})
    return JsonResponse({'status': 'error', 'message': 'Invalid method'})

@login_required
def add_result(request):
    if request.user.user_type != '1':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    if request.method == 'POST':
        data = json.loads(request.body)
        student_id = data.get('student_id')
        subject_id = data.get('subject_id')
        marks = data.get('marks')
        
        if not all([student_id, subject_id, marks]):
            return JsonResponse({'status': 'error', 'message': 'All fields are required.'})
        
        try:
            student = Students.objects.get(id=student_id)
            subject = Subjects.objects.get(id=subject_id)
            
            # Verify student belongs to the subject's course
            if student.course_id != subject.course_id:
                return JsonResponse({'status': 'error', 'message': 'Student does not belong to the selected subject\'s course.'})
            
            # Check if result already exists for this student and subject
            if StudentResult.objects.filter(student=student, subject=subject).exists():
                return JsonResponse({'status': 'error', 'message': 'Result already exists for this student and subject.'})
            
            # Create the result
            StudentResult.objects.create(student=student, subject=subject, marks=marks)
            return JsonResponse({'status': 'success'})
            
        except Students.DoesNotExist:
            return JsonResponse({'status': 'error', 'message': 'Student not found.'})
        except Subjects.DoesNotExist:
            return JsonResponse({'status': 'error', 'message': 'Subject not found.'})
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': str(e)})
    
    return JsonResponse({'status': 'error', 'message': 'Invalid method'})

@login_required
def delete_result(request, result_id):
    if request.user.user_type != '1':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    
    if request.method == 'DELETE':
        try:
            result = StudentResult.objects.get(id=result_id)
            result.delete()
            return JsonResponse({'status': 'success', 'message': 'Result deleted successfully.'})
        except StudentResult.DoesNotExist:
            return JsonResponse({'status': 'error', 'message': 'Result not found.'})
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': str(e)})
    
    return JsonResponse({'status': 'error', 'message': 'Invalid method'})

@login_required
def edit_result(request, result_id):
    if request.user.user_type != '1':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            marks = data.get('marks')
            
            if marks is None or marks == '':
                return JsonResponse({'status': 'error', 'message': 'Marks are required.'})
            
            try:
                marks = int(marks)
                if marks < 0 or marks > 100:
                    return JsonResponse({'status': 'error', 'message': 'Marks must be between 0 and 100.'})
            except ValueError:
                return JsonResponse({'status': 'error', 'message': 'Marks must be a valid number.'})
            
            result = StudentResult.objects.get(id=result_id)
            result.marks = marks
            result.save()
            
            return JsonResponse({'status': 'success', 'message': 'Result updated successfully.'})
        except StudentResult.DoesNotExist:
            return JsonResponse({'status': 'error', 'message': 'Result not found.'})
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': str(e)})
    
    return JsonResponse({'status': 'error', 'message': 'Invalid method'})

@login_required
def get_students_by_subject(request, subject_id):
    if request.user.user_type != '1':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    
    print(f"[DEBUG] get_students_by_subject called with subject_id: {subject_id}")
    
    try:
        subject = Subjects.objects.get(id=subject_id)
        print(f"[DEBUG] Found subject: {subject.name}, course: {subject.course}")
        
        # Get all students in the course of this subject
        students = Students.objects.filter(course=subject.course).values(
            'id', 'admin__first_name', 'admin__last_name', 'admin__email', 'course__name'
        )
        
        print(f"[DEBUG] Found {students.count()} students in course {subject.course}")
        
        students_list = []
        for student in students:
            students_list.append({
                'id': student['id'],
                'admin__first_name': student['admin__first_name'],
                'admin__last_name': student['admin__last_name'],
                'admin__email': student['admin__email'],
                'course__name': student['course__name']
            })
        
        print(f"[DEBUG] Returning {len(students_list)} students")
        return JsonResponse({'status': 'success', 'students': students_list})
    except Subjects.DoesNotExist:
        print(f"[DEBUG] Subject with id {subject_id} not found")
        return JsonResponse({'status': 'error', 'message': 'Subject not found.'})
    except Exception as e:
        print(f"[DEBUG] Error in get_students_by_subject: {str(e)}")
        return JsonResponse({'status': 'error', 'message': str(e)})

@login_required
def manage_results(request):
    if request.user.user_type != '1':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    results = StudentResult.objects.all().values(
        'id', 'student__admin__first_name', 'student__admin__last_name', 'student__admin__email',
        'subject__course__name', 'subject__name', 'marks'
    )
    
    # Transform the data to show course information prominently
    results_list = []
    for result in results:
        results_list.append({
            'id': result['id'],
            'student__admin__first_name': result['student__admin__first_name'],
            'student__admin__last_name': result['student__admin__last_name'],
            'student__admin__email': result['student__admin__email'],
            'course__name': result['subject__course__name'],
            'subject__name': result['subject__name'],
            'marks': result['marks']
        })
    
    return JsonResponse({'status': 'success', 'results': results_list})

# Staff Views
@login_required
def staff_home(request):
    if request.user.user_type != '3':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    staff = Staffs.objects.get(admin=request.user)
    # Use NEW MODEL only
    subjects = Subjects.objects.filter(
        id__in=StaffSubjectAssignment.objects.filter(staff=staff).values_list('subject_id', flat=True)
    ).values('id', 'name', 'course__name')
    return JsonResponse({'status': 'success', 'subjects': list(subjects)})

@login_required
def staff_take_attendance(request):
    if request.user.user_type != '3':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    staff = Staffs.objects.get(admin=request.user)
    if request.method == 'GET':
        # Use NEW MODEL only
        subjects = Subjects.objects.filter(
            id__in=StaffSubjectAssignment.objects.filter(staff=staff).values_list('subject_id', flat=True)
        ).values('id', 'name')
        return JsonResponse({'status': 'success', 'subjects': list(subjects)})
    elif request.method == 'POST':
        data = json.loads(request.body)
        subject_id = data.get('subject_id')
        try:
            # Check using NEW MODEL only
            subject_assignment = StaffSubjectAssignment.objects.filter(staff=staff, subject_id=subject_id).first()
            if not subject_assignment:
                return JsonResponse({'status': 'error', 'message': 'Subject not assigned to you.'})
            subject = subject_assignment.subject
        except:
            return JsonResponse({'status': 'error', 'message': 'Subject not assigned to you.'})
        # Show all students in the course of the subject
        students = Students.objects.filter(course=subject.course).values('id', 'admin__first_name', 'admin__last_name')
        students_list = [
            {
                'id': s['id'],
                'name': f"{s['admin__first_name']} {s['admin__last_name']}"
            } for s in students
        ]
        return JsonResponse({'status': 'success', 'students': students_list})
    else:
        return JsonResponse({'status': 'error', 'message': 'Invalid method'})

@login_required
def check_attendance_exists(request):
    if request.user.user_type != '3':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    
    subject_id = request.GET.get('subject_id')
    date_str = request.GET.get('date')
    
    if not subject_id or not date_str:
        return JsonResponse({'status': 'error', 'message': 'Subject ID and date are required.'})
    
    # Validate date - prevent future dates
    try:
        attendance_date = datetime.strptime(date_str, '%Y-%m-%d').date()
        today = date.today()
        if attendance_date > today:
            return JsonResponse({'status': 'error', 'message': 'Cannot check attendance for future dates.'})
    except ValueError:
        return JsonResponse({'status': 'error', 'message': 'Invalid date format.'})
    
    try:
        # Check if subject is assigned to this staff using NEW MODEL only
        staff = Staffs.objects.get(admin=request.user)
        subject_assignment = StaffSubjectAssignment.objects.filter(staff=staff, subject_id=subject_id).first()
        if not subject_assignment:
            return JsonResponse({'status': 'error', 'message': 'Subject not assigned to you.'})
        
        subject = subject_assignment.subject
        # Check if attendance already exists for this subject and date
        exists = Attendance.objects.filter(subject=subject, date=attendance_date).exists()
        return JsonResponse({'status': 'success', 'exists': exists})
    except Exception as e:
        return JsonResponse({'status': 'error', 'message': f'Error: {str(e)}'})

@login_required
def staff_save_attendance(request):
    if request.user.user_type != '3':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    if request.method == 'POST':
        data = json.loads(request.body)
        subject_id = data.get('subject_id')
        date_str = data.get('date')
        attendance_data = data.get('attendance')
        
        # Validate date - prevent future dates
        try:
            attendance_date = datetime.strptime(date_str, '%Y-%m-%d').date()
            today = date.today()
            if attendance_date > today:
                return JsonResponse({'status': 'error', 'message': 'Cannot take attendance for future dates.'})
        except ValueError:
            return JsonResponse({'status': 'error', 'message': 'Invalid date format.'})
        
        # Check if subject is assigned to this staff using NEW MODEL only
        staff = Staffs.objects.get(admin=request.user)
        subject_assignment = StaffSubjectAssignment.objects.filter(staff=staff, subject_id=subject_id).first()
        if not subject_assignment:
            return JsonResponse({'status': 'error', 'message': 'Subject not assigned to you.'})
        
        subject = subject_assignment.subject
        # Prevent duplicate attendance for same subject and date
        if Attendance.objects.filter(subject=subject, date=attendance_date).exists():
            return JsonResponse({'status': 'error', 'message': 'Attendance already taken for this subject and date.'})
        attendance = Attendance.objects.create(subject=subject, date=attendance_date)
        for att in attendance_data:
            student = Students.objects.get(id=att['student_id'])
            AttendanceReport.objects.create(
                student=student, attendance=attendance, status=att['status']
            )
        return JsonResponse({'status': 'success'})
    return JsonResponse({'status': 'error', 'message': 'Invalid method'})

@login_required
def staff_apply_leave(request):
    if request.user.user_type != '3':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    if request.method == 'POST':
        data = json.loads(request.body)
        staff = Staffs.objects.get(admin=request.user)
        date_str = (data.get('date') or '').strip()
        message = (data.get('message') or '').strip()

        if not date_str:
            return JsonResponse({'status': 'error', 'message': 'Leave date is required.'})
        if not message or len(message) < 10 or message.isdigit():
            return JsonResponse({'status': 'error', 'message': 'Please provide a detailed reason (min 10 chars, not numbers only).'})

        # Parse and validate date must be strictly in the future (tomorrow or later)
        try:
            leave_date = datetime.strptime(date_str, '%Y-%m-%d').date()
        except ValueError:
            return JsonResponse({'status': 'error', 'message': 'Invalid date format. Use YYYY-MM-DD.'})

        today = date.today()
        if leave_date <= today:
            return JsonResponse({'status': 'error', 'message': 'Leave date must be from tomorrow onwards.'})

        LeaveReportStaff.objects.create(
            staff=staff, date=leave_date, message=message
        )
        return JsonResponse({'status': 'success'})
    return JsonResponse({'status': 'error', 'message': 'Invalid method'})

@login_required
def staff_feedback(request):
    if request.user.user_type != '3':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    if request.method == 'POST':
        data = json.loads(request.body)
        staff = Staffs.objects.get(admin=request.user)
        FeedBackStaff.objects.create(staff=staff, feedback=data.get('feedback'))
        return JsonResponse({'status': 'success'})
    feedback = FeedBackStaff.objects.filter(staff__admin=request.user).values('id', 'feedback', 'reply')
    return JsonResponse({'status': 'success', 'feedback': list(feedback)})

@login_required
def staff_view_results(request):
    if request.user.user_type != '3':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    staff = Staffs.objects.get(admin=request.user)
    # Use NEW MODEL only to get results for assigned subjects
    assigned_subject_ids = StaffSubjectAssignment.objects.filter(staff=staff).values_list('subject_id', flat=True)
    results = StudentResult.objects.filter(subject_id__in=assigned_subject_ids).values(
        'id', 'student__admin__first_name', 'subject__name', 'marks'
    )
    return JsonResponse({'status': 'success', 'results': list(results)})

@login_required
def staff_get_assigned_students(request):
    if request.user.user_type != '3':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    staff = Staffs.objects.get(admin=request.user)
    subject_id = request.GET.get('subject_id')
    print(f"[DEBUG] staff_get_assigned_students: staff_id={staff.id}, subject_id={subject_id}")
    try:
        # Check using NEW MODEL only
        subject_assignment = StaffSubjectAssignment.objects.filter(staff=staff, subject_id=subject_id).first()
        if not subject_assignment:
            print("[DEBUG] Subject not assigned to this staff.")
            return JsonResponse({'status': 'error', 'message': 'Subject not assigned to you.'})
        subject = subject_assignment.subject
        print(f"[DEBUG] Found subject: {subject.id}, course_id={subject.course.id}")
    except:
        print("[DEBUG] Subject not found.")
        return JsonResponse({'status': 'error', 'message': 'Subject not found.'})
    # Show all students in the course of the subject
    students = Students.objects.filter(course=subject.course).values('id', 'admin__first_name', 'admin__last_name', 'admin__email')
    print(f"[DEBUG] Found {students.count()} students in course {subject.course.id}")
    if students.count() == 0:
        return JsonResponse({'status': 'error', 'message': 'No students found for this course.'})
    students_list = [
        {
            'id': s['id'],
            'admin__first_name': s['admin__first_name'],
            'admin__last_name': s['admin__last_name'],
            'admin__email': s['admin__email']
        } for s in students
    ]
    return JsonResponse({'status': 'success', 'students': students_list})

@login_required
def staff_get_all_assigned_subjects(request):
    if request.user.user_type != '3':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    staff = Staffs.objects.get(admin=request.user)
    # Use NEW MODEL only to get assigned subjects
    subjects = Subjects.objects.filter(
        id__in=StaffSubjectAssignment.objects.filter(staff=staff).values_list('subject_id', flat=True)
    ).values('id', 'name', 'course__name')
    subjects_list = [
        {
            'id': s['id'],
            'name': s['name'],
            'course': s['course__name']
        } for s in subjects
    ]
    return JsonResponse({'status': 'success', 'subjects': subjects_list})

# Student Views
@login_required
def student_home(request):
    if request.user.user_type != '4':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    student = Students.objects.get(admin=request.user)
    return JsonResponse({'status': 'success', 'notifications': []}) # Removed notifications

@login_required
def student_view_attendance(request):
    if request.user.user_type != '4':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    student = Students.objects.get(admin=request.user)
    subjects = Subjects.objects.filter(course=student.course).values('id', 'name')
    return JsonResponse({'status': 'success', 'subjects': list(subjects)})

@login_required
def student_get_attendance(request):
    if request.user.user_type != '4':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    if request.method == 'POST':
        data = json.loads(request.body)
        subject_id = data.get('subject_id')
        student = Students.objects.get(admin=request.user)
        reports = AttendanceReport.objects.filter(student=student, attendance__subject_id=subject_id).values(
            'attendance__date', 'status'
        )
        return JsonResponse({'status': 'success', 'reports': list(reports)})
    return JsonResponse({'status': 'error', 'message': 'Invalid method'})

@login_required
def student_get_attendance_summary(request):
    if request.user.user_type != '4':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    
    student = Students.objects.get(admin=request.user)
    
    # Get all subjects for the student's course
    subjects = Subjects.objects.filter(course=student.course)
    
    attendance_summary = []
    
    for subject in subjects:
        # Get all attendance records for this student and subject
        attendance_records = AttendanceReport.objects.filter(
            student=student, 
            attendance__subject=subject
        )
        
        total_lectures = attendance_records.count()
        attended = attendance_records.filter(status=True).count()
        absent = attendance_records.filter(status=False).count()
        
        attendance_summary.append({
            'subject_name': subject.name,
            'total_lectures': total_lectures,
            'attended': attended,
            'absent': absent,
            'total': total_lectures  # This is the same as total_lectures
        })
    
    return JsonResponse({'status': 'success', 'attendance_summary': attendance_summary})

@login_required
def student_apply_leave(request):
    if request.user.user_type != '4':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    return JsonResponse({'status': 'error', 'message': 'Student leave feature has been removed in the new workflow.'})

@login_required
def student_feedback(request):
    if request.user.user_type != '4':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    if request.method == 'POST':
        data = json.loads(request.body)
        student = Students.objects.get(admin=request.user)
        feedback_text = (data.get('feedback') or '').strip()
        if not feedback_text:
            return JsonResponse({'status': 'error', 'message': 'Feedback is required.'})
        # Create feedback without subject; HOD can view and reply
        FeedBackStudent.objects.create(student=student, feedback=feedback_text)
        return JsonResponse({'status': 'success'})
    feedback = FeedBackStudent.objects.filter(student__admin=request.user).values('id', 'subject__name', 'feedback', 'reply', 'created_at')
    return JsonResponse({'status': 'success', 'feedback': list(feedback)})

@login_required
def student_view_results(request):
    if request.user.user_type != '4':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    student = Students.objects.get(admin=request.user)
    results = StudentResult.objects.filter(student=student).values('id', 'subject__name', 'marks')
    return JsonResponse({'status': 'success', 'results': list(results)})

@login_required
def student_get_feedback(request):
    if request.user.user_type != '4':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    feedback = FeedBackStudent.objects.filter(student__admin=request.user).values('id', 'feedback', 'reply', 'created_at')
    return JsonResponse({'status': 'success', 'feedback': list(feedback)})

@login_required
def staff_get_feedback(request):
    if request.user.user_type != '3':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    feedback = FeedBackStaff.objects.filter(staff__admin=request.user).values('id', 'feedback', 'reply', 'created_at')
    return JsonResponse({'status': 'success', 'feedback': list(feedback)})

@login_required
def staff_get_leave(request):
    if request.user.user_type != '3':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    staff = Staffs.objects.get(admin=request.user)
    leaves = LeaveReportStaff.objects.filter(staff=staff).values('id', 'date', 'message', 'status', 'created_at')
    return JsonResponse({'status': 'success', 'leaves': list(leaves)})

@login_required
def student_get_leave(request):
    if request.user.user_type != '4':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    return JsonResponse({'status': 'success', 'leaves': []})

@login_required
def student_assigned_staff(request):
    if request.user.user_type != '4':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    student = Students.objects.get(admin=request.user)
    staff = None
    # Find the staff assigned to this student (if any)
    staff_qs = Staffs.objects.filter(assigned_students=student)
    if staff_qs.exists():
        staff = staff_qs.first()
        staff_name = f"{staff.admin.first_name} {staff.admin.last_name}"
        staff_email = staff.admin.email
        return JsonResponse({'status': 'success', 'staff': {'name': staff_name, 'email': staff_email}})
    return JsonResponse({'status': 'success', 'staff': None})

@csrf_exempt
@login_required
def assign_students_to_staff(request, staff_id):
    if request.user.user_type != '1':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    if request.method == 'POST':
        data = json.loads(request.body)
        student_ids = data.get('student_ids', [])
        try:
            staff = Staffs.objects.get(id=staff_id)
            # Only allow assigning students not already assigned to another staff, or already assigned to this staff
            all_staffs = Staffs.objects.exclude(id=staff_id)
            assigned_elsewhere = set()
            for s in all_staffs:
                assigned_elsewhere.update(s.assigned_students.values_list('id', flat=True))
            # Filter out students assigned elsewhere
            valid_ids = [sid for sid in student_ids if sid not in assigned_elsewhere or sid in staff.assigned_students.values_list('id', flat=True)]
            staff.assigned_students.set(valid_ids)
            staff.save()
            assigned_ids = list(staff.assigned_students.values_list('id', flat=True))
            return JsonResponse({'status': 'success', 'assigned_student_ids': assigned_ids})
        except Staffs.DoesNotExist:
            return JsonResponse({'status': 'error', 'message': 'Staff not found'})
    return JsonResponse({'status': 'error', 'message': 'Invalid method'})

@login_required
def get_assigned_students(request, staff_id):
    if request.user.user_type != '1':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    try:
        staff = Staffs.objects.get(id=staff_id)
        assigned_ids = list(staff.assigned_students.values_list('id', flat=True))
        return JsonResponse({'status': 'success', 'assigned_student_ids': assigned_ids})
    except Staffs.DoesNotExist:
        return JsonResponse({'status': 'error', 'message': 'Staff not found'})

@login_required
def assign_subjects_to_staff(request, staff_id):
    if request.user.user_type != '1':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            subject_ids = data.get('subject_ids', [])
            
            staff = Staffs.objects.get(id=staff_id)
            
            # Clear existing assignments for this staff
            StaffSubjectAssignment.objects.filter(staff=staff).delete()
            
            # Create new assignments, but check if subject is already assigned to another staff
            assigned_subjects = []
            for subject_id in subject_ids:
                try:
                    subject = Subjects.objects.get(id=subject_id)
                    # Check if subject is already assigned to another staff
                    existing_assignment = StaffSubjectAssignment.objects.filter(subject=subject).exclude(staff=staff).first()
                    if existing_assignment:
                        return JsonResponse({
                            'status': 'error', 
                            'message': f'Subject "{subject.name}" is already assigned to {existing_assignment.staff.admin.first_name} {existing_assignment.staff.admin.last_name}'
                        })
                    StaffSubjectAssignment.objects.create(staff=staff, subject=subject)
                    assigned_subjects.append(subject.name)
                except Subjects.DoesNotExist:
                    continue
            
            return JsonResponse({'status': 'success', 'message': f'Subjects assigned successfully: {", ".join(assigned_subjects)}'})
        except Staffs.DoesNotExist:
            return JsonResponse({'status': 'error', 'message': 'Staff not found'})
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': f'Error: {str(e)}'})
    return JsonResponse({'status': 'error', 'message': 'Invalid method'})

@login_required
def unassign_subject_from_staff(request, staff_id, subject_id):
    if request.user.user_type != '1':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    if request.method == 'POST':
        try:
            staff = Staffs.objects.get(id=staff_id)
            subject = Subjects.objects.get(id=subject_id)
            
            # Check if this subject is actually assigned to this staff
            assignment = StaffSubjectAssignment.objects.filter(staff=staff, subject=subject).first()
            if not assignment:
                return JsonResponse({'status': 'error', 'message': 'Subject is not assigned to this staff member'})
            
            # Delete the assignment
            assignment.delete()
            
            return JsonResponse({'status': 'success', 'message': f'Subject "{subject.name}" unassigned from {staff.admin.first_name} {staff.admin.last_name}'})
        except Staffs.DoesNotExist:
            return JsonResponse({'status': 'error', 'message': 'Staff not found'})
        except Subjects.DoesNotExist:
            return JsonResponse({'status': 'error', 'message': 'Subject not found'})
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': f'Error: {str(e)}'})
    return JsonResponse({'status': 'error', 'message': 'Invalid method'})

@login_required
def get_assigned_subjects(request, staff_id):
    if request.user.user_type != '1':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    try:
        staff = Staffs.objects.get(id=staff_id)
        assigned_ids = list(StaffSubjectAssignment.objects.filter(staff=staff).values_list('subject_id', flat=True))
        return JsonResponse({'status': 'success', 'assigned_subject_ids': assigned_ids})
    except Staffs.DoesNotExist:
        return JsonResponse({'status': 'error', 'message': 'Staff not found'})

@login_required
@csrf_exempt
def edit_student(request, student_id):
    if request.user.user_type != '1':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    try:
        student = Students.objects.get(id=student_id)
    except Students.DoesNotExist:
        return JsonResponse({'status': 'error', 'message': 'Student not found'})
    if request.method == 'POST':
        data = json.loads(request.body)
        student.admin.first_name = data.get('first_name', student.admin.first_name)
        student.admin.last_name = data.get('last_name', student.admin.last_name)
        student.admin.email = data.get('email', student.admin.email)
        student.address = data.get('address', student.address)
        student.gender = data.get('gender', student.gender)
        student.session_start = data.get('session_start', student.session_start)
        student.session_end = data.get('session_end', student.session_end)
        if data.get('course_id'):
            course = Courses.objects.get(id=data['course_id'])
            student.course = course
        student.admin.save()
        student.save()
        return JsonResponse({'status': 'success'})
    elif request.method == 'DELETE':
        student.admin.delete()
        student.delete()
        return JsonResponse({'status': 'success'})
    return JsonResponse({'status': 'error', 'message': 'Invalid method'})

@login_required
@csrf_exempt
def edit_staff(request, staff_id):
    if request.user.user_type != '1':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    try:
        staff = Staffs.objects.get(id=staff_id)
    except Staffs.DoesNotExist:
        return JsonResponse({'status': 'error', 'message': 'Staff not found'})
    if request.method == 'POST':
        data = json.loads(request.body)
        staff.admin.first_name = data.get('first_name', staff.admin.first_name)
        staff.admin.last_name = data.get('last_name', staff.admin.last_name)
        staff.admin.email = data.get('email', staff.admin.email)
        staff.address = data.get('address', staff.address)
        staff.admin.save()
        staff.save()
        return JsonResponse({'status': 'success'})
    elif request.method == 'DELETE':
        staff.admin.delete()
        staff.delete()
        return JsonResponse({'status': 'success'})
    return JsonResponse({'status': 'error', 'message': 'Invalid method'})

@login_required
@csrf_exempt
def edit_course(request, course_id):
    if request.user.user_type != '1':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    try:
        course = Courses.objects.get(id=course_id)
    except Courses.DoesNotExist:
        return JsonResponse({'status': 'error', 'message': 'Course not found'})
    if request.method == 'POST':
        data = json.loads(request.body)
        course.name = data.get('name', course.name)
        course_description = data.get('description', '')
        
        # Handle duration update
        if 'duration' in data:
            duration = data.get('duration')
            if isinstance(duration, int) and 1 <= duration <= 5:
                course.duration = duration
            else:
                return JsonResponse({'status': 'error', 'message': 'Duration must be between 1 and 5 years'})
        
        course.save()
        return JsonResponse({'status': 'success'})
    elif request.method == 'DELETE':
        # Check if course has any students (active or inactive)
        has_students = Students.objects.filter(course=course).exists()
        
        if has_students:
            # Mark as inactive when students are assigned
            course.is_active = False
            course.save()
            
            # Also mark all subjects of this course as inactive
            subjects_to_inactivate = Subjects.objects.filter(course=course)
            subjects_to_inactivate.update(is_active=False)
            
            return JsonResponse({'status': 'success', 'message': 'Course and all its subjects marked as inactive due to students being assigned', 'action': 'inactive'})
        else:
            # Delete when no students are assigned
            # First delete all subjects of this course
            subjects_to_delete = Subjects.objects.filter(course=course)
            subjects_to_delete.delete()
            
            # Then delete the course
            course.delete()
            return JsonResponse({'status': 'success', 'message': 'Course and all its subjects deleted successfully', 'action': 'deleted'})
    return JsonResponse({'status': 'error', 'message': 'Invalid method'})

@login_required
@csrf_exempt
def edit_subject(request, subject_id):
    if request.user.user_type != '1':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    try:
        subject = Subjects.objects.get(id=subject_id)
    except Subjects.DoesNotExist:
        return JsonResponse({'status': 'error', 'message': 'Subject not found'})
    if request.method == 'POST':
        data = json.loads(request.body)
        subject.name = data.get('name', subject.name)
        if data.get('course_id'):
            course = Courses.objects.get(id=data['course_id'])
            subject.course = course
        if data.get('staff_id'):
            staff = Staffs.objects.get(id=data['staff_id'])
            subject.staff = staff
        subject.save()
        return JsonResponse({'status': 'success'})
    elif request.method == 'DELETE':
        # Check if subject's course has any students
        has_students = Students.objects.filter(course=subject.course).exists()
        
        if has_students:
            # Mark as inactive when students are assigned
            subject.is_active = False
            subject.save()
            return JsonResponse({'status': 'success', 'message': 'Subject marked as inactive due to students being assigned', 'action': 'inactive'})
        else:
            # Delete when no students are assigned
            subject.delete()
            return JsonResponse({'status': 'success', 'message': 'Subject deleted successfully', 'action': 'deleted'})
    return JsonResponse({'status': 'error', 'message': 'Invalid method'})

@csrf_exempt
def public_courses(request):
    # Only show active courses for student registration
    courses = Courses.objects.filter(
        is_active=True
    ).values('id', 'name', 'duration')
    return JsonResponse({'status': 'success', 'courses': list(courses)})

@login_required
def remove_inactive_course_from_students(request, course_id):
    """Remove inactive course from all students and mark them as unassigned"""
    if request.user.user_type != '1':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    
    if request.method == 'POST':
        try:
            course = Courses.objects.get(id=course_id, is_active=False)
            
            # Get all students in this course
            students = Students.objects.filter(course=course)
            student_count = students.count()
            
            if student_count > 0:
                # Remove course from all students
                students.update(course=None)
                
                return JsonResponse({
                    'status': 'success', 
                    'message': f'Course "{course.name}" removed from {student_count} students. Students are now unassigned.',
                    'students_affected': student_count
                })
            else:
                return JsonResponse({
                    'status': 'success', 
                    'message': f'Course "{course.name}" has no students assigned.',
                    'students_affected': 0
                })
                
        except Courses.DoesNotExist:
            return JsonResponse({'status': 'error', 'message': 'Course not found or is active'})
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': str(e)})
    
    return JsonResponse({'status': 'error', 'message': 'Invalid method'})

@csrf_exempt
def public_register_student(request):
    if request.method == 'POST':
        data = json.loads(request.body)
        email = data.get('email')
        password = data.get('password')
        first_name = data.get('first_name')
        last_name = data.get('last_name')
        address = data.get('address')
        course_id = data.get('course')
        gender = data.get('gender')
        mobile_number = data.get('mobile_number')
        
        # Check if email already exists in active users or pending registrations
        if CustomUser.objects.filter(email=email).exists():
            return JsonResponse({'status': 'error', 'message': 'Email already exists'})
        if PendingAccountRegistration.objects.filter(email=email).exists():
            return JsonResponse({'status': 'error', 'message': 'Registration already pending for this email'})
        
        # Create pending registration
        PendingAccountRegistration.objects.create(
            email=email,
            password=password,
            first_name=first_name,
            last_name=last_name,
            address=address,
            account_type='4',  # Student
            course_id_id=course_id,
            gender=gender,
            mobile_number=mobile_number
        )
        return JsonResponse({'status': 'success', 'message': 'Registration submitted successfully. Please wait for HOD approval.'})
    return JsonResponse({'status': 'error', 'message': 'Invalid method'})

@csrf_exempt
def public_register_staff(request):
    if request.method == 'POST':
        data = json.loads(request.body)
        email = data.get('email')
        password = data.get('password')
        first_name = data.get('first_name')
        last_name = data.get('last_name')
        address = data.get('address')
        
        # Check if email already exists in active users or pending registrations
        if CustomUser.objects.filter(email=email).exists():
            return JsonResponse({'status': 'error', 'message': 'Email already exists'})
        if PendingAccountRegistration.objects.filter(email=email).exists():
            return JsonResponse({'status': 'error', 'message': 'Registration already pending for this email'})
        
        # Create pending registration
        PendingAccountRegistration.objects.create(
            email=email,
            password=password,
            first_name=first_name,
            last_name=last_name,
            address=address,
            account_type='3'  # Staff
        )
        return JsonResponse({'status': 'success', 'message': 'Registration submitted successfully. Please wait for HOD approval.'})
    return JsonResponse({'status': 'error', 'message': 'Invalid method'})

@csrf_exempt
def public_students(request):
    students = Students.objects.all().select_related('admin')
    student_list = [
        {
            'id': s.id,
            'admin__first_name': s.admin.first_name,
            'admin__last_name': s.admin.last_name,
            'admin__email': s.admin.email
        } for s in students
    ]
    return JsonResponse({'status': 'success', 'students': student_list})

@login_required
def unassign_student(request, student_id):
    if request.user.user_type != '1':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    try:
        from .models import Staffs, Students
        student = Students.objects.get(id=student_id)
        for staff in Staffs.objects.filter(assigned_students=student):
            staff.assigned_students.remove(student)
        return JsonResponse({'status': 'success'})
    except Students.DoesNotExist:
        return JsonResponse({'status': 'error', 'message': 'Student not found'})

@login_required
def manage_students(request):
    if request.user.user_type != '1':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    from .models import Staffs
    students = Students.objects.all().select_related('admin', 'course')
    student_list = []
    for s in students:
        # Find the staff assigned to this student (if any)
        staff_qs = Staffs.objects.filter(assigned_students=s)
        staff_name = None
        if staff_qs.exists():
            staff = staff_qs.first()
            staff_name = f"{staff.admin.first_name} {staff.admin.last_name}"
        student_list.append({
            'id': s.id,
            'admin__first_name': s.admin.first_name,
            'admin__last_name': s.admin.last_name,
            'admin__email': s.admin.email,
            'course__name': s.course.name,
            'gender': s.gender,
            'session_start': s.session_start,
            'session_end': s.session_end,
            'address': s.address,
            'assigned_staff': staff_name,
        })
    return JsonResponse({'status': 'success', 'students': student_list})

@login_required
def unassign_subject(request, subject_id):
    if request.user.user_type != '1':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    try:
        subject = Subjects.objects.get(id=subject_id)
        subject.staff = None
        subject.save()
        return JsonResponse({'status': 'success'})
    except Subjects.DoesNotExist:
        return JsonResponse({'status': 'error', 'message': 'Subject not found'})

@csrf_exempt
@login_required
def add_subject(request):
    if request.user.user_type != '1':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    if request.method == 'POST':
        data = json.loads(request.body)
        name = data.get('name')
        course_id = data.get('course_id')
        staff_id = data.get('staff_id')
        
        if not name or not course_id:
            return JsonResponse({'status': 'error', 'message': 'Subject name and course are required.'})
        
        try:
            course = Courses.objects.get(id=course_id, is_active=True)
            subject = Subjects.objects.create(name=name, course=course)
            
            # Assign staff if provided
            if staff_id:
                try:
                    staff = Staffs.objects.get(id=staff_id)
                    subject.staff = staff
                    subject.save()
                except Staffs.DoesNotExist:
                    # Continue without staff assignment
                    pass
            
            return JsonResponse({'status': 'success', 'subject_id': subject.id})
        except Courses.DoesNotExist:
            return JsonResponse({'status': 'error', 'message': 'Course not found or is inactive.'})
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': str(e)})
    return JsonResponse({'status': 'error', 'message': 'Invalid method'})

@csrf_exempt
@login_required
def admin_attendance_summary(request):
    if request.user.user_type != '1':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    if request.method == 'POST':
        data = json.loads(request.body)
        course_id = data.get('course_id')
        subject_id = data.get('subject_id')
        date = data.get('date')
        if not (course_id and subject_id and date):
            return JsonResponse({'status': 'error', 'message': 'All fields are required.'})
        try:
            # Get the subject name
            subject = Subjects.objects.get(id=subject_id)
            
            # Get all students in the course
            students = Students.objects.filter(course_id=course_id)
            total_students = students.count()
            student_ids = students.values_list('id', flat=True)
            
            # Get attendance record for the specific subject and date
            try:
                attendance = Attendance.objects.get(subject_id=subject_id, date=date)
                attendance_id = attendance.id
            except Attendance.DoesNotExist:
                # If no attendance record exists for this date, return zero counts
                return JsonResponse({
                    'status': 'success', 
                    'subject_name': subject.name,
                    'total_students': total_students,
                    'total_lectures': 0,
                    'total_lecture_attended_students': 0,
                    'absent_students': 0,
                    'present_percentage': 0.0
                })
            
            # Count present/absent for this specific date
            present_count = AttendanceReport.objects.filter(
                attendance_id=attendance_id,
                student_id__in=student_ids,
                status=True
            ).count()
            absent_count = AttendanceReport.objects.filter(
                attendance_id=attendance_id,
                student_id__in=student_ids,
                status=False
            ).count()
            
            # Calculate percentage
            total_attendance = present_count + absent_count
            present_percentage = (present_count / total_attendance * 100) if total_attendance > 0 else 0
            
            return JsonResponse({
                'status': 'success', 
                'subject_name': subject.name,
                'total_students': total_students,
                'total_lectures': 1,  # 1 lecture per day
                'total_lecture_attended_students': present_count,
                'absent_students': absent_count,
                'present_percentage': round(present_percentage, 2)
            })
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': str(e)})
    return JsonResponse({'status': 'error', 'message': 'Invalid method'})

@login_required
def get_subjects_by_course(request, course_id):
    """Get all subjects for a specific course"""
    if request.user.user_type != '1':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    
    try:
        subjects = Subjects.objects.filter(course_id=course_id).values('id', 'name')
        return JsonResponse({'status': 'success', 'subjects': list(subjects)})
    except Exception as e:
        return JsonResponse({'status': 'error', 'message': str(e)})

@login_required
def get_pending_registrations(request):
    """Get all pending account registrations for HOD approval"""
    if request.user.user_type != '1':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    
    try:
        pending_registrations = PendingAccountRegistration.objects.filter(status='pending')
        registration_list = []
        
        for reg in pending_registrations:
            registration_data = {
                'id': reg.id,
                'email': reg.email,
                'first_name': reg.first_name,
                'last_name': reg.last_name,
                'address': reg.address,
                'account_type': reg.account_type,
                'status': reg.status,  # Add the status field
                'created_at': reg.created_at.strftime('%Y-%m-%d %H:%M:%S'),
            }
            
            # Add student-specific fields if it's a student registration
            if reg.account_type == '4':  # Student
                registration_data.update({
                    'course__name': reg.course_id.name if reg.course_id else 'N/A',
                    'gender': reg.gender or 'N/A',
                    'mobile_number': reg.mobile_number or 'N/A',
                    'session_start': reg.session_start.strftime('%Y-%m-%d') if reg.session_start else 'N/A',
                    'session_end': reg.session_end.strftime('%Y-%m-%d') if reg.session_end else 'N/A',
                })
            
            registration_list.append(registration_data)
        
        return JsonResponse({'status': 'success', 'registrations': registration_list})
    except Exception as e:
        return JsonResponse({'status': 'error', 'message': str(e)})

@login_required
def approve_registration(request, registration_id):
    """Approve a pending account registration"""
    if request.user.user_type != '1':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    
    if request.method != 'POST':
        return JsonResponse({'status': 'error', 'message': 'Invalid method'})
    
    try:
        registration = PendingAccountRegistration.objects.get(id=registration_id, status='pending')
        
        # Generate a unique username based on email local-part
        base_username = (registration.email or '').split('@')[0] or 'user'
        username = base_username
        counter = 1
        while CustomUser.objects.filter(username=username).exists():
            username = f"{base_username}{counter}"
            counter += 1
        
        # Create the actual user account
        user = CustomUser.objects.create_user(
            username=username,
            email=registration.email,
            password=registration.password,
            first_name=registration.first_name,
            last_name=registration.last_name,
            user_type=registration.account_type
        )
        
        # Create the corresponding profile (Student or Staff)
        if registration.account_type == '3':  # Staff
            Staffs.objects.create(admin=user, address=registration.address)
        elif registration.account_type == '4':  # Student
            # Calculate session end based on course duration
            course = registration.course_id
            session_start = date.today()
            session_end = date(session_start.year + course.duration, session_start.month, session_start.day)
            
            Students.objects.create(
                admin=user,
                address=registration.address,
                course=registration.course_id,
                gender=registration.gender,
                mobile_number=registration.mobile_number,
                session_start=session_start,
                session_end=session_end
            )
        
        # Mark registration as approved
        registration.status = 'approved'
        registration.save()
        
        # Save approval history
        from .models import RegistrationApprovalHistory
        RegistrationApprovalHistory.objects.create(
            registration=registration,
            action='approved',
            action_by=request.user
        )
        
        return JsonResponse({
            'status': 'success', 
            'message': 'Account approved successfully',
            'registration_status': 'approved'
        })
    except PendingAccountRegistration.DoesNotExist:
        return JsonResponse({'status': 'error', 'message': 'Registration not found'})
    except Exception as e:
        return JsonResponse({'status': 'error', 'message': str(e)})

@login_required
def reject_registration(request, registration_id):
    """Reject a pending account registration"""
    if request.user.user_type != '1':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    
    if request.method != 'POST':
        return JsonResponse({'status': 'error', 'message': 'Invalid method'})
    
    try:
        registration = PendingAccountRegistration.objects.get(id=registration_id, status='pending')
        registration.status = 'rejected'
        registration.save()
        
        # Save rejection history
        from .models import RegistrationApprovalHistory
        RegistrationApprovalHistory.objects.create(
            registration=registration,
            action='rejected',
            action_by=request.user
        )
        
        return JsonResponse({
            'status': 'success', 
            'message': 'Registration rejected successfully',
            'registration_status': 'rejected'
        })
    except PendingAccountRegistration.DoesNotExist:
        return JsonResponse({'status': 'error', 'message': 'Registration not found'})
    except Exception as e:
        return JsonResponse({'status': 'error', 'message': str(e)})

@login_required
def get_approval_history(request):
    """Get approval/rejection history for HOD dashboard"""
    if request.user.user_type != '1':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    
    try:
        from .models import RegistrationApprovalHistory
        history = RegistrationApprovalHistory.objects.select_related(
            'registration', 'action_by'
        ).order_by('-action_date')[:50]  # Last 50 actions
        
        history_list = []
        for record in history:
            history_data = {
                'id': record.id,
                'registration_id': record.registration.id,
                'email': record.registration.email,
                'first_name': record.registration.first_name,
                'last_name': record.registration.last_name,
                'account_type': record.registration.account_type,
                'action': record.action,
                'action_date': record.action_date.strftime('%Y-%m-%d %H:%M:%S'),
                'action_by': record.action_by.email,
                'notes': record.notes or ''
            }
            history_list.append(history_data)
        
        return JsonResponse({'status': 'success', 'history': history_list})
    except Exception as e:
        return JsonResponse({'status': 'error', 'message': str(e)})

# Student Profile Management
@login_required
def student_profile(request):
    if request.user.user_type != '4':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    
    try:
        student = Students.objects.get(admin=request.user)
        student_data = {
            'id': student.id,
            'admin__first_name': student.admin.first_name,
            'admin__last_name': student.admin.last_name,
            'admin__email': student.admin.email,
            'address': student.address,
            'gender': student.gender,
            'mobile_number': student.mobile_number,
            'course__name': student.course.name,
            'session_start': student.session_start.strftime('%Y-%m-%d'),
            'session_end': student.session_end.strftime('%Y-%m-%d')
        }
        return JsonResponse({'status': 'success', 'student': student_data})
    except Students.DoesNotExist:
        return JsonResponse({'status': 'error', 'message': 'Student profile not found.'})
    except Exception as e:
        return JsonResponse({'status': 'error', 'message': str(e)})

@login_required
def update_student_profile(request):
    if request.user.user_type != '4':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    
    if request.method == 'POST':
        data = json.loads(request.body)
        email = data.get('email')
        address = data.get('address')
        mobile_number = data.get('mobile_number')
        
        if not email or not address:
            return JsonResponse({'status': 'error', 'message': 'Email and address are required.'})
        
        try:
            # Update user email
            request.user.email = email
            request.user.save()
            
            # Update student profile
            student = Students.objects.get(admin=request.user)
            student.address = address
            if mobile_number is not None:
                student.mobile_number = mobile_number
            student.save()
            
            return JsonResponse({'status': 'success', 'message': 'Profile updated successfully.'})
        except Students.DoesNotExist:
            return JsonResponse({'status': 'error', 'message': 'Student profile not found.'})
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': str(e)})
    
    return JsonResponse({'status': 'error', 'message': 'Invalid method'})

# Staff Profile Management
@login_required
def staff_profile(request):
    if request.user.user_type != '3':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    
    try:
        staff = Staffs.objects.get(admin=request.user)
        staff_data = {
            'id': staff.id,
            'admin__first_name': staff.admin.first_name,
            'admin__last_name': staff.admin.last_name,
            'admin__email': staff.admin.email,
            'address': staff.address
        }
        return JsonResponse({'status': 'success', 'staff': staff_data})
    except Staffs.DoesNotExist:
        return JsonResponse({'status': 'error', 'message': 'Staff profile not found.'})
    except Exception as e:
        return JsonResponse({'status': 'error', 'message': str(e)})

@login_required
def update_staff_profile(request):
    if request.user.user_type != '3':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    
    if request.method == 'POST':
        data = json.loads(request.body)
        email = data.get('email')
        address = data.get('address')
        
        if not email or not address:
            return JsonResponse({'status': 'error', 'message': 'Email and address are required.'})
        
        try:
            # Update user email
            request.user.email = email
            request.user.save()
            
            # Update staff address
            staff = Staffs.objects.get(admin=request.user)
            staff.address = address
            staff.save()
            
            return JsonResponse({'status': 'success', 'message': 'Profile updated successfully.'})
        except Staffs.DoesNotExist:
            return JsonResponse({'status': 'error', 'message': 'Staff profile not found.'})
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': str(e)})
    
    return JsonResponse({'status': 'error', 'message': 'Invalid method'})

@login_required
def delete_student(request, student_id):
    if request.user.user_type != '1':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    
    if request.method == 'DELETE':
        try:
            student = Students.objects.get(id=student_id)
            # Delete the associated user account
            user = student.admin
            student.delete()
            user.delete()
            return JsonResponse({'status': 'success', 'message': 'Student deleted successfully.'})
        except Students.DoesNotExist:
            return JsonResponse({'status': 'error', 'message': 'Student not found.'})
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': str(e)})
    
    return JsonResponse({'status': 'error', 'message': 'Invalid method'})

@login_required
def delete_staff(request, staff_id):
    if request.user.user_type != '1':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    
    if request.method == 'DELETE':
        try:
            staff = Staffs.objects.get(id=staff_id)
            # Delete the associated user account
            user = staff.admin
            staff.delete()
            user.delete()
            return JsonResponse({'status': 'success', 'message': 'Staff deleted successfully.'})
        except Staffs.DoesNotExist:
            return JsonResponse({'status': 'error', 'message': 'Staff not found.'})
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': str(e)})
    
    return JsonResponse({'status': 'error', 'message': 'Invalid method'})

@login_required
def get_active_courses(request):
    """Get only active courses for subject creation"""
    if request.user.user_type != '1':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    
    active_courses = Courses.objects.filter(is_active=True).values('id', 'name', 'duration')
    return JsonResponse({'status': 'success', 'courses': list(active_courses)})

@login_required
def get_all_courses_for_subjects(request):
    """Get all courses (including inactive) for subject management"""
    if request.user.user_type != '1':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    
    all_courses = Courses.objects.all().values('id', 'name', 'duration', 'is_active')
    return JsonResponse({'status': 'success', 'courses': list(all_courses)})

# HOD Attendance Management
@login_required
def hod_manage_attendance(request):
    if request.user.user_type != '2':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    
    try:
        hod = HODs.objects.get(admin=request.user)
        course = hod.course
        
        if request.method == 'GET':
            subject_id = request.GET.get('subject_id')
            date = request.GET.get('date')
            
            # Get subjects for the course
            subjects = Subjects.objects.filter(course=course).values('id', 'name')
            
            # Get students for the course
            students = Students.objects.filter(course=course).select_related('admin')
            students_data = []
            for student in students:
                students_data.append({
                    'id': student.id,
                    'admin': {
                        'first_name': student.admin.first_name,
                        'last_name': student.admin.last_name,
                        'email': student.admin.email
                    },
                    'gender': student.gender,
                    'mobile_number': student.mobile_number
                })
            
            attendance_data = []
            if subject_id and date:
                # Get existing attendance records
                attendance_records = AttendanceReport.objects.filter(
                    student__course=course,
                    attendance__subject_id=subject_id,
                    attendance__date=date
                ).select_related('student', 'attendance')
                
                for record in attendance_records:
                    attendance_data.append({
                        'student_id': record.student.id,
                        'status': record.status
                    })
            
            return JsonResponse({
                'status': 'success',
                'subjects': list(subjects),
                'students': students_data,
                'attendance_data': attendance_data
            })
        
        elif request.method == 'POST':
            data = json.loads(request.body)
            subject_id = data.get('subject_id')
            date = data.get('date')
            student_id = data.get('student_id')
            status = data.get('status')
            
            if not all([subject_id, date, student_id, status is not None]):
                return JsonResponse({'status': 'error', 'message': 'All fields are required'})
            
            try:
                subject = Subjects.objects.get(id=subject_id, course=course)
                student = Students.objects.get(id=student_id, course=course)
            except (Subjects.DoesNotExist, Students.DoesNotExist):
                return JsonResponse({'status': 'error', 'message': 'Subject or student not found in your course'})
            
            # Get or create attendance record
            attendance, created = Attendance.objects.get_or_create(
                subject=subject,
                date=date
            )
            
            # Update or create attendance report
            attendance_report, created = AttendanceReport.objects.get_or_create(
                student=student,
                attendance=attendance,
                defaults={'status': status}
            )
            
            if not created:
                attendance_report.status = status
                attendance_report.save()
            
            # Return updated attendance data
            attendance_records = AttendanceReport.objects.filter(
                student__course=course,
                attendance__subject_id=subject_id,
                attendance__date=date
            ).select_related('student', 'attendance')
            
            attendance_data = []
            for record in attendance_records:
                attendance_data.append({
                    'student_id': record.student.id,
                    'status': record.status
                })
            
            return JsonResponse({
                'status': 'success',
                'attendance_data': attendance_data
            })
    
    except HODs.DoesNotExist:
        return JsonResponse({'status': 'error', 'message': 'HOD not found'})

# HOD Results Management
@login_required
def hod_manage_results(request):
    if request.user.user_type != '2':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    
    try:
        hod = HODs.objects.get(admin=request.user)
        course = hod.course
        
        if request.method == 'GET':
            subject_id = request.GET.get('subject_id')
            
            # Get subjects for the course
            subjects = Subjects.objects.filter(course=course).values('id', 'name')
            
            # Get students for the course
            students = Students.objects.filter(course=course).select_related('admin')
            students_data = []
            for student in students:
                students_data.append({
                    'id': student.id,
                    'admin': {
                        'first_name': student.admin.first_name,
                        'last_name': student.admin.last_name,
                        'email': student.admin.email
                    }
                })
            
            # Get results
            results_query = StudentResult.objects.filter(
                student__course=course
            ).select_related('student', 'subject')
            
            if subject_id:
                results_query = results_query.filter(subject_id=subject_id)
            
            results = results_query.values('id', 'student_id', 'subject_id', 'marks')
            
            return JsonResponse({
                'status': 'success',
                'subjects': list(subjects),
                'students': students_data,
                'results': list(results)
            })
        
        elif request.method == 'POST':
            data = json.loads(request.body)
            student_id = data.get('student_id')
            subject_id = data.get('subject_id')
            marks = data.get('marks')
            
            if not all([student_id, subject_id, marks]):
                return JsonResponse({'status': 'error', 'message': 'All fields are required'})
            
            try:
                student = Students.objects.get(id=student_id, course=course)
                subject = Subjects.objects.get(id=subject_id, course=course)
            except (Students.DoesNotExist, Subjects.DoesNotExist):
                return JsonResponse({'status': 'error', 'message': 'Student or subject not found in your course'})
            
            # Check if result already exists
            if StudentResult.objects.filter(student=student, subject=subject).exists():
                return JsonResponse({'status': 'error', 'message': 'Result already exists for this student and subject'})
            
            # Create result
            StudentResult.objects.create(
                student=student,
                subject=subject,
                marks=marks
            )
            
            # Return updated results
            results = StudentResult.objects.filter(
                student__course=course
            ).values('id', 'student_id', 'subject_id', 'marks')
            
            return JsonResponse({
                'status': 'success',
                'results': list(results)
            })
    
    except HODs.DoesNotExist:
        return JsonResponse({'status': 'error', 'message': 'HOD not found'})

@login_required
def hod_manage_result_detail(request, result_id):
    if request.user.user_type != '2':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    
    try:
        hod = HODs.objects.get(admin=request.user)
        course = hod.course
        
        if request.method == 'PUT':
            data = json.loads(request.body)
            marks = data.get('marks')
            
            if marks is None:
                return JsonResponse({'status': 'error', 'message': 'Marks are required'})
            
            try:
                result = StudentResult.objects.get(
                    id=result_id,
                    student__course=course
                )
                result.marks = marks
                result.save()
                
                # Return updated results
                results = StudentResult.objects.filter(
                    student__course=course
                ).values('id', 'student_id', 'subject_id', 'marks')
                
                return JsonResponse({
                    'status': 'success',
                    'results': list(results)
                })
            except StudentResult.DoesNotExist:
                return JsonResponse({'status': 'error', 'message': 'Result not found'})
        
        elif request.method == 'DELETE':
            try:
                result = StudentResult.objects.get(
                    id=result_id,
                    student__course=course
                )
                result.delete()
                
                # Return updated results
                results = StudentResult.objects.filter(
                    student__course=course
                ).values('id', 'student_id', 'subject_id', 'marks')
                
                return JsonResponse({
                    'status': 'success',
                    'results': list(results)
                })
            except StudentResult.DoesNotExist:
                return JsonResponse({'status': 'error', 'message': 'Result not found'})
    
    except HODs.DoesNotExist:
        return JsonResponse({'status': 'error', 'message': 'HOD not found'})

# HOD Leave Management
@login_required
@csrf_exempt
def hod_manage_leaves(request, leave_id=None):
    if request.user.user_type != '2':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    
    try:
        hod = HODs.objects.get(admin=request.user)
        course = hod.course
        
        if request.method == 'GET':
            # Get staff leave applications
            staff_leaves = LeaveReportStaff.objects.filter(
                staff__course=course
            ).select_related('staff__admin')
            staff_leaves_data = []
            for leave in staff_leaves:
                staff_leaves_data.append({
                    'id': leave.id,
                    'date': leave.date,
                    'message': leave.message,
                    'status': leave.status,
                    'staff': {
                        'admin': {
                            'first_name': leave.staff.admin.first_name,
                            'last_name': leave.staff.admin.last_name,
                            'email': leave.staff.admin.email
                        }
                    }
                })
            
            # Get student leave applications (if any)
            student_leaves = []  # Student leaves are typically handled by staff, but HOD can view them
            
            return JsonResponse({
                'status': 'success',
                'staff_leaves': staff_leaves_data,
                'student_leaves': list(student_leaves)
            })
        
        elif request.method == 'POST':
            # Accept leave_id either from path param or JSON body for flexibility
            try:
                data = json.loads(request.body or b"{}")
            except Exception:
                data = {}
            body_leave_id = data.get('leave_id')
            action = data.get('action')  # 'approve' or 'reject'
            leave_type = data.get('leave_type')  # 'staff' or 'student'
            effective_leave_id = leave_id or body_leave_id
            
            if not all([effective_leave_id, action, leave_type]):
                return JsonResponse({'status': 'error', 'message': 'All fields are required'})
            
            try:
                if leave_type == 'staff':
                    leave = LeaveReportStaff.objects.get(
                        id=effective_leave_id,
                        staff__course=course
                    )
                    leave.status = 1 if action == 'approve' else 2
                    leave.approved_by = hod
                    leave.save()
                else:
                    # Handle student leaves if needed
                    return JsonResponse({'status': 'error', 'message': 'Student leave management not implemented'})
                
                # Return updated leave data
                staff_leaves = LeaveReportStaff.objects.filter(
                    staff__course=course
                ).select_related('staff__admin')
                staff_leaves_data = []
                for leave in staff_leaves:
                    staff_leaves_data.append({
                        'id': leave.id,
                        'date': leave.date,
                        'message': leave.message,
                        'status': leave.status,
                        'staff': {
                            'admin': {
                                'first_name': leave.staff.admin.first_name,
                                'last_name': leave.staff.admin.last_name,
                                'email': leave.staff.admin.email
                            }
                        }
                    })
                
                return JsonResponse({
                    'status': 'success',
                    'staff_leaves': staff_leaves_data,
                    'student_leaves': []
                })
            except LeaveReportStaff.DoesNotExist:
                return JsonResponse({'status': 'error', 'message': 'Leave application not found'})
    
    except HODs.DoesNotExist:
        return JsonResponse({'status': 'error', 'message': 'HOD not found'})

# HOD Feedback Management
@login_required
def hod_manage_feedback(request):
    if request.user.user_type != '2':
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'})
    
    try:
        hod = HODs.objects.get(admin=request.user)
        course = hod.course
        
        if request.method == 'GET':
            # Get student feedback
            student_feedback = FeedBackStudent.objects.filter(
                student__course=course
            ).select_related('student__admin', 'subject')
            student_feedback_data = []
            for feedback in student_feedback:
                student_feedback_data.append({
                    'id': feedback.id,
                    'feedback': feedback.feedback,
                    'reply': feedback.reply,
                    'created_at': feedback.created_at,
                    'student': {
                        'admin': {
                            'first_name': feedback.student.admin.first_name,
                            'last_name': feedback.student.admin.last_name,
                            'email': feedback.student.admin.email
                        }
                    },
                    'subject': {
                        'name': feedback.subject.name if feedback.subject else 'No Subject'
                    }
                })
            
            # Get staff feedback
            staff_feedback = FeedBackStaff.objects.filter(
                staff__course=course
            ).select_related('staff__admin')
            staff_feedback_data = []
            for feedback in staff_feedback:
                staff_feedback_data.append({
                    'id': feedback.id,
                    'feedback': feedback.feedback,
                    'reply': feedback.reply,
                    'created_at': feedback.created_at,
                    'staff': {
                        'admin': {
                            'first_name': feedback.staff.admin.first_name,
                            'last_name': feedback.staff.admin.last_name,
                            'email': feedback.staff.admin.email
                        }
                    }
                })
            
            return JsonResponse({
                'status': 'success',
                'student_feedback': student_feedback_data,
                'staff_feedback': staff_feedback_data
            })
        
        elif request.method == 'POST':
            data = json.loads(request.body)
            feedback_id = data.get('feedback_id')
            reply = data.get('reply')
            feedback_type = data.get('feedback_type')  # 'student' or 'staff'
            
            if not all([feedback_id, reply, feedback_type]):
                return JsonResponse({'status': 'error', 'message': 'All fields are required'})
            
            try:
                if feedback_type == 'student':
                    feedback = FeedBackStudent.objects.get(
                        id=feedback_id,
                        student__course=course
                    )
                    feedback.reply = reply
                    feedback.replied_by = hod
                    feedback.save()
                else:
                    feedback = FeedBackStaff.objects.get(
                        id=feedback_id,
                        staff__course=course
                    )
                    feedback.reply = reply
                    feedback.replied_by = hod
                    feedback.save()
                
                # Return updated feedback data
                student_feedback = FeedBackStudent.objects.filter(
                    student__course=course
                ).select_related('student__admin', 'subject')
                student_feedback_data = []
                for feedback in student_feedback:
                    student_feedback_data.append({
                        'id': feedback.id,
                        'feedback': feedback.feedback,
                        'reply': feedback.reply,
                        'created_at': feedback.created_at,
                        'student': {
                            'admin': {
                                'first_name': feedback.student.admin.first_name,
                                'last_name': feedback.student.admin.last_name,
                                'email': feedback.student.admin.email
                            }
                        },
                        'subject': {
                            'name': feedback.subject.name if feedback.subject else 'No Subject'
                        }
                    })
                
                staff_feedback = FeedBackStaff.objects.filter(
                    staff__course=course
                ).select_related('staff__admin')
                staff_feedback_data = []
                for feedback in staff_feedback:
                    staff_feedback_data.append({
                        'id': feedback.id,
                        'feedback': feedback.feedback,
                        'reply': feedback.reply,
                        'created_at': feedback.created_at,
                        'staff': {
                            'admin': {
                                'first_name': feedback.staff.admin.first_name,
                                'last_name': feedback.staff.admin.last_name,
                                'email': feedback.staff.admin.email
                            }
                        }
                    })
                
                return JsonResponse({
                    'status': 'success',
                    'student_feedback': student_feedback_data,
                    'staff_feedback': staff_feedback_data
                })
            except (FeedBackStudent.DoesNotExist, FeedBackStaff.DoesNotExist):
                return JsonResponse({'status': 'error', 'message': 'Feedback not found'})
    
    except HODs.DoesNotExist:
        return JsonResponse({'status': 'error', 'message': 'HOD not found'})
