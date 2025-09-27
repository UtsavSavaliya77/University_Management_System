import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// CSRF helper to read csrftoken cookie
function getCSRFToken() {
  const match = document.cookie.match(/(^|; )csrftoken=([^;]+)/);
  return match ? decodeURIComponent(match[2]) : '';
}

function ManageLeave() {
  const [studentLeaves, setStudentLeaves] = useState([]);
  const [staffLeaves, setStaffLeaves] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetch('/api/admin_manage_leave/', { credentials: 'include' })
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
          setStudentLeaves(data.student_leaves);
          setStaffLeaves(data.staff_leaves);
        } else {
          navigate('/');
        }
      });
  }, [navigate]);

  const handleApprove = async (leaveId, type) => {
    const url = type === 'student' ? `/api/admin_approve_leave_student/${leaveId}/` : `/api/admin_approve_leave_staff/${leaveId}/`;
    await fetch(url, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'X-CSRFToken': getCSRFToken(),
      },
    });
    if (type === 'student') {
      setStudentLeaves(studentLeaves.map(leave => 
        leave.id === leaveId ? { ...leave, status: 1 } : leave
      ));
    } else {
      setStaffLeaves(staffLeaves.map(leave => 
        leave.id === leaveId ? { ...leave, status: 1 } : leave
      ));
    }
  };

  const handleReject = async (leaveId, type) => {
    const url = type === 'student' ? `/api/admin_reject_leave_student/${leaveId}/` : `/api/admin_reject_leave_staff/${leaveId}/`;
    await fetch(url, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'X-CSRFToken': getCSRFToken(),
      },
    });
    if (type === 'student') {
      setStudentLeaves(studentLeaves.map(leave => 
        leave.id === leaveId ? { ...leave, status: 2 } : leave
      ));
    } else {
      setStaffLeaves(staffLeaves.map(leave => 
        leave.id === leaveId ? { ...leave, status: 2 } : leave
      ));
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <nav className="bg-green-800 p-6 text-white shadow-lg">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-3xl font-bold">Manage Leave</h1>
          <button 
            onClick={() => navigate('/admin-dashboard')} 
            className="bg-green-700 hover:bg-green-900 px-6 py-3 rounded-lg transition-colors font-semibold shadow-md"
          >
            ← Back to Dashboard
          </button>
        </div>
      </nav>
      <main className="flex-1 container mx-auto px-6 py-10">
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Leave Request Management</h2>
          <p className="text-gray-600">Review and manage student and staff leave applications</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Student Leave Requests */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4 text-center">Student Leave Requests</h3>
            {studentLeaves.length === 0 ? (
              <div className="text-center py-8">
                <div className="text-4xl mb-2">📚</div>
                <p className="text-gray-600">No student leave requests</p>
              </div>
            ) : (
              <ul className="space-y-3">
                {studentLeaves.map(leave => (
                  <li key={leave.id} className="bg-red-300 bg-opacity-20 p-4 rounded-lg border border-gray-200 shadow-sm">
                    <div className="flex justify-between items-start">
                      <span className="font-semibold text-gray-900">
                        {leave.student__admin__first_name} {leave.student__admin__last_name}
                      </span>
                      <span className="text-sm text-gray-600">{leave.student__admin__email}</span>
                    </div>
                    <div className="text-sm text-gray-700 mb-2">
                      <strong>Reason:</strong> {leave.reason}
                    </div>
                    <div className="text-sm text-gray-700 mb-3">
                      <strong>Duration:</strong> {leave.start_date} to {leave.end_date}
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleApprove(leave.id, 'student')}
                        className="bg-green-500 text-white px-3 py-1 rounded-lg hover:bg-green-600 transition-colors text-sm font-medium"
                      >
                        ✅ Approve
                      </button>
                      <button
                        onClick={() => handleReject(leave.id, 'student')}
                        className="bg-red-500 text-white px-3 py-1 rounded-lg hover:bg-red-600 transition-colors text-sm font-medium"
                      >
                        ❌ Reject
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Staff Leave Requests */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4 text-center">Staff Leave Requests</h3>
            {staffLeaves.length === 0 ? (
              <div className="text-center py-8">
                <div className="text-4xl mb-2">👨‍🏫</div>
                <p className="text-gray-600">No staff leave requests</p>
              </div>
            ) : (
              <ul className="space-y-3">
                {staffLeaves.map(leave => (
                  <li key={leave.id} className="bg-red-300 bg-opacity-20 p-4 rounded-lg border border-gray-200 shadow-sm">
                    <div className="flex justify-between items-start">
                      <span className="font-semibold text-gray-900">
                        {leave.staff__admin__first_name} {leave.staff__admin__last_name}
                      </span>
                      <span className="text-sm text-gray-600">{leave.staff__admin__email}</span>
                    </div>
                    <div className="text-sm text-gray-700 mb-2">
                      <strong>Reason:</strong> {leave.reason}
                    </div>
                    <div className="text-sm text-gray-700 mb-3">
                      <strong>Duration:</strong> {leave.start_date} to {leave.end_date}
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleApprove(leave.id, 'staff')}
                        className="bg-green-500 text-white px-3 py-1 rounded-lg hover:bg-green-600 transition-colors text-sm font-medium"
                      >
                        ✅ Approve
                      </button>
                      <button
                        onClick={() => handleReject(leave.id, 'staff')}
                        className="bg-red-500 text-white px-3 py-1 rounded-lg hover:bg-red-600 transition-colors text-sm font-medium"
                      >
                        ❌ Reject
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default ManageLeave;
