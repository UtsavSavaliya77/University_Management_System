import React, { useState, useEffect } from 'react';
import { UserGroupIcon } from '@heroicons/react/24/outline';
import { useNavigate } from 'react-router-dom';

function ManageStudents() {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = () => {
    setLoading(true);
    setError('');
    fetch('/api/hod_manage_students/', { credentials: 'include' })
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
          // Normalize HOD response shape to current UI expectations
          const normalized = (data.students || []).map((s) => ({
            id: s.id,
            admin__first_name: s.admin?.first_name || '',
            admin__last_name: s.admin?.last_name || '',
            admin__email: s.admin?.email || '',
            address: s.address || '',
            session_start: s.session_start || '',
            session_end: s.session_end || '',
            // Course name may not be present in HOD response; keep blank to preserve table
            course__name: s.course?.name || '',
          }));
          setStudents(normalized);
        } else {
          setError(data.message || 'Failed to load students.');
        }
        setLoading(false);
      })
      .catch(() => {
        setError('Failed to load students.');
        setLoading(false);
      });
  };

  const openDeleteModal = (student) => {
    setSelectedStudent(student);
    setDeleteModalOpen(true);
  };

  const handleDelete = async () => {
    if (!selectedStudent) return;
    setError('');
    try {
      const res = await fetch(`/api/hod_delete_student/${selectedStudent.id}/`, {
        method: 'DELETE',
        credentials: 'include',
      });
      const data = await res.json();
      if (data.status === 'success') {
        setStudents((prev) => prev.filter((s) => s.id !== selectedStudent.id));
        setSuccess('Student deleted successfully.');
      } else {
        setError(data.message || 'Failed to delete student.');
      }
    } catch (e) {
      setError('Failed to delete student.');
    } finally {
      setDeleteModalOpen(false);
      setSelectedStudent(null);
      setTimeout(() => setSuccess(''), 3000);
    }
  };

  if (loading) {
    return (
              <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-600 mx-auto mb-4"></div>
          <p className="text-gray-700">Loading students...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <nav className="bg-rose-700 p-6 text-white shadow-lg">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-3xl font-bold">Manage Students</h1>
          <button 
            onClick={() => navigate('/hod-dashboard')} 
            className="bg-rose-600 hover:bg-rose-800 px-6 py-3 rounded-lg transition-colors font-semibold shadow-md"
          >
            ← Back to Dashboard
          </button>
        </div>
      </nav>
      
      <main className="flex-1 container mx-auto px-6 py-10">
        {error && <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-lg mb-6 text-center">{error}</div>}
        {success && <div className="bg-green-50 border border-green-200 text-green-700 px-6 py-4 rounded-lg mb-6 text-center">{success}</div>}
        
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Student Management</h2>
          <p className="text-gray-600">View and manage existing student records</p>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <h3 className="text-xl font-bold text-gray-800">Student Records</h3>
          <div className="flex items-center gap-2 mt-2">
            <UserGroupIcon className="h-6 w-6 text-gray-600" />
            <span className="text-gray-700 font-medium">{students.length} Students</span>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Student</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Contact</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Course</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Session</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {students.map((student) => (
                  <tr key={student.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <div className="h-10 w-10 rounded-full bg-rose-300 bg-opacity-20 flex items-center justify-center">
                          <span className="text-gray-700 font-semibold text-sm">
                            {student.admin__first_name?.[0]}{student.admin__last_name?.[0]}
                          </span>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {student.admin__first_name} {student.admin__last_name}
                          </div>
                          <div className="text-sm text-gray-500">ID: {student.id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">{student.admin__email}</div>
                      <div className="text-sm text-gray-500">{student.address}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{student.course__name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                      {student.session_start} - {student.session_end}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => openDeleteModal(student)}
                        className="bg-rose-600 hover:bg-rose-700 text-white px-3 py-1 rounded-lg shadow"
                        title="Delete student"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {deleteModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Confirm Deletion</h3>
            <p className="text-gray-700 mb-6">
              Are you sure you want to delete student
              {" "}
              <span className="font-semibold">
                {selectedStudent?.admin__first_name} {selectedStudent?.admin__last_name}
              </span>
              ? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => { setDeleteModalOpen(false); setSelectedStudent(null); }}
                className="px-4 py-2 rounded-md border border-gray-300 text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 rounded-md bg-rose-600 hover:bg-rose-700 text-white"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ManageStudents;
