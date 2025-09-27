
from django.db import models
from django.contrib.auth.models import AbstractUser
from datetime import date
from django.conf import settings
from django.core.validators import MinValueValidator, MaxValueValidator

class CustomUser(AbstractUser):
    USER_TYPES = (
        ('1', 'Admin'),
        ('2', 'HOD'),
        ('3', 'Staff'),
        ('4', 'Student'),
    )
    user_type = models.CharField(max_length=10, choices=USER_TYPES, default='1')
    profile_pic = models.ImageField(upload_to='profile_pics', blank=True)

class Courses(models.Model):
    name = models.CharField(max_length=100)
    duration = models.IntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)],
        help_text="Duration in years (1-5)",
        default=4
    )
    is_active = models.BooleanField(default=True, help_text="Whether the course is active")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return self.name

# HOD Model - One-to-One with Course
class HODs(models.Model):
    admin = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, limit_choices_to={'user_type': '2'})
    course = models.OneToOneField(Courses, on_delete=models.CASCADE, related_name='hod')
    address = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = 'HOD'
        verbose_name_plural = 'HODs'
    
    def __str__(self):
        return f"{self.admin.first_name} {self.admin.last_name} - {self.course.name}"

class Subjects(models.Model):
    name = models.CharField(max_length=100)
    course = models.ForeignKey(Courses, on_delete=models.CASCADE)
    is_active = models.BooleanField(default=True, help_text="Whether the subject is active")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"{self.name} - {self.course.name}"

class StaffSubjectAssignment(models.Model):
    staff = models.ForeignKey('Staffs', on_delete=models.CASCADE)
    subject = models.ForeignKey(Subjects, on_delete=models.CASCADE)
    assigned_by = models.ForeignKey('HODs', on_delete=models.CASCADE, help_text="HOD who made the assignment", null=True, blank=True)
    assigned_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        unique_together = ['staff', 'subject']
        verbose_name = 'Staff Subject Assignment'
        verbose_name_plural = 'Staff Subject Assignments'
    
    def __str__(self):
        return f"{self.staff.admin.first_name} {self.staff.admin.last_name} - {self.subject.name}"

class Staffs(models.Model):
    admin = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, limit_choices_to={'user_type': '3'})
    course = models.ForeignKey(Courses, on_delete=models.CASCADE, help_text="Staff assigned to course by Admin", null=True, blank=True)
    address = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"{self.admin.first_name} {self.admin.last_name} - {self.course.name}"

class Students(models.Model):
    admin = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, limit_choices_to={'user_type': '4'})
    course = models.ForeignKey(Courses, on_delete=models.CASCADE)
    session_start = models.DateField(default=date.today)
    session_end = models.DateField(default=date.today)
    address = models.TextField()
    gender = models.CharField(max_length=10)
    mobile_number = models.CharField(max_length=15, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"{self.admin.first_name} {self.admin.last_name} - {self.course.name}"

class Attendance(models.Model):
    subject = models.ForeignKey(Subjects, on_delete=models.CASCADE)
    date = models.DateField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

class AttendanceReport(models.Model):
    student = models.ForeignKey(Students, on_delete=models.CASCADE)
    attendance = models.ForeignKey(Attendance, on_delete=models.CASCADE)
    status = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

class LeaveReportStaff(models.Model):
    staff = models.ForeignKey(Staffs, on_delete=models.CASCADE)
    date = models.CharField(max_length=60)
    message = models.TextField()
    status = models.SmallIntegerField(default=0)  # 0=Pending, 1=Approved, 2=Rejected
    approved_by = models.ForeignKey('HODs', on_delete=models.CASCADE, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"{self.staff.admin.first_name} {self.staff.admin.last_name} - {self.date}"

class FeedBackStudent(models.Model):
    student = models.ForeignKey(Students, on_delete=models.CASCADE)
    subject = models.ForeignKey(Subjects, on_delete=models.CASCADE, help_text="Subject-specific feedback", null=True, blank=True)
    feedback = models.TextField()
    reply = models.TextField(blank=True)
    replied_by = models.ForeignKey('HODs', on_delete=models.CASCADE, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        subject_name = self.subject.name if self.subject else "No Subject"
        return f"{self.student.admin.first_name} {self.student.admin.last_name} - {subject_name}"

class FeedBackStaff(models.Model):
    staff = models.ForeignKey(Staffs, on_delete=models.CASCADE)
    feedback = models.TextField()
    reply = models.TextField(blank=True)
    replied_by = models.ForeignKey('HODs', on_delete=models.CASCADE, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

class StudentResult(models.Model):
    student = models.ForeignKey(Students, on_delete=models.CASCADE)
    subject = models.ForeignKey(Subjects, on_delete=models.CASCADE)
    marks = models.FloatField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

class PendingAccountRegistration(models.Model):
    ACCOUNT_TYPES = (
        ('3', 'Staff'),
        ('4', 'Student'),
    )
    STATUS_CHOICES = (
        ('pending', 'Pending'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
    )
    
    email = models.EmailField(unique=True)
    password = models.CharField(max_length=128)
    first_name = models.CharField(max_length=30)
    last_name = models.CharField(max_length=30)
    address = models.TextField()
    account_type = models.CharField(max_length=10, choices=ACCOUNT_TYPES)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    
    # Additional fields for students
    course_id = models.ForeignKey(Courses, on_delete=models.CASCADE, null=True, blank=True)
    gender = models.CharField(max_length=10, null=True, blank=True)
    mobile_number = models.CharField(max_length=15, null=True, blank=True)
    session_start = models.DateField(null=True, blank=True)
    session_end = models.DateField(null=True, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']

class RegistrationApprovalHistory(models.Model):
    """Track history of registration approvals and rejections by HOD"""
    ACTION_CHOICES = (
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
    )
    
    registration = models.ForeignKey(PendingAccountRegistration, on_delete=models.CASCADE)
    action = models.CharField(max_length=20, choices=ACTION_CHOICES)
    action_by = models.ForeignKey(CustomUser, on_delete=models.CASCADE, limit_choices_to={'user_type': '1'}, help_text="Admin who approved/rejected")
    action_date = models.DateTimeField(auto_now_add=True)
    notes = models.TextField(blank=True, null=True)
    
    class Meta:
        ordering = ['-action_date']
        verbose_name = 'Registration Approval History'
        verbose_name_plural = 'Registration Approval Histories'
    
    def __str__(self):
        return f"{self.registration.email} - {self.action} by {self.action_by.email} on {self.action_date}"
