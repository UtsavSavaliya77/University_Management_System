import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function AssignStaffToCourses() {
  const [staff, setStaff] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = () => {
    fetch('/api/assign_staff_courses/', { credentials: 'include' })
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
          setStaff(data.staff);
          setCourses(data.courses);
        } else {
          navigate('/admin-dashboard');
        }
      })
      .catch(() => navigate('/admin-dashboard'))
      .finally(() => setLoading(false));
  };

  const handleAssignCourse = async (staffId, courseId) => {
    try {
      const response = await fetch('/api/assign_staff_courses/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ staff_id: staffId, course_id: courseId }),
      });

      const data = await response.json();
      if (data.status === 'success') {
        setMessage('Staff assigned to course successfully!');
        fetchData();
      } else {
        setMessage(data.message || 'Failed to assign staff to course');
      }
    } catch (error) {
      setMessage('Error assigning staff to course');
    }
  };

  const handleUnassignCourse = async (staffId) => {
    if (!window.confirm('Are you sure you want to unassign this staff from their course?')) {
      return;
    }

    try {
      const response = await fetch('/api/assign_staff_courses/', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ staff_id: staffId }),
      });

      const data = await response.json();
      if (data.status === 'success') {
        setMessage('Staff unassigned from course successfully!');
        fetchData();
      } else {
        setMessage(data.message || 'Failed to unassign staff from course');
      }
    } catch (error) {
      setMessage('Error unassigning staff from course');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading staff and courses...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Navbar */}
      <nav className="bg-green-800 p-6 text-white shadow-lg">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-3xl font-bold">Assign Staff to Courses</h1>
          <button
            onClick={() => navigate('/admin-dashboard')}
            className="bg-green-700 hover:bg-green-900 px-6 py-3 rounded-lg transition-colors font-semibold shadow-md"
          >
            ← Back to Dashboard
          </button>
        </div>
      </nav>
      {/* Action buttons below navbar if any */}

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

        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Staff-Course Assignments</h2>
            <p className="text-sm text-gray-600">
              Assign staff members to specific courses. Staff can only be assigned to one course at a time.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Staff Member
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Current Course
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {staff.map(staffMember => (
                  <tr key={staffMember.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                            <span className="text-green-600 font-medium">
                              {staffMember.admin.first_name[0]}{staffMember.admin.last_name[0]}
                            </span>
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {staffMember.admin.first_name} {staffMember.admin.last_name}
                          </div>
                          <div className="text-sm text-gray-500">
                            {staffMember.address}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {staffMember.admin.email}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {staffMember.course ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          {staffMember.course.name} ({staffMember.course.duration} years)
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                          Not Assigned
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        {staffMember.course ? (
                          <button
                            onClick={() => handleUnassignCourse(staffMember.id)}
                            className="text-red-600 hover:text-red-900"
                          >
                            Unassign
                          </button>
                        ) : (
                          <select
                            onChange={(e) => {
                              if (e.target.value) {
                                handleAssignCourse(staffMember.id, e.target.value);
                              }
                            }}
                            className="text-sm border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                            defaultValue=""
                          >
                            <option value="">Assign to course...</option>
                            {courses.map(course => (
                              <option key={course.id} value={course.id}>
                                {course.name} ({course.duration} years)
                              </option>
                            ))}
                          </select>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {staff.length === 0 && (
            <div className="text-center py-12">
              <div className="text-gray-400 text-6xl mb-4">👨‍🏫</div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Staff Found</h3>
              <p className="text-gray-600">No staff members are available for assignment.</p>
            </div>
          )}
        </div>

        {/* Assignment Statistics */}
        <div className="mt-8 bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Assignment Statistics</h3>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{staff.length}</div>
                <div className="text-sm text-gray-600">Total Staff</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {staff.filter(s => s.course).length}
                </div>
                <div className="text-sm text-gray-600">Assigned Staff</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-600">
                  {staff.filter(s => !s.course).length}
                </div>
                <div className="text-sm text-gray-600">Unassigned Staff</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">{courses.length}</div>
                <div className="text-sm text-gray-600">Available Courses</div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

export default AssignStaffToCourses;
