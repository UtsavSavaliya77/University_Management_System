import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function StaffAttendance() {
  const navigate = useNavigate();
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [attendanceExists, setAttendanceExists] = useState(false);

  useEffect(() => {
    fetchSubjects();
    // Set today's date as default
    const today = new Date().toISOString().split('T')[0];
    setSelectedDate(today);
  }, []);

  // Auto-select subject if passed in URL
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const subjectParam = urlParams.get('subject');
    if (subjectParam && subjects.length > 0) {
      const subject = subjects.find(s => s.id == subjectParam);
      if (subject) {
        setSelectedSubject(subjectParam);
      }
    }
  }, [subjects]);

  // Remove auto-selection - let staff choose which subject to take attendance for

  const fetchSubjects = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/staff_home/', { credentials: 'include' });
      const data = await res.json();
      if (data.status === 'success') {
        setSubjects(data.subjects || []);
      } else {
        setError(data.message || 'Failed to load subjects.');
      }
    } catch (err) {
      setError('Failed to load subjects.');
    } finally {
      setLoading(false);
    }
  };

  // Helper: group subjects by course
  const groupSubjectsByCourse = (subjects) => {
    const grouped = {};
    subjects.forEach(sub => {
      if (!grouped[sub.course]) grouped[sub.course] = [];
      grouped[sub.course].push(sub);
    });
    return grouped;
  };

  const fetchStudents = async (e) => {
    e.preventDefault();
    
    // Don't proceed if attendance already exists
    if (attendanceExists) {
      setError('Attendance already taken for this subject and date. You can only take attendance once per subject per date.');
      return;
    }
    
    setLoading(true);
    setError('');
    setSuccess('');
    setStudents([]);
    setAttendance({});
    try {
      // Fetch assigned students for the selected subject's course
      const res = await fetch(`/api/staff_get_assigned_students/?subject_id=${selectedSubject}`, {
        credentials: 'include',
      });
      const data = await res.json();
      if (data.status === 'success') {
        setStudents(data.students || []);
        // Default all to present
        const initialAttendance = {};
        (data.students || []).forEach(s => {
          initialAttendance[s.id] = true;
        });
        setAttendance(initialAttendance);
      } else {
        setError(data.message || 'Failed to load students.');
      }
    } catch (err) {
      setError('Failed to load students.');
    } finally {
      setLoading(false);
    }
  };

  const handleAttendanceChange = (studentId, value) => {
    setAttendance({ ...attendance, [studentId]: value });
  };

  // Check if attendance already exists for this subject and date
  const checkAttendanceExists = async () => {
    if (!selectedSubject || !selectedDate) return false;
    try {
      const res = await fetch(`/api/check_attendance_exists/?subject_id=${selectedSubject}&date=${selectedDate}`, {
        credentials: 'include',
      });
      const data = await res.json();
      return data.status === 'success' && data.exists;
    } catch (err) {
      console.error('Error checking attendance:', err);
      return false;
    }
  };

  // Check attendance existence when date or subject changes
  useEffect(() => {
    if (selectedSubject && selectedDate) {
      checkAttendanceExists().then(exists => {
        setAttendanceExists(exists);
        if (exists) {
          setError('Attendance already taken for this subject and date. You can only take attendance once per subject per date.');
        } else {
          setError('');
        }
      });
    } else {
      setAttendanceExists(false);
      setError('');
    }
  }, [selectedSubject, selectedDate]);

  const handleSaveAttendance = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    
    try {
      // First check if attendance already exists
      const attendanceExists = await checkAttendanceExists();
      if (attendanceExists) {
        setError('Attendance already taken for this subject and date. You can only take attendance once per subject per date.');
        setLoading(false);
        return;
      }

      const res = await fetch('/api/staff_save_attendance/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          subject_id: selectedSubject,
          date: selectedDate,
          attendance: Object.entries(attendance).map(([student_id, status]) => ({ student_id, status }))
        }),
      });
      const data = await res.json();
      if (data.status === 'success') {
        setSuccess('Attendance saved successfully! You can now take attendance for another date or subject.');
        // Clear the students list and attendance data to allow for new attendance
        setStudents([]);
        setAttendance({});
        // Keep the subject selected but clear the date to allow for a new date
        setSelectedDate('');
      } else {
        setError(data.message || 'Failed to save attendance.');
      }
    } catch (err) {
      setError('Failed to save attendance.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <nav className="bg-red-800 p-6 text-white shadow-lg">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-3xl font-bold">Take Attendance</h1>
          <button 
            onClick={() => navigate('/staff-dashboard')} 
            className="bg-red-700 hover:bg-red-900 px-6 py-3 rounded-lg transition-colors font-semibold shadow-md"
          >
            ← Back to Dashboard
          </button>
        </div>
      </nav>
      <main className="flex-1 container mx-auto px-6 py-10">
        {error && <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-lg mb-6 text-center">{error}</div>}
        {success && <div className="bg-green-50 border border-green-200 text-green-700 px-6 py-4 rounded-lg mb-6 text-center">{success}</div>}
        
        <div className="max-w-6xl mx-auto p-6">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Attendance Management</h2>
            <p className="text-gray-600">Take attendance for your assigned subjects</p>
          </div>

          {subjects.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-4xl mb-4">📚</div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">No Subjects Assigned</h3>
              <p className="text-gray-600">You don't have any subjects assigned yet. Please contact the administrator.</p>
            </div>
          ) : (
            <>
              {/* Subject and Date Selection */}
              <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
                <h3 className="text-xl font-bold text-gray-800 mb-6 text-center">Select Subject & Date</h3>
                
                <form onSubmit={fetchStudents} className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Select Subject *</label>
                    <select
                      value={selectedSubject}
                      onChange={e => setSelectedSubject(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 bg-white shadow-sm"
                      required
                    >
                      <option value="">Select Subject</option>
                      {subjects.map((subject) => (
                        <option key={subject.id} value={subject.id}>
                          {subject.name} ({subject.course__name})
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Select Date *</label>
                    <input
                      type="date"
                      value={selectedDate}
                      onChange={e => setSelectedDate(e.target.value)}
                      max={new Date().toISOString().split('T')[0]}
                      className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 bg-white shadow-sm"
                      required
                    />
                  </div>
                  
                  <div className="md:col-span-2 text-center">
                    <button
                      type="submit"
                      disabled={loading || !selectedSubject || !selectedDate || attendanceExists}
                      className={`w-full max-w-md text-white py-4 px-8 rounded-lg font-semibold focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-all duration-200 shadow-lg ${
                        loading || !selectedSubject || !selectedDate || attendanceExists 
                          ? 'bg-gray-400 cursor-not-allowed' 
                          : 'bg-red-600 hover:bg-red-700'
                      }`}
                    >
                      {loading ? 'Loading Students...' : attendanceExists ? 'Attendance Already Taken' : 'Load Students'}
                    </button>
                  </div>
                </form>
              </div>

              {/* Attendance Marking */}
              {students.length > 0 && (
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-6 text-center">Mark Attendance</h3>
                  
                  <div className="mb-6 p-4 bg-red-300 bg-opacity-20 border border-gray-200 rounded-lg">
                    <p className="text-gray-700 text-center">
                      <strong>Subject:</strong> {subjects.find(s => s.id === selectedSubject)?.name} | 
                      <strong> Date:</strong> {selectedDate} | 
                      <strong> Students:</strong> {students.length}
                    </p>
                  </div>

                  <form onSubmit={handleSaveAttendance} className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                      {students.map((student) => (
                        <div key={student.id} className="bg-gray-50 border border-gray-200 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow">
                          <div className="flex items-center justify-between mb-3">
                            <div>
                              <h4 className="font-semibold text-gray-900 text-lg">
                                {student.admin__first_name} {student.admin__last_name}
                              </h4>
                              <p className="text-sm text-gray-600">{student.admin__email}</p>
                            </div>
                          </div>
                          
                          <div className="space-y-2">
                            <label className="flex items-center">
                              <input
                                type="radio"
                                name={`attendance-${student.id}`}
                                value="true"
                                checked={attendance[student.id] === true}
                                onChange={() => handleAttendanceChange(student.id, true)}
                                className="h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300"
                              />
                              <span className="ml-2 text-sm font-medium text-gray-700">Present</span>
                            </label>
                            
                            <label className="flex items-center">
                              <input
                                type="radio"
                                name={`attendance-${student.id}`}
                                value="false"
                                checked={attendance[student.id] === false}
                                onChange={() => handleAttendanceChange(student.id, false)}
                                className="h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300"
                              />
                              <span className="ml-2 text-sm font-medium text-gray-700">Absent</span>
                            </label>
                          </div>
                        </div>
                      ))}
                    </div>
                    
                    <div className="text-center pt-6">
                      <button
                        type="submit"
                        disabled={loading || Object.keys(attendance).length === 0}
                        className="bg-red-600 hover:bg-red-700 text-white px-8 py-3 rounded-lg font-semibold transition-colors disabled:opacity-50"
                      >
                        {loading ? 'Saving Attendance...' : 'Save Attendance'}
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default StaffAttendance; 