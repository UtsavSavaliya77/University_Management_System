from django.contrib import admin

# Register your models here.
from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import (
    CustomUser, Courses, Subjects, HODs, Staffs, Students,
    Attendance, AttendanceReport, LeaveReportStaff, 
    FeedBackStudent, FeedBackStaff, StudentResult, 
    PendingAccountRegistration, StaffSubjectAssignment
)

class CustomUserAdmin(UserAdmin):
    list_display = ('username', 'email', 'first_name', 'last_name', 'user_type', 'is_staff')
    fieldsets = UserAdmin.fieldsets + (
        ("Custom Fields", {'fields': ('user_type', 'profile_pic')}),
    )

admin.site.register(CustomUser, CustomUserAdmin)
admin.site.register(Courses)
admin.site.register(Subjects)
admin.site.register(HODs)
admin.site.register(Staffs)
admin.site.register(Students)
admin.site.register(Attendance)
admin.site.register(AttendanceReport)
admin.site.register(LeaveReportStaff)
admin.site.register(FeedBackStudent)
admin.site.register(FeedBackStaff)
admin.site.register(StudentResult)
admin.site.register(PendingAccountRegistration)
admin.site.register(StaffSubjectAssignment)
