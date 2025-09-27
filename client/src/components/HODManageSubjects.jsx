import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function HODManageSubjects() {
  const navigate = useNavigate();
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);

  // Modal states to match Admin ManageSubjects interactions
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [subjectToDelete, setSubjectToDelete] = useState(null);

  // Forms
  const [editForm, setEditForm] = useState({ name: '' });
  const [addForm, setAddForm] = useState({ name: '' });

  // For displaying assigned staff in the table (read-only)
  const [assignedStaffBySubject, setAssignedStaffBySubject] = useState({}); // { [subject_id]: 'First Last' }

  useEffect(() => {
    fetchSubjects();
    fetchAssignmentsForDisplay();
  }, []);

  const fetchSubjects = () => {
    setLoading(true);
    setError('');
    fetch('/api/hod_manage_subjects/', { credentials: 'include' })
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
          setSubjects(data.subjects);
        } else {
          setError(data.message || 'Failed to load subjects.');
        }
        setLoading(false);
      })
      .catch(() => {
        setError('Failed to load subjects.');
        setLoading(false);
      });
  };

  const fetchAssignmentsForDisplay = async () => {
    try {
      const res = await fetch('/api/hod_assign_staff_subject/', { credentials: 'include' });
      const data = await res.json();
      if (data.status === 'success') {
        const staffMap = new Map();
        (data.staff || []).forEach(s => {
          staffMap.set(s.id, `${s.admin.first_name || ''} ${s.admin.last_name || ''}`.trim());
        });
        const subjToStaff = {};
        (data.assignments || []).forEach(a => {
          const fullname = staffMap.get(a.staff_id);
          if (fullname) subjToStaff[a.subject_id] = fullname;
        });
        setAssignedStaffBySubject(subjToStaff);
      }
    } catch (e) {
      // ignore display-only errors
    }
  };

  const openAddModal = () => {
    setAddForm({ name: '' });
    setError('');
    setAddModalOpen(true);
  };

  const handleAddChange = (e) => {
    setAddForm({ ...addForm, [e.target.name]: e.target.value });
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const response = await fetch('/api/hod_manage_subjects/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ name: addForm.name }),
      });
      const data = await response.json();
      if (data.status === 'success') {
        setAddModalOpen(false);
        fetchSubjects();
        fetchAssignmentsForDisplay();
        setSuccess('Subject added successfully!');
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(data.message || 'Failed to add subject.');
      }
    } catch (err) {
      setError('Failed to add subject.');
    }
    setSaving(false);
  };

  const openEditModal = (subject) => {
    setSelectedSubject(subject);
    setEditForm({ name: subject.name });
    setError('');
    setEditModalOpen(true);
  };

  const handleEditChange = (e) => {
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const response = await fetch('/api/hod_manage_subjects/', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ id: selectedSubject.id, name: editForm.name }),
      });
      const data = await response.json();
      if (data.status === 'success') {
        setEditModalOpen(false);
        fetchSubjects();
        fetchAssignmentsForDisplay();
        setSuccess('Subject updated successfully!');
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(data.message || 'Failed to update subject.');
      }
    } catch (err) {
      setError('Failed to update subject.');
    }
    setSaving(false);
  };

  const openDeleteModal = (subject) => {
    setSelectedSubject(subject);
    setSubjectToDelete(subject);
    setDeleteModalOpen(true);
  };

  const handleDelete = async () => {
    setSaving(true);
    setError('');
    try {
      const response = await fetch('/api/hod_manage_subjects/', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ id: selectedSubject.id }),
      });
      const data = await response.json();
      if (data.status === 'success') {
        setDeleteModalOpen(false);
        fetchSubjects();
        fetchAssignmentsForDisplay();
        setSuccess('Subject deleted successfully!');
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(data.message || 'Failed to delete subject.');
      }
    } catch (err) {
      setError('Failed to delete subject.');
    }
    setSaving(false);
  };

  // Staff assignments have been moved to HODManageStaff

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading subjects...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header (match generic layout but green navbar for HOD) */}
      <nav className="bg-rose-800 p-6 text-white shadow-lg">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-3xl font-bold">Manage Subjects</h1>
          <button
            onClick={() => navigate('/hod-dashboard')}
            className="bg-rose-700 hover:bg-rose-900 px-6 py-3 rounded-lg transition-colors font-semibold shadow-md"
          >
            ← Back to Dashboard
          </button>
        </div>
      </nav>
      <main className="flex-1 container mx-auto px-6 py-10">
        <div className="py-2 mt-4">
          {error && (
            <div className="mb-6 p-4 rounded-md bg-red-50 text-red-800 border border-red-200 text-center">
              {error}
            </div>
          )}
          {success && (
            <div className="mb-6 p-4 rounded-md bg-green-50 text-green-800 border border-green-200 text-center">
              {success}
            </div>
          )}

          {/* Add button above the subjects list (match generic styling) */}
          <div className="mb-8 flex items-center justify-end">
            <button
              onClick={openAddModal}
              className="bg-rose-600 text-white px-6 py-3 rounded-lg font-semibold shadow-lg hover:bg-rose-700 transition-all"
            >
              + Add New Subject
            </button>
          </div>

          {/* Subjects List */}
          <div className="overflow-x-auto bg-white rounded-xl shadow-lg">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Subject Name</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Course</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Assigned Staff</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Student Count</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {subjects.map(subject => {
                  const studentCount = (
                    subject.total_student_count ??
                    subject.student_count ??
                    subject.total_students ??
                    (Array.isArray(subject.students) ? subject.students.length : 0)
                  );
                  const courseName = (
                    subject.course__name ||
                    subject.course_name ||
                    (subject.course && subject.course.name) ||
                    '—'
                  );
                  const isInactive = subject.is_active === false;
                  return (
                    <tr key={subject.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{subject.name}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{courseName}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        {assignedStaffBySubject[subject.id] ? (
                          <span className="inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                            {assignedStaffBySubject[subject.id]}
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">
                            Not Assigned
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        <span className={`inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full ${studentCount > 0 ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'}`}>
                          {studentCount} students
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        {isInactive ? (
                          <span className="inline-flex items-center px-6 py-3 rounded-lg text-sm font-medium bg-yellow-100 text-yellow-800">
                            Inactive
                          </span>
                        ) : (
                          <>
                            <button
                              onClick={() => openEditModal(subject)}
                              className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors mr-2"
                            >
                              Update
                            </button>
                            <button
                              onClick={() => openDeleteModal(subject)}
                              className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors"
                            >
                              Delete
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {subjects.length === 0 && (
              <div className="text-center py-12">
                <div className="text-gray-400 text-6xl mb-4">📖</div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Subjects Found</h3>
                <p className="text-gray-600">No subjects have been created for your course yet.</p>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Edit Modal */}
      {editModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-lg mx-4">
            <h3 className="text-xl font-bold text-gray-800 mb-6">Edit Subject</h3>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Subject Name</label>
                <input
                  type="text"
                  name="name"
                  value={editForm.name}
                  onChange={handleEditChange}
                  required
                  pattern="^(?!\\d+$).*"
                  title="Subject name must not be numeric only"
                  minLength="3"
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
                />
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setEditModalOpen(false)}
                  className="bg-gray-200 text-gray-800 px-6 py-2 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {deleteModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-red-500 bg-opacity-30 z-50">
          <div className="bg-red-100 rounded-xl shadow-lg p-8 w-full max-w-md mx-4 text-center">
            <h3 className="text-xl font-bold text-red-800 mb-4">Confirm Delete</h3>
            <p className="text-red-700 mb-6">Are you sure you want to delete "{subjectToDelete?.name}"? This action cannot be undone.</p>
            <div className="flex justify-center gap-3">
              <button
                onClick={() => setDeleteModalOpen(false)}
                className="bg-gray-200 text-gray-800 px-6 py-2 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={saving}
                className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
              >
                {saving ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Modal */}
      {addModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-lg mx-4">
            <h3 className="text-xl font-bold text-gray-800 mb-6">Add New Subject</h3>
            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Subject Name *</label>
                <input
                  type="text"
                  name="name"
                  value={addForm.name}
                  onChange={handleAddChange}
                  required
                  pattern="^(?!\\d+$).*"
                  title="Subject name must not be numeric only"
                  minLength="3"
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
                  placeholder="Enter subject name"
                />
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="bg-gray-200 text-gray-800 px-6 py-2 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
                >
                  {saving ? 'Adding...' : 'Add Subject'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default HODManageSubjects;
