import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function StudentAttendance() {
  const navigate = useNavigate();
  const [attendanceSummary, setAttendanceSummary] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAttendanceSummary();
  }, []);

  const fetchAttendanceSummary = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/student_get_attendance_summary/', { credentials: 'include' });
      const data = await res.json();
      if (data.status === 'success') {
        setAttendanceSummary(data.attendance_summary || []);
      } else {
        setError(data.message || 'Failed to load attendance summary.');
      }
    } catch (err) {
      setError('Failed to load attendance summary.');
    } finally {
      setLoading(false);
    }
  };

  const calculateAttendancePercentage = (attended, total) => {
    if (total === 0) return 0;
    return Math.round((attended / total) * 100);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <nav className="bg-teal-800 p-6 text-white shadow-lg">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-3xl font-bold">View Attendance</h1>
          <button 
            onClick={() => navigate('/student-dashboard')} 
            className="bg-teal-700 hover:bg-teal-900 px-6 py-3 rounded-lg transition-colors font-semibold shadow-md"
          >
            ← Back to Dashboard
          </button>
        </div>
      </nav>
      <main className="flex-1 container mx-auto px-6 py-10">
        <div className="max-w-6xl mx-auto p-6">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Your Attendance Summary</h2>
            <p className="text-gray-600">View your attendance statistics for all subjects</p>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-teal-600 mx-auto mb-4"></div>
              <p className="text-gray-700 text-lg font-medium">Loading attendance summary...</p>
            </div>
          ) : attendanceSummary.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-4xl mb-4">📚</div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">No Subjects Available</h3>
              <p className="text-gray-600">You don't have any subjects assigned yet or no attendance records found.</p>
            </div>
          ) : (
            <>
              {/* Attendance Table */}
              <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Subject Name</th>
                        <th className="px-6 py-4 text-center text-xs font-bold text-gray-700 uppercase tracking-wider">Total Lectures</th>
                        <th className="px-6 py-4 text-center text-xs font-bold text-gray-700 uppercase tracking-wider">Attended</th>
                        <th className="px-6 py-4 text-center text-xs font-bold text-gray-700 uppercase tracking-wider">Absent</th>
                        <th className="px-6 py-4 text-center text-xs font-bold text-gray-700 uppercase tracking-wider">Attendance %</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-100">
                      {attendanceSummary.map((subject, index) => {
                        const totalLectures = subject.total_lectures || 0;
                        const attended = subject.attended || 0;
                        const absent = subject.absent || 0;
                        const percentage = calculateAttendancePercentage(attended, totalLectures);
                        
                        return (
                          <tr key={index} className="hover:bg-gray-50 transition-colors">
                            <td className="px-6 py-4">
                              <div className="text-sm font-medium text-gray-900">{subject.subject_name}</div>
                            </td>
                            <td className="px-6 py-4 text-center text-sm text-gray-700">{totalLectures}</td>
                            <td className="px-6 py-4 text-center text-sm text-gray-700">{attended}</td>
                            <td className="px-6 py-4 text-center text-sm text-gray-700">{absent}</td>
                            <td className="px-6 py-4 text-center">
                              <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                percentage >= 75 ? 'bg-green-100 text-green-800' :
                                percentage >= 60 ? 'bg-yellow-100 text-yellow-800' :
                                'bg-red-100 text-red-800'
                              }`}>
                                {percentage}%
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white rounded-xl shadow-lg p-6 text-center">
                  <div className="text-3xl font-bold text-teal-600 mb-2">
                    {attendanceSummary.length}
                  </div>
                  <div className="text-sm text-gray-700">Total Subjects</div>
                </div>
                
                <div className="bg-white rounded-xl shadow-lg p-6 text-center">
                  <div className="text-3xl font-bold text-blue-600 mb-2">
                    {attendanceSummary.reduce((sum, subject) => sum + (subject.total_lectures || 0), 0)}
                  </div>
                  <div className="text-sm text-gray-700">Total Lectures</div>
                </div>
                
                <div className="bg-white rounded-xl shadow-lg p-6 text-center">
                  <div className="text-3xl font-bold text-green-600 mb-2">
                    {attendanceSummary.reduce((sum, subject) => sum + (subject.attended || 0), 0)}
                  </div>
                  <div className="text-sm text-gray-700">Total Attended</div>
                </div>
                
                <div className="bg-white rounded-xl shadow-lg p-6 text-center">
                  <div className="text-3xl font-bold text-red-600 mb-2">
                    {attendanceSummary.reduce((sum, subject) => sum + (subject.absent || 0), 0)}
                  </div>
                  <div className="text-sm text-gray-700">Total Absent</div>
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default StudentAttendance; 