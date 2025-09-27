import React, { useState, useEffect } from 'react';
import { DocumentTextIcon, PlusIcon } from '@heroicons/react/24/outline';
import { useNavigate } from 'react-router-dom';

function ManageSubjects() {
  const navigate = useNavigate();
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [courses, setCourses] = useState([]);
  const [staff, setStaff] = useState([]);
  const [saving, setSaving] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [addForm, setAddForm] = useState({ name: '', course_id: '', staff_id: '' });
  const [addError, setAddError] = useState('');
  const [addSaving, setAddSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [subjectToDelete, setSubjectToDelete] = useState(null);


  useEffect(() => {
    fetchSubjects();
    fetchCourses();
    fetchStaff();
  }, []);

  const fetchSubjects = () => {
    setLoading(true);
    setError('');
    fetch('/api/manage_subjects/', { credentials: 'include' })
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

  const fetchCourses = () => {
    fetch('/api/get_all_courses_for_subjects/', { credentials: 'include' })
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
          setCourses(data.courses);
        }
      });
  };

  const fetchStaff = () => {
    fetch('/api/manage_staff/', { credentials: 'include' })
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
          setStaff(data.staffs);
        }
      });
  };

  const openEditModal = (subject) => {
    setSelectedSubject(subject);
    setEditForm({
      name: subject.name,
    });
    setEditModalOpen(true);
  };

  const handleEditChange = (e) => {
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/edit_subject/${selectedSubject.id}/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          name: editForm.name,
        }),
      });
      const data = await res.json();
      if (data.status === 'success') {
        setEditModalOpen(false);
        fetchSubjects();
        setSuccess('Subject updated successfully!');
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(data.message || 'Failed to update subject.');
      }
    } catch {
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
    try {
      const res = await fetch(`/api/edit_subject/${selectedSubject.id}/`, {
        method: 'DELETE',
        credentials: 'include',
      });
      const data = await res.json();
      if (data.status === 'success') {
        setDeleteModalOpen(false);
        fetchSubjects(); // Refresh the list to show updated status
        if (data.message) {
          setSuccess(data.message);
          setTimeout(() => setSuccess(''), 5000);
        } else {
          setSuccess('Subject deleted successfully!');
          setTimeout(() => setSuccess(''), 3000);
        }
      } else {
        setError(data.message || 'Failed to delete subject.');
      }
    } catch {
      setError('Failed to delete subject.');
    }
    setSaving(false);
  };

  const openAddModal = () => {
    setAddForm({ name: '', course_id: '', staff_id: '' });
    setAddError('');
    setAddModalOpen(true);
  };
  const handleAddChange = (e) => {
    setAddForm({ ...addForm, [e.target.name]: e.target.value });
  };
  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setAddSaving(true);
    setAddError('');
    try {
      const res = await fetch('/api/add_subject/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(addForm),
      });
      const data = await res.json();
      if (data.status === 'success') {
        setAddModalOpen(false);
        fetchSubjects();
        setSuccess('Subject added successfully!');
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setAddError(data.message || 'Failed to add subject.');
      }
    } catch {
      setAddError('Failed to add subject.');
    }
    setAddSaving(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <nav className="bg-green-800 p-6 text-white shadow-lg">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-3xl font-bold">Manage Subjects</h1>
          <button 
            onClick={() => navigate('/admin-dashboard')} 
            className="bg-green-700 hover:bg-green-900 px-6 py-3 rounded-lg transition-colors font-semibold shadow-md"
          >
            ← Back to Dashboard
          </button>
        </div>
      </nav>
      <main className="flex-1 container mx-auto px-6 py-10">
        {error && <div className="bg-red-100 border border-red-300 text-red-700 px-6 py-4 rounded-lg mb-6 text-center">{error}</div>}
        {success && <div className="bg-green-100 border border-green-300 text-green-700 px-6 py-4 rounded-lg mb-6 text-center">{success}</div>}
        
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Subject Management</h2>
            <p className="text-gray-600">Add, edit, and manage university subjects</p>
          </div>
          <button 
            onClick={openAddModal} 
            className="bg-green-600 text-white px-6 py-3 rounded-lg font-semibold shadow-lg hover:bg-green-700 transition-all"
          >
            + Add New Subject
          </button>
        </div>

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
              {subjects.map(subject => (
                <tr key={subject.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{subject.name}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{subject.course__name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                    {subject.staff__admin__first_name ? (
                      <span className="inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                        {subject.staff__admin__first_name} {subject.staff__admin__last_name}
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">
                        Not Assigned
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                    <span className={`inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full ${
                      subject.total_student_count > 0 ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {subject.total_student_count} students
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    {subject.is_active ? (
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
                    ) : (
                      <span className="inline-flex items-center px-6 py-3 rounded-lg text-sm font-medium bg-yellow-100 text-yellow-800">
                        Inactive
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Edit Modal */}
        {editModalOpen && (
          <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
            <div className="bg-white rounded-xl shadow-2xl p-8 max-w-md w-full mx-4">
              <h3 className="text-xl font-bold text-gray-800 mb-6">Update Subject</h3>
              <form onSubmit={handleEditSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Subject Name</label>
                  <input
                    type="text"
                    name="name"
                    value={editForm.name}
                    onChange={handleEditChange}
                    required
                    pattern="^(?!\d+$).*"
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
                    pattern="^(?!\d+$).*"
                    title="Subject name must not be numeric only"
                    minLength="3"
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
                    placeholder="Enter subject name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Course *</label>
                  <select
                    name="course_id"
                    value={addForm.course_id}
                    onChange={handleAddChange}
                    required
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
                  >
                    <option value="">Select Course</option>
                    {courses.map(course => (
                      <option key={course.id} value={course.id}>
                        {course.name} {!course.is_active && '(Inactive)'}
                      </option>
                    ))}
                  </select>
                </div>
                {addError && <div className="bg-red-100 border border-red-300 text-red-700 px-4 py-3 rounded-lg text-center">{addError}</div>}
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
                    disabled={addSaving} 
                    className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
                  >
                    {addSaving ? 'Adding...' : 'Add Subject'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default ManageSubjects;
