
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './components/Home';
import { useState } from 'react';
import StudentLogin from './components/StudentLogin';
import StudentRegister from './components/StudentRegister';
import StaffLogin from './components/StaffLogin';
import StaffRegister from './components/StaffRegister';
import AdminLogin from './components/AdminLogin';
import HODLogin from './components/HODLogin';
import StudentDashboard from './components/StudentDashboard';
import StaffDashboard from './components/StaffDashboard';
import AdminDashboard from './components/AdminDashboard';
import HODDashboard from './components/HODDashboard';
import HODManageCourse from './components/HODManageCourse';
import HODManageStudents from './components/HODManageStudents';
import HODManageSubjects from './components/HODManageSubjects';
import HODManageAttendance from './components/HODManageAttendance';
import HODManageResults from './components/HODManageResults';
import HODManageLeaves from './components/HODManageLeaves';
import HODManageFeedback from './components/HODManageFeedback';
import ManageHODs from './components/ManageHODs';
import AssignStaffToCourses from './components/AssignStaffToCourses';
import ManageStudents from './components/ManageStudents';
import ManageStaff from './components/ManageStaff';
import ManageCourses from './components/ManageCourses';
import ManageSubjects from './components/ManageSubjects';
import ManageAttendance from './components/ManageAttendance';
import ManageResults from './components/ManageResults';
import ManageLeaves from './components/ManageLeaves';
import ManageFeedback from './components/ManageFeedback';
import ManagePendingRegistrations from './components/ManagePendingRegistrations';
import ApprovalHistory from './components/ApprovalHistory';
import StudentFeedback from './components/StudentFeedback';
import StaffFeedback from './components/StaffFeedback';
import StudentLeave from './components/StudentLeave';
import StaffLeave from './components/StaffLeave';
import StudentAttendance from './components/StudentAttendance';
import StudentResults from './components/StudentResults';
import StaffAttendance from './components/StaffAttendance';
import StaffResults from './components/StaffResults';
import axios from 'axios';
import HODManageStaff from './components/HODManageStaff';
import RequireHOD from './components/RequireHOD';
function App() {
  
  return (

    <Router>
      <div className="App">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/student-login" element={<StudentLogin />} />
          <Route path="/student-register" element={<StudentRegister />} />
          <Route path="/staff-login" element={<StaffLogin />} />
          <Route path="/staff-register" element={<StaffRegister />} />
          <Route path="/hod-login" element={<HODLogin />} />
          <Route path="/admin-login" element={<AdminLogin />} />
          
          {/* Student Routes */}
          <Route path="/student-dashboard" element={<StudentDashboard />} />
          <Route path="/student/feedback" element={<StudentFeedback />} />
          <Route path="/student/leave" element={<StudentLeave />} />
          <Route path="/student/attendance" element={<StudentAttendance />} />
          <Route path="/student/results" element={<StudentResults />} />
          
          {/* Staff Routes */}
          <Route path="/staff-dashboard" element={<StaffDashboard />} />
          <Route path="/staff/attendance" element={<StaffAttendance />} />
          <Route path="/staff/feedback" element={<StaffFeedback />} />
          <Route path="/staff/leave" element={<StaffLeave />} />
          <Route path="/staff/results" element={<StaffResults />} />
          
          {/* HOD Routes (Protected) */}
          <Route path="/hod-dashboard" element={<RequireHOD><HODDashboard /></RequireHOD>} />
          {/* Unified manage-* paths for HOD */}
          <Route path="/manage-course" element={<RequireHOD><HODManageCourse /></RequireHOD>} />
          <Route path="/manage-students" element={<RequireHOD><HODManageStudents /></RequireHOD>} />
          <Route path="/manage-subjects" element={<RequireHOD><HODManageSubjects /></RequireHOD>} />
          <Route path="/manage-attendance" element={<RequireHOD><HODManageAttendance /></RequireHOD>} />
          <Route path="/manage-results" element={<RequireHOD><HODManageResults /></RequireHOD>} />
          <Route path="/manage-leaves" element={<RequireHOD><HODManageLeaves /></RequireHOD>} />
          <Route path="/manage-feedback" element={<RequireHOD><HODManageFeedback /></RequireHOD>} />
          <Route path="/manage-staff" element={<RequireHOD><HODManageStaff /></RequireHOD>} />
          
          {/* Admin Routes */}
          <Route path="/admin-dashboard" element={<AdminDashboard />} />
          <Route path="/pending-registrations" element={<ManagePendingRegistrations />} />
          <Route path="/approval-history" element={<ApprovalHistory />} />
          <Route path="/manage-courses" element={<ManageCourses />} />
          <Route path="/manage-hods" element={<ManageHODs />} />
          <Route path="/assign-staff-courses" element={<AssignStaffToCourses />} />
          {/* Note: /manage-* paths are reserved for HOD-protected components */}
        </Routes>
      </div>
    </Router>
  );
}

export default App;


