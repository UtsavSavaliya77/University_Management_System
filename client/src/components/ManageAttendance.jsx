import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Pie } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend);

function ManageAttendance() {
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const initializeData = async () => {
      setInitialLoading(true);
      try {
        // Load subjects for HOD's course
        const res = await axios.get('/api/hod_manage_attendance/', { withCredentials: true });
        if (res.data && res.data.status === 'success' && Array.isArray(res.data.subjects)) {
          setSubjects(res.data.subjects);
        } else {
          setError(res.data?.message || 'Failed to load subjects');
        }
        // Set today's date as default
        const today = new Date().toISOString().split('T')[0];
        setSelectedDate(today);
      } catch (err) {
        setError('Failed to initialize data');
      } finally {
        setInitialLoading(false);
      }
    };
    initializeData();
  }, []);

  // No course selection for HOD; subjects are scoped to HOD's course

  const handleGetSummary = async (e) => {
    e.preventDefault();
    setSummary(null);
    setError('');
    
    if (subjects.length === 0) {
      setError('No subjects available for the selected course');
      return;
    }
    
    if (!selectedSubject) {
      setError('Please select a subject');
      return;
    }
    
    if (!selectedDate) {
      setError('Please select a date');
      return;
    }
    
    setLoading(true);
    try {
      // Load attendance data for subject/date
      const response = await axios.get('/api/hod_manage_attendance/', {
        withCredentials: true,
        params: { subject_id: selectedSubject, date: selectedDate }
      });
      if (response.data && response.data.status === 'success') {
        const students = Array.isArray(response.data.students) ? response.data.students : [];
        const att = Array.isArray(response.data.attendance_data) ? response.data.attendance_data : [];
        const total_students = students.length;
        const present = att.filter(a => a.status === true).length;
        const absent = Math.max(0, total_students - present);
        const present_percentage = total_students > 0 ? Math.round((present / total_students) * 100) : 0;
        setSummary({
          total_lectures: 1,
          total_students,
          total_lecture_attended_students: present,
          absent_students: absent,
          present_percentage,
          subject_name: subjects.find(s => String(s.id) === String(selectedSubject))?.name || ''
        });
      } else {
        setError(response.data?.message || 'Failed to fetch summary');
      }
    } catch (err) {
      setError('Failed to fetch summary. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Prepare chart data for pie chart
  const getChartData = () => {
    if (!summary) return null;
    
    return {
      labels: ['Present', 'Absent'],
      datasets: [
        {
          data: [summary.total_lecture_attended_students, summary.absent_students],
          backgroundColor: ['#10B981', '#EF4444'],
          borderColor: ['#059669', '#DC2626'],
          borderWidth: 2,
        },
      ],
    };
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom',
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            const label = context.label || '';
            const value = context.parsed;
            const total = context.dataset.data.reduce((a, b) => a + b, 0);
            const percentage = ((value / total) * 100).toFixed(1);
            return `${label}: ${value} (${percentage}%)`;
          }
        }
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <nav className="bg-green-800 p-6 text-white shadow-lg">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-3xl font-bold">Manage Attendance</h1>
          <button 
            onClick={() => navigate('/hod-dashboard')} 
            className="bg-rose-700 hover:bg-rose-900 px-6 py-3 rounded-lg transition-colors font-semibold shadow-md"
          >
            ← Back to Dashboard
          </button>
        </div>
      </nav>
      <main className="flex-1 container mx-auto px-6 py-10">
        {loading && (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-red-600 mx-auto mb-6"></div>
            <p className="text-gray-700 text-lg font-medium">Loading courses...</p>
          </div>
        )}

        {!loading && (
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">Attendance Summary Dashboard</h2>
            
            <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
              <form onSubmit={handleGetSummary} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Select Subject *</label>
                  <select
                    value={selectedSubject}
                    onChange={(e) => setSelectedSubject(e.target.value)}
                    disabled={subjects.length === 0}
                    className={`w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 shadow-sm ${
                      subjects.length === 0 ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'
                    }`}
                    required
                  >
                    <option value="">
                      {subjects.length === 0 
                        ? 'No subjects available for your course' 
                        : 'Select Subject'
                      }
                    </option>
                    {subjects.map(subject => (
                      <option key={subject.id} value={subject.id}>{subject.name}</option>
                    ))}
                  </select>
                  {subjects.length === 0 && (
                    <p className="mt-2 text-sm text-amber-600 bg-amber-50 px-3 py-2 rounded-lg">
                      No subjects are currently available. Please add subjects first.
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Select Date *</label>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    max={new Date().toISOString().split('T')[0]}
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 bg-white shadow-sm"
                    required
                  />
                </div>
                <div className="md:col-span-2 lg:col-span-3 flex justify-center">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full max-w-md bg-rose-600 text-white py-4 px-8 rounded-lg font-semibold hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2 disabled:opacity-50 transition-all shadow-lg"
                  >
                    {loading ? 'Loading...' : 'Get Attendance Summary'}
                  </button>
                </div>
              </form>
            </div>
            {summary && (
              <div className="bg-white rounded-xl shadow-lg p-8">
                <h3 className="text-xl font-bold text-gray-800 mb-6 text-center">Attendance Results</h3>
                
                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
                    <div className="text-2xl font-bold text-blue-600">{summary.total_lectures || 0}</div>
                    <div className="text-sm text-blue-700">Total Lectures</div>
                  </div>
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                    <div className="text-2xl font-bold text-green-600">{summary.total_students}</div>
                    <div className="text-sm text-green-700">Total Students</div>
                  </div>
                  <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 text-center">
                    <div className="text-2xl font-bold text-emerald-600">{summary.total_lecture_attended_students}</div>
                    <div className="text-sm text-emerald-700">Present Students</div>
                  </div>
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
                    <div className="text-2xl font-bold text-red-600">{summary.absent_students}</div>
                    <div className="text-sm text-red-700">Absent Students</div>
                  </div>
                </div>

                {/* Pie Chart Visualization */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                  <div className="bg-gray-50 rounded-lg p-6">
                    <h4 className="text-lg font-semibold text-gray-800 mb-4 text-center">Attendance Distribution</h4>
                    <div className="flex items-center justify-center">
                      {getChartData() && (
                        <div className="w-64 h-64">
                          <Pie data={getChartData()} options={chartOptions} />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Detailed Summary */}
                  <div className="bg-gray-50 rounded-lg p-6">
                    <h4 className="text-lg font-semibold text-gray-800 mb-4 text-center">Detailed Summary</h4>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center py-2 border-b border-gray-200">
                        <span className="text-gray-700">Subject:</span>
                        <span className="font-semibold text-gray-800">{summary.subject_name}</span>
                      </div>
                      <div className="flex justify-between items-center py-2 border-b border-gray-200">
                        <span className="text-gray-700">Date:</span>
                        <span className="font-semibold text-gray-800">{selectedDate}</span>
                      </div>
                      <div className="flex justify-between items-center py-2 border-b border-gray-200">
                        <span className="text-gray-700">Attendance Rate:</span>
                        <span className="font-semibold text-green-600">{summary.present_percentage}%</span>
                      </div>
                      <div className="flex justify-between items-center py-2 border-b border-gray-200">
                        <span className="text-gray-700">Present:</span>
                        <span className="font-semibold text-green-600">{summary.total_lecture_attended_students} students</span>
                      </div>
                      <div className="flex justify-between items-center py-2 border-b border-gray-200">
                        <span className="text-gray-700">Absent:</span>
                        <span className="font-semibold text-red-600">{summary.absent_students} students</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default ManageAttendance;
