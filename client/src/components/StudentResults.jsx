import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function StudentResults() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchResults();
  }, []);

  const fetchResults = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/student_view_results/', { credentials: 'include' });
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

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <nav className="bg-teal-800 p-6 text-white shadow-lg">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-3xl font-bold">View Results</h1>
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
            <h2 className="text-3xl font-bold text-gray-800 mb-2">Your Academic Results</h2>
            <p className="text-gray-600">View your performance across all subjects</p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-lg mb-6 text-center">
              {error}
            </div>
          )}

          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600 mx-auto mb-4"></div>
              <p className="text-gray-700">Loading your results...</p>
            </div>
          ) : results.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-4xl mb-4">📊</div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">No Results Available</h3>
              <p className="text-gray-600">Your results will appear here once they are published by your teachers.</p>
            </div>
          ) : (
            <>
             
              {/* Results Grid */}
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {results.map((item) => (
                  <div key={item.id} className="bg-gray-50 border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-all">
                    <div className="flex items-center justify-between mb-4">
                      <div className="text-2xl">📚</div>
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        item.marks >= 80 ? 'bg-green-100 text-green-800' :
                        item.marks >= 60 ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {item.marks >= 80 ? 'Excellent' : item.marks >= 60 ? 'Good' : 'Needs Improvement'}
                      </span>
                    </div>
                    
                    <h4 className="text-lg font-semibold text-gray-900 mb-2">
                      {item.subject__name}
                    </h4>
                    
                    <div className="mb-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-gray-700 font-medium">Marks:</span>
                        <span className="text-2xl font-bold text-gray-800">{item.marks}</span>
                      </div>
                      
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${
                            item.marks >= 80 ? 'bg-green-500' :
                            item.marks >= 60 ? 'bg-yellow-500' :
                            'bg-red-500'
                          }`}
                          style={{ width: `${item.marks}%` }}
                        ></div>
                      </div>
                      
                      <div className="text-xs text-gray-600 text-center">
                        {item.marks}/100
                      </div>
                    </div>
                    
                   
                  </div>
                ))}
              </div>

            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default StudentResults; 