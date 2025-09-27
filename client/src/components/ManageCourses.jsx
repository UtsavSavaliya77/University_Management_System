import React, { useState, useEffect } from 'react';
import { BookOpenIcon, PlusIcon } from '@heroicons/react/24/outline';
import { useNavigate } from 'react-router-dom';

function ManageCourses() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [addForm, setAddForm] = useState({ name: '', description: '', duration: 4 });
  const [addError, setAddError] = useState('');
  const [addSaving, setAddSaving] = useState(false);
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = () => {
    setLoading(true);
    setError('');
    fetch('/api/manage_courses/', { credentials: 'include' })
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
          setCourses(data.courses);
        } else {
          setError(data.message || 'Failed to load courses.');
        }
        setLoading(false);
      })
      .catch(() => {
        setError('Failed to load courses.');
        setLoading(false);
      });
  };

  const openEditModal = (course) => {
    setSelectedCourse(course);
    setEditForm({ 
      name: course.name, 
      description: course.description || '',
      duration: course.duration || 4
    });
    setEditModalOpen(true);
  };

  const handleEditChange = (e) => {
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    
    // Validate duration
    const duration = parseInt(editForm.duration);
    if (isNaN(duration) || duration < 1 || duration > 5) {
      setError('Duration must be a number between 1 and 5 years');
      setSaving(false);
      return;
    }
    
    try {
      const res = await fetch(`/api/edit_course/${selectedCourse.id}/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          name: editForm.name,
          description: editForm.description,
          duration: duration
        }),
      });
      const data = await res.json();
      if (data.status === 'success') {
        setEditModalOpen(false);
        fetchCourses();
      } else {
        setError(data.message || 'Failed to update course.');
      }
    } catch {
      setError('Failed to update course.');
    }
    setSaving(false);
  };

  const openDeleteModal = (course) => {
    setSelectedCourse(course);
    setDeleteModalOpen(true);
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/edit_course/${selectedCourse.id}/`, {
        method: 'DELETE',
        credentials: 'include',
      });
      const data = await res.json();
      if (data.status === 'success') {
        setDeleteModalOpen(false);
        fetchCourses(); // Refresh the list to show updated status
        if (data.message) {
          setSuccess(data.message);
          setTimeout(() => setSuccess(''), 5000);
        }
      } else {
        setError(data.message || 'Failed to delete course.');
      }
    } catch {
      setError('Failed to delete course.');
    }
    setSaving(false);
  };

  const handleRemoveFromStudents = async (course) => {
    if (!window.confirm(`Are you sure you want to remove the course "${course.name}" from all ${course.total_student_count} students? This will make them unassigned.`)) {
      return;
    }
    
    setSaving(true);
    try {
      const res = await fetch(`/api/remove_inactive_course_from_students/${course.id}/`, {
        method: 'POST',
        credentials: 'include',
      });
      const data = await res.json();
      if (data.status === 'success') {
        setSuccess(data.message);
        setTimeout(() => setSuccess(''), 5000);
        fetchCourses(); // Refresh the list
      } else {
        setError(data.message || 'Failed to remove course from students.');
      }
    } catch {
      setError('Failed to remove course from students.');
    }
    setSaving(false);
  };

  const openAddModal = () => {
    setAddForm({ name: '', description: '', duration: 4 });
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
    
    // Validate duration
    const duration = parseInt(addForm.duration);
    if (isNaN(duration) || duration < 1 || duration > 5) {
      setAddError('Duration must be a number between 1 and 5 years');
      setAddSaving(false);
      return;
    }
    
    try {
      const res = await fetch('/api/add_course/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          name: addForm.name,
          description: addForm.description,
          duration: duration
        }),
      });
      const data = await res.json();
      if (data.status === 'success') {
        setAddModalOpen(false);
        fetchCourses();
      } else {
        setAddError(data.message || 'Failed to add course.');
      }
    } catch {
      setAddError('Failed to add course.');
    }
    setAddSaving(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <nav className="bg-green-800 p-6 text-white shadow-lg">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-3xl font-bold">Manage Courses</h1>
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
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Course Management</h2>
            <p className="text-gray-600">Add, edit, and manage university courses</p>
          </div>
          <button 
            className="flex items-center gap-2 bg-green-600 text-white px-6 py-3 rounded-lg font-semibold shadow-lg hover:bg-green-700 transition-all" 
            onClick={openAddModal}
          >
            <span className="text-xl">+</span>
            Add New Course
          </button>
        </div>

        <div className="overflow-x-auto bg-white rounded-xl shadow-lg">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Course Name</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Description</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Duration</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Student Count</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {courses.map(course => (
                <tr key={course.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{course.name}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-700 max-w-xs truncate">{course.description || 'No description'}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{course.duration || 'Not specified'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                    <span className={`inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full ${
                      course.total_student_count > 0 ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {course.total_student_count} students
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    {course.is_active ? (
                      <>
                        <button 
                          onClick={() => openEditModal(course)} 
                          className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors mr-2"
                        >
                          Update
                        </button>
                        <button 
                          onClick={() => openDeleteModal(course)} 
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
              <h3 className="text-xl font-bold text-gray-800 mb-6">Update Course</h3>
              <form onSubmit={handleEditSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Course Name</label>
                  <input
                    type="text"
                    name="name"
                    value={editForm.name}
                    onChange={handleEditChange}
                    required
                    pattern="^(?!\d+$).*"
                    title="Course name must not be numeric only"
                    minLength="3"
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
                  <textarea
                    name="description"
                    value={editForm.description}
                    onChange={handleEditChange}
                    rows="3"
                    pattern="^(?!\d+$).*"
                    title="Description must not be numeric only"
                    minLength="10"
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Duration (Years) *</label>
                  <input
                    type="number"
                    name="duration"
                    min="1"
                    max="5"
                    value={editForm.duration}
                    onChange={handleEditChange}
                    required
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
                  />
                  <p className="text-xs text-gray-500 mt-1">Enter duration in years (1-5)</p>
                </div>
                <div className="flex gap-3 pt-4">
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
          <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
            <div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-md mx-4 text-center">
              <h3 className="text-xl font-bold text-red-800 mb-4">Confirm Delete</h3>
              <p className="text-gray-700 mb-6">
                Are you sure you want to delete the course "{selectedCourse?.name}"? This action cannot be undone.
              </p>
              <div className="flex gap-3 justify-center">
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
                  {saving ? 'Deleting...' : 'Delete Course'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Add Modal */}
        {addModalOpen && (
          <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
            <div className="bg-white rounded-xl shadow-2xl p-8 max-w-md w-full mx-4">
              <h3 className="text-xl font-bold text-gray-800 mb-6">Add New Course</h3>
              <form onSubmit={handleAddSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Course Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={addForm.name}
                    onChange={handleAddChange}
                    required
                    pattern="^(?!\d+$).*"
                    title="Course name must not be numeric only"
                    minLength="3"
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
                    placeholder="Enter course name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
                  <textarea
                    name="description"
                    value={addForm.description}
                    onChange={handleAddChange}
                    rows="3"
                    pattern="^(?!\d+$).*"
                    title="Description must not be numeric only"
                    minLength="10"
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
                    placeholder="Enter course description"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Duration (Years) *</label>
                  <input
                    type="number"
                    name="duration"
                    min="1"
                    max="5"
                    value={addForm.duration}
                    onChange={handleAddChange}
                    required
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
                    placeholder="4"
                  />
                  <p className="text-xs text-gray-500 mt-1">Enter duration in years (1-5)</p>
                </div>
                {addError && <div className="bg-red-100 border border-red-300 text-red-700 px-4 py-3 rounded-lg text-center">{addError}</div>}
                <div className="flex gap-3 pt-4">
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
                    {addSaving ? 'Adding...' : 'Add Course'}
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

export default ManageCourses;
