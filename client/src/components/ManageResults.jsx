import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function ManageResults() {
  const [results, setResults] = useState([]);
  const [students, setStudents] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [courses, setCourses] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedStudent, setSelectedStudent] = useState('');
  const [marks, setMarks] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [editingResult, setEditingResult] = useState(null);
  const [editMarks, setEditMarks] = useState('');
  const [editLoading, setEditLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Initial load: subjects and students (HOD-scoped)
    loadInitial();
  }, []);

  const loadInitial = async () => {
    try {
      const res = await fetch('/api/hod_manage_results/', { credentials: 'include' });
      const data = await res.json();
      if (data.status === 'success') {
        setSubjects(data.subjects || []);
        // Normalize students to a flat shape used in UI
        const normStudents = (data.students || []).map(s => ({
          id: s.id,
          admin__first_name: s.admin?.first_name || '',
          admin__last_name: s.admin?.last_name || '',
          admin__email: s.admin?.email || ''
        }));
        setStudents(normStudents);
        setResults(data.results || []);
      } else {
        setError(data.message || 'Failed to load results');
      }
    } catch (err) {
      setError('Failed to load results');
    }
  };

  // Remove admin-only subjects/courses fetches; subjects come from HOD endpoint above

  // For HOD, students are already scoped; we optionally filter client-side when a subject is chosen

  const handleSubjectChange = (subjectId) => {
    console.log('Subject changed to:', subjectId);
    setSelectedSubject(subjectId);
    setSelectedStudent('');
    setError(''); // Clear any previous errors
    // Load results for the selected subject via HOD endpoint
    if (subjectId) {
      fetchResultsForSubject(subjectId);
    }
  };

  const fetchResultsForSubject = async (subjectId) => {
    try {
      const res = await fetch(`/api/hod_manage_results/?subject_id=${subjectId}`, { credentials: 'include' });
      const data = await res.json();
      if (data.status === 'success') {
        setResults(data.results || []);
      }
    } catch (err) {
      // swallow
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Check if student already has a result for this subject (based on ids)
    const hasResult = studentHasResult(selectedStudent, selectedSubject);

    if (hasResult) {
      setError('This student already has a result for the selected subject.');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/hod_manage_results/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          student_id: Number(selectedStudent),
          subject_id: Number(selectedSubject),
          marks: Number(marks)
        }),
      });

      const data = await response.json();

      if (data.status === 'success') {
        setSuccess('Result added successfully!');
        setSelectedSubject('');
        setSelectedStudent('');
        setMarks('');
        // Refresh list for the selected subject if any
        if (selectedSubject) await fetchResultsForSubject(selectedSubject);
        setTimeout(() => setSuccess(''), 5000);
      } else {
        setError(data.message || 'Failed to add result');
      }
    } catch (err) {
      setError('Failed to add result');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (result) => {
    setEditingResult(result);
    setEditMarks(result.marks.toString());
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setEditLoading(true);
    setError('');

    try {
      const response = await fetch(`/api/hod_manage_results/${editingResult.id}/`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          marks: Number(editMarks)
        }),
      });

      const data = await response.json();

      if (data.status === 'success') {
        setSuccess('Result updated successfully!');
        setEditingResult(null);
        setEditMarks('');
        if (selectedSubject) await fetchResultsForSubject(selectedSubject);
        setTimeout(() => setSuccess(''), 5000);
      } else {
        setError(data.message || 'Failed to update result');
      }
    } catch (err) {
      setError('Failed to update result');
    } finally {
      setEditLoading(false);
    }
  };

  const cancelEdit = () => {
    setEditingResult(null);
    setEditMarks('');
  };

  // For HOD, students are already scoped to the course; no extra filtering needed
  const filteredStudents = students;

  // Check if a student already has a result for the selected subject
  const studentHasResult = (studentId, subjectId) => {
    return results.some(r => String(r.student_id) === String(studentId) && String(r.subject_id) === String(subjectId));
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {console.log('Render - students:', students, 'selectedSubject:', selectedSubject, 'filteredStudents:', filteredStudents)}
      <nav className="bg-green-800 p-6 text-white shadow-lg">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-3xl font-bold">Manage Results</h1>
          <button 
            onClick={() => navigate('/hod-dashboard')} 
            className="bg-rose-700 hover:bg-rose-900 px-6 py-3 rounded-lg transition-colors font-semibold shadow-md"
          >
            ← Back to Dashboard
          </button>
        </div>
      </nav>
      <main className="flex-1 container mx-auto px-6 py-10">
        {error && <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-lg mb-6 text-center">{error}</div>}
        {success && <div className="bg-green-50 border border-green-200 text-green-700 px-6 py-4 rounded-lg mb-6 text-center">{success}</div>}
        
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Result Management</h2>
          <p className="text-gray-600">Add and manage student results for different subjects</p>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-8 mb-8">
          <h3 className="text-xl font-bold text-gray-800 mb-6 text-center">Add New Result</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Select Subject *</label>
              <select
                value={selectedSubject}
                onChange={e => handleSubjectChange(e.target.value)}
                required
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 bg-white shadow-sm"
              >
                <option value="">Select Subject</option>
                {subjects.map(subject => (
                  <option key={subject.id} value={subject.id}>
                    {subject.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Select Student *</label>
              <select
                value={selectedStudent}
                onChange={e => setSelectedStudent(e.target.value)}
                required
                disabled={!selectedSubject}
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 bg-white shadow-sm disabled:bg-gray-100 disabled:cursor-not-allowed"
              >
                <option value="">Select Student</option>
                {filteredStudents.map(student => (
                  <option key={student.id} value={student.id}>
                    {student.admin__first_name} {student.admin__last_name} ({student.admin__email})
                  </option>
                ))}
              </select>
              {selectedSubject && filteredStudents.length === 0 && (
                <div className="mt-2 text-sm text-amber-600">
                  ⚠️ No students found for this subject's course
                </div>
              )}
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Marks *</label>
              <input
                type="number"
                value={marks}
                onChange={e => setMarks(e.target.value)}
                min="0"
                max="100"
                required
                step="0.01"
                title="Please enter marks between 0 and 100"
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 bg-white shadow-sm"
                placeholder="0-100"
              />
            </div>
            <div className="md:col-span-2 lg:col-span-3 flex flex-col items-center">
              <button
                type="submit"
                disabled={loading || !selectedSubject || !selectedStudent || !marks || studentHasResult(selectedStudent, selectedSubject)}
                className="w-full max-w-md bg-rose-600 text-white py-4 py-8 rounded-lg font-semibold hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2 disabled:opacity-50 transition-all shadow-lg"
              >
                {loading ? 'Adding Result...' : 'Add Result'}
              </button>
              {selectedSubject && selectedStudent && marks && studentHasResult(selectedStudent, selectedSubject) && (
                  <p className="mt-2 text-sm text-amber-600">
                    ⚠️ This student already has a result for the selected subject
                  </p>
                )
              }
            </div>
          </form>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-8">
          <h3 className="text-xl font-bold text-gray-800 mb-6 text-center">Existing Results</h3>
          {results.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-4xl mb-4">📊</div>
              <p className="text-gray-600">No results found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Student</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Course</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Subject</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Marks</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Grade</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {results.map((result, index) => (
                    <tr key={index} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {(() => {
                            const st = students.find(s => String(s.id) === String(result.student_id));
                            return st ? `${st.admin__first_name} ${st.admin__last_name}` : '—';
                          })()}
                        </div>
                        <div className="text-sm text-gray-600">{(() => {
                          const st = students.find(s => String(s.id) === String(result.student_id));
                          return st?.admin__email || '';
                        })()}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">—</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{(() => {
                        const sb = subjects.find(su => String(su.id) === String(result.subject_id));
                        return sb ? sb.name : '—';
                      })()}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{result.marks}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          result.marks >= 90 ? 'bg-green-100 text-green-800' :
                          result.marks >= 80 ? 'bg-blue-100 text-blue-800' :
                          result.marks >= 70 ? 'bg-yellow-100 text-yellow-800' :
                          result.marks >= 60 ? 'bg-orange-100 text-orange-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {result.marks >= 90 ? 'A+' :
                           result.marks >= 80 ? 'A' :
                           result.marks >= 70 ? 'B+' :
                           result.marks >= 60 ? 'B' : 'C'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={() => handleEdit(result)}
                          className="bg-blue-500 text-white px-3 py-1 rounded-lg hover:bg-blue-600 transition-colors mr-2"
                        >
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Edit Result Modal */}
        {editingResult && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-md mx-4">
              <h3 className="text-xl font-bold text-gray-800 mb-6 text-center">Edit Result</h3>
              
              <form onSubmit={handleEditSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Student</label>
                  <input
                    type="text"
                    value={`${editingResult.student__admin__first_name} ${editingResult.student__admin__last_name}`}
                    disabled
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-100 text-gray-600 cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Subject</label>
                  <input
                    type="text"
                    value={editingResult.subject__name}
                    disabled
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-100 text-gray-600 cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Marks *</label>
                  <input
                    type="number"
                    value={editMarks}
                    onChange={e => setEditMarks(e.target.value)}
                    min="0"
                    max="100"
                    required
                    step="0.01"
                    title="Please enter marks between 0 and 100"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="0-100"
                  />
                </div>
                <div className="flex justify-end gap-3 pt-4">
                  <button
                    type="button"
                    onClick={cancelEdit}
                    className="bg-gray-200 text-gray-800 px-6 py-2 rounded-lg hover:bg-gray-300 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={editLoading}
                    className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                  >
                    {editLoading ? 'Updating...' : 'Update Result'}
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

export default ManageResults;
