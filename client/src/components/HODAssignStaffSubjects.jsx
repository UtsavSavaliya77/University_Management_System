import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function HODAssignStaffSubjects() {
  const [staff, setStaff] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetch('/api/hod_assign_staff_subject/', { credentials: 'include' })
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
          setStaff(data.staff);
          setSubjects(data.subjects);
          setAssignments(data.assignments);
        } else {
          navigate('/hod-dashboard');
        }
      })
      .catch(() => navigate('/hod-dashboard'))
      .finally(() => setLoading(false));
  }, [navigate]);

  const handleAssign = async (staffId, subjectId) => {
    try {
      const response = await fetch('/api/hod_assign_staff_subject/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ staff_id: staffId, subject_id: subjectId }),
      });

      const data = await response.json();
      if (data.status === 'success') {
        setMessage('✅ Staff assigned to subject successfully!');
        setAssignments(data.assignments);
        // Clear message after 3 seconds
        setTimeout(() => setMessage(''), 3000);
      } else {
        setMessage(`❌ ${data.message || 'Failed to assign staff'}`);
        // Clear error message after 5 seconds
        setTimeout(() => setMessage(''), 5000);
      }
    } catch (error) {
      setMessage('❌ Error assigning staff to subject');
      setTimeout(() => setMessage(''), 5000);
    }
  };

  const handleUnassign = async (staffId, subjectId) => {
    try {
      const response = await fetch('/api/hod_assign_staff_subject/', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ staff_id: staffId, subject_id: subjectId }),
      });

      const data = await response.json();
      if (data.status === 'success') {
        setMessage('✅ Staff unassigned from subject successfully!');
        setAssignments(data.assignments);
        // Clear message after 3 seconds
        setTimeout(() => setMessage(''), 3000);
      } else {
        setMessage(`❌ ${data.message || 'Failed to unassign staff'}`);
        // Clear error message after 5 seconds
        setTimeout(() => setMessage(''), 5000);
      }
    } catch (error) {
      setMessage('❌ Error unassigning staff from subject');
      setTimeout(() => setMessage(''), 5000);
    }
  };

  const isAssigned = (staffId, subjectId) => {
    return assignments.some(assignment => 
      assignment.staff_id === staffId && assignment.subject_id === subjectId
    );
  };

  const getSubjectAssignment = (subjectId) => {
    return assignments.find(assignment => assignment.subject_id === subjectId);
  };

  const isSubjectAssignedToOther = (staffId, subjectId) => {
    const assignment = getSubjectAssignment(subjectId);
    return assignment && assignment.staff_id !== staffId;
  };

  const getAssignedStaffName = (subjectId) => {
    const assignment = getSubjectAssignment(subjectId);
    if (assignment) {
      const assignedStaff = staff.find(s => s.id === assignment.staff_id);
      return assignedStaff ? `${assignedStaff.admin.first_name} ${assignedStaff.admin.last_name}` : 'Unknown';
    }
    return null;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading staff and subjects...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-rose-800 shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div>
              <h1 className="text-2xl font-bold text-white">Assign Staff to Subjects</h1>
              <p className="text-sm text-rose-200">Manage staff-subject assignments for your course</p>
            </div>
            <button
              onClick={() => navigate('/hod-dashboard')}
              className="text-white hover:text-rose-200 px-4 py-2 rounded-lg bg-rose-700 hover:bg-rose-600 transition-colors"
            >
              ← Back to Dashboard
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {message && (
          <div className={`mb-6 p-4 rounded-md ${
            message.includes('successfully') 
              ? 'bg-green-50 text-green-800 border border-green-200' 
              : 'bg-red-50 text-red-800 border border-red-200'
          }`}>
            {message}
          </div>
        )}

        {/* Quick Assignment Section */}
        {subjects.filter(subject => !getSubjectAssignment(subject.id)).length > 0 && (
          <div className="mb-6 bg-blue-50 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-medium text-blue-900">Quick Assignment</h3>
                <p className="text-sm text-blue-700">Quickly assign available subjects to staff members</p>
              </div>
              <div className="text-sm text-blue-600">
                {subjects.filter(subject => !getSubjectAssignment(subject.id)).length} subjects need assignment
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {subjects.filter(subject => !getSubjectAssignment(subject.id)).map(subject => (
                <div key={subject.id} className="bg-white rounded-lg p-4 border border-blue-200">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium text-gray-900">{subject.name}</h4>
                    <span className="text-xs text-orange-600 font-medium">Unassigned</span>
                  </div>
                  <div className="space-y-2">
                    {staff.map(staffMember => (
                      <button
                        key={staffMember.id}
                        onClick={() => handleAssign(staffMember.id, subject.id)}
                        className="w-full text-left px-3 py-2 text-sm bg-blue-100 hover:bg-blue-200 text-blue-800 rounded-md transition-colors"
                      >
                        Assign to {staffMember.admin.first_name} {staffMember.admin.last_name}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Staff-Subject Assignments</h2>
                <p className="text-sm text-gray-600">
                  Assign course staff to specific subjects. Each subject can only be assigned to one staff member.
                </p>
              </div>
              <div className="text-sm text-gray-500">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                  {subjects.filter(subject => !getSubjectAssignment(subject.id)).length} subjects available
                </span>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Staff Member
                  </th>
                  {subjects.map(subject => (
                    <th key={subject.id} className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {subject.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {staff.map(staffMember => (
                  <tr key={staffMember.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center">
                            <span className="text-indigo-600 font-medium">
                              {staffMember.admin.first_name[0]}{staffMember.admin.last_name[0]}
                            </span>
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {staffMember.admin.first_name} {staffMember.admin.last_name}
                          </div>
                          <div className="text-sm text-gray-500">
                            {staffMember.admin.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    {subjects.map(subject => {
                      const assigned = isAssigned(staffMember.id, subject.id);
                      const assignedToOther = isSubjectAssignedToOther(staffMember.id, subject.id);
                      const assignedStaffName = getAssignedStaffName(subject.id);
                      
                      return (
                        <td key={subject.id} className="px-6 py-4 whitespace-nowrap text-center">
                          {assigned ? (
                            <div className="space-y-2">
                              <button
                                onClick={() => handleUnassign(staffMember.id, subject.id)}
                                className="inline-flex items-center px-3 py-1 border border-transparent text-sm leading-4 font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 bg-red-100 text-red-800 hover:bg-red-200 focus:ring-red-500"
                              >
                                Unassign
                              </button>
                              <div className="text-xs text-green-600 font-medium">✓ Assigned</div>
                            </div>
                          ) : assignedToOther ? (
                            <div className="space-y-2">
                              <button
                                disabled
                                className="inline-flex items-center px-3 py-1 border border-transparent text-sm leading-4 font-medium rounded-md bg-gray-100 text-gray-400 cursor-not-allowed"
                              >
                                Assign
                              </button>
                              <div className="text-xs text-red-600">
                                Assigned to {assignedStaffName}
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-2">
                              <button
                                onClick={() => handleAssign(staffMember.id, subject.id)}
                                className="inline-flex items-center px-3 py-1 border border-transparent text-sm leading-4 font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 bg-green-100 text-green-800 hover:bg-green-200 focus:ring-green-500"
                              >
                                Assign
                              </button>
                              <div className="text-xs text-gray-500">Available</div>
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {staff.length === 0 && (
            <div className="text-center py-12">
              <div className="text-gray-400 text-6xl mb-4">👨‍🏫</div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Staff Available</h3>
              <p className="text-gray-600">No staff members have been assigned to your course yet.</p>
            </div>
          )}

          {subjects.length === 0 && (
            <div className="text-center py-12">
              <div className="text-gray-400 text-6xl mb-4">📖</div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Subjects Available</h3>
              <p className="text-gray-600">No subjects have been created for your course yet.</p>
            </div>
          )}
        </div>

        {/* Assignment Summary */}
        <div className="mt-8 bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Assignment Summary</h3>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-indigo-600">{staff.length}</div>
                <div className="text-sm text-gray-600">Total Staff</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{subjects.length}</div>
                <div className="text-sm text-gray-600">Total Subjects</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">{assignments.length}</div>
                <div className="text-sm text-gray-600">Assigned Subjects</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">{subjects.length - assignments.length}</div>
                <div className="text-sm text-gray-600">Available Subjects</div>
              </div>
            </div>
          </div>
        </div>

        {/* Subject Assignment Status */}
        <div className="mt-8 bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Subject Assignment Status</h3>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="text-md font-medium text-gray-900 mb-3">Assigned Subjects</h4>
                {subjects.length > 0 ? (
                  <div className="space-y-2">
                    {subjects.map(subject => {
                      const assignment = getSubjectAssignment(subject.id);
                      const assignedStaff = assignment ? staff.find(s => s.id === assignment.staff_id) : null;
                      
                      return (
                        <div key={subject.id} className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                          <div>
                            <div className="font-medium text-green-900">{subject.name}</div>
                            {assignedStaff && (
                              <div className="text-sm text-green-700">
                                Assigned to: {assignedStaff.admin.first_name} {assignedStaff.admin.last_name}
                              </div>
                            )}
                          </div>
                          <div className="text-green-600">✓</div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-gray-500">No subjects available</p>
                )}
              </div>
              
              <div>
                <h4 className="text-md font-medium text-gray-900 mb-3">Available Subjects</h4>
                {subjects.length > 0 ? (
                  <div className="space-y-2">
                    {subjects.filter(subject => !getSubjectAssignment(subject.id)).map(subject => (
                      <div key={subject.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="font-medium text-gray-900">{subject.name}</div>
                        <div className="text-gray-500">Available for assignment</div>
                      </div>
                    ))}
                    {subjects.filter(subject => !getSubjectAssignment(subject.id)).length === 0 && (
                      <p className="text-gray-500">All subjects are assigned</p>
                    )}
                  </div>
                ) : (
                  <p className="text-gray-500">No subjects available</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default HODAssignStaffSubjects;
