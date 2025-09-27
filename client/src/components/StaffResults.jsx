import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function StaffResults() {
  const [students, setStudents] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [results, setResults] = useState([]);
  const [formData, setFormData] = useState({ student_id: '', subject_id: '', marks: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  // Fetch students for selected subject
  const fetchAssignedStudents = async (subjectId) => {
    if (!subjectId) return setStudents([]);
    const res = await fetch(`/api/staff_get_assigned_students/?subject_id=${subjectId}`, { credentials: 'include' });
    const data = await res.json();
    if (data.status === 'success') {
      setStudents(data.students || []);
    }
  };

  useEffect(() => {
    fetchSubjects();
    fetchResults();
  }, []);

  useEffect(() => {
    if (formData.subject_id) {
      fetchAssignedStudents(formData.subject_id);
    } else {
      setStudents([]);
    }
  }, [formData.subject_id]);

  const fetchStudents = async () => {
    try {
      const res = await fetch('/api/manage_students/', { credentials: 'include' });
      const data = await res.json();
      if (data.status === 'success') {
        setStudents(data.students || []);
      }
    } catch {}
  };

  const fetchSubjects = async () => {
    try {
      const res = await fetch('/api/staff_get_all_assigned_subjects/', { credentials: 'include' });
      const data = await res.json();
      if (data.status === 'success') {
        setSubjects(data.subjects || []);
      }
    } catch {}
  };

  const fetchResults = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/staff_view_results/', { credentials: 'include' });
      const data = await res.json();
      if (data.status === 'success') {
        setResults(data.results || []);
      } else {
        setError(data.message || 'Failed to load results.');
      }
    } catch (err) {
      setError('Failed to load results.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const res = await fetch('/api/add_result/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.status === 'success') {
        setSuccess('Result added!');
        setFormData({ student_id: '', subject_id: '', marks: '' });
        fetchResults();
      } else {
        setError(data.message || 'Failed to add result.');
      }
    } catch (err) {
      setError('Failed to add result.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <nav className="bg-red-800 p-6 text-white shadow-lg">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-3xl font-bold">Staff Results</h1>
          <button 
            onClick={() => navigate('/staff-dashboard')} 
            className="bg-red-700 hover:bg-red-900 px-6 py-3 rounded-lg transition-colors font-semibold shadow-md"
          >
            ← Back to Dashboard
          </button>
        </div>
      </nav>
      <main className="flex-1 container mx-auto px-4 py-10">
        <div className="max-w-xl w-full bg-white rounded-xl shadow-lg p-8 mx-auto">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Add/Update Results</h2>
          <form className="mb-8" onSubmit={handleSubmit}>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Student *</label>
              <select
                name="student_id"
                value={formData.student_id}
                onChange={handleChange}
                required
                className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
              >
                <option value="">Select Student</option>
                {students.map(student => (
                  <option key={student.id} value={student.id}>
                    {student.admin__first_name} {student.admin__last_name}
                  </option>
                ))}
              </select>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Subject *</label>
              <select
                name="subject_id"
                value={formData.subject_id}
                onChange={handleChange}
                required
                className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
              >
                <option value="">Select Subject</option>
                {subjects.map(subject => (
                  <option key={subject.id} value={subject.id}>{subject.name}</option>
                ))}
              </select>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Marks *</label>
              <input
                type="number"
                name="marks"
                value={formData.marks}
                onChange={handleChange}
                required
                className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
              />
            </div>
            <button 
              type="submit" 
              disabled={loading || !formData.student_id || !formData.subject_id || !formData.marks} 
              className="bg-red-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-red-700 transition w-full disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Add Result'}
            </button>
          </form>
          {error && <div className="bg-red-100 text-red-700 px-4 py-3 rounded-lg mb-4">{error}</div>}
          {success && <div className="bg-green-100 text-green-700 px-4 py-3 rounded-lg mb-4">{success}</div>}
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Results List</h3>
          <div className="space-y-4">
            {results.length === 0 && <div className="text-gray-500">No results found.</div>}
            {results.map((item) => (
              <div key={item.id} className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                <div className="font-medium text-gray-900">Student: {item.student__admin__first_name} {item.student__admin__last_name}</div>
                <div className="text-sm text-gray-700 mt-2">Subject: {item.subject__name}</div>
                <div className="text-sm text-gray-700 mt-2">Marks: {item.marks}</div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

export default StaffResults; 