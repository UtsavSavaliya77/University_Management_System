import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { AcademicCapIcon, EnvelopeIcon, LockClosedIcon, UserIcon, HomeIcon, BookOpenIcon, PhoneIcon } from '@heroicons/react/24/outline';

function StudentRegister() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    first_name: '',
    last_name: '',
    address: '',
    course: '',
    gender: '',
    mobile_number: ''
  });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(false);
  const [courses, setCourses] = useState([]);
  const [coursesLoading, setCoursesLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Fetch available courses
    const fetchCourses = async () => {
      try {
        setCoursesLoading(true);
        // Try the public courses endpoint first, fallback to manage_courses if needed
        let response = await fetch('/api/public_courses/', { 
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          }
        });
        
        // If public endpoint doesn't exist, try the manage_courses endpoint
        if (response.status === 404) {
          console.log('Public courses endpoint not found, trying manage_courses...');
          response = await fetch('/api/manage_courses/', { 
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
            }
          });
        }
        
        if (response.ok) {
          const data = await response.json();
          
          if (data.status === 'success' && data.courses) {
            setCourses(data.courses);
            console.log('Courses loaded:', data.courses);
          } else if (Array.isArray(data)) {
            // Handle case where API returns array directly
            setCourses(data);
            console.log('Courses loaded (array format):', data);
          } else {
            console.error('Unexpected API response format:', data);
            // Fallback to sample courses if API format is unexpected
            setCourses([
              { id: 1, name: 'Computer Science' },
              { id: 2, name: 'Information Technology' },
              { id: 3, name: 'Software Engineering' },
              { id: 4, name: 'Data Science' }
            ]);
            setError('Using sample courses. Please contact administrator to configure actual courses.');
          }
        } else {
          console.error('Failed to load courses:', response.status, response.statusText);
          // Fallback to sample courses if API fails
          setCourses([
            { id: 1, name: 'Computer Science' },
            { id: 2, name: 'Information Technology' },
            { id: 3, name: 'Software Engineering' },
            { id: 4, name: 'Data Science' }
          ]);
          setError('Using sample courses. Please contact administrator to configure actual courses.');
        }
      } catch (err) {
        console.error('Error fetching courses:', err);
        // Fallback to sample courses if network error
        setCourses([
          { id: 1, name: 'Computer Science' },
          { id: 2, name: 'Information Technology' },
          { id: 3, name: 'Software Engineering' },
          { id: 4, name: 'Data Science' }
        ]);
        setError('Using sample courses due to connection error. Please contact administrator.');
      } finally {
        setCoursesLoading(false);
      }
    };

    fetchCourses();
  }, []);

  // Validate all fields and return an errors object
  const validate = (values) => {
    const errs = {};
    const emailRegex = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i;
    const nameRegex = /^[A-Za-z\s]{2,50}$/;
    const phoneRegex = /^[1-9][0-9]{9}$/;
    const notOnlyDigits = /^(?!\d+$).+/;
    const pwdLen = values.password?.length || 0;
    const hasUpper = /[A-Z]/.test(values.password || '');
    const hasLower = /[a-z]/.test(values.password || '');
    const hasNum = /[0-9]/.test(values.password || '');
    const hasSym = /[^A-Za-z0-9]/.test(values.password || '');

    // Email
    if (!values.email?.trim()) errs.email = 'Email is required';
    else if (!emailRegex.test(values.email.trim())) errs.email = 'Enter a valid email';

    // First name
    if (!values.first_name?.trim()) errs.first_name = 'First name is required';
    else if (!nameRegex.test(values.first_name.trim())) errs.first_name = 'Only letters and spaces, 2-50 chars';

    // Last name
    if (!values.last_name?.trim()) errs.last_name = 'Last name is required';
    else if (!nameRegex.test(values.last_name.trim())) errs.last_name = 'Only letters and spaces, 2-50 chars';

    // Mobile
    if (!values.mobile_number?.trim()) errs.mobile_number = 'Mobile number is required';
    else if (!phoneRegex.test(values.mobile_number.trim())) errs.mobile_number = 'Enter 10 digits, not starting with 0';

    // Course
    if (!values.course) errs.course = 'Please select a course';

    // Gender
    if (!values.gender) errs.gender = 'Please select gender';

    // Address
    if (!values.address?.trim()) errs.address = 'Address is required';
    else if (values.address.trim().length < 10) errs.address = 'Address must be at least 10 characters';
    else if (!notOnlyDigits.test(values.address.trim())) errs.address = 'Address cannot be numbers only';

    // Password
    if (!values.password) errs.password = 'Password is required';
    else if (pwdLen < 8 || !hasUpper || !hasLower || !hasNum || !hasSym) {
      errs.password = 'Min 8 chars with upper, lower, number, and symbol';
    }

    // Confirm password
    if (!values.confirmPassword) errs.confirmPassword = 'Confirm your password';
    else if (values.password !== values.confirmPassword) errs.confirmPassword = 'Passwords do not match';

    return errs;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const next = { ...formData, [name]: value };
    setFormData(next);
    // Live-validate changed field only
    const errs = validate(next);
    setFieldErrors((prev) => ({ ...prev, [name]: errs[name] }));
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched((t) => ({ ...t, [name]: true }));
    const errs = validate(formData);
    setFieldErrors((prev) => ({ ...prev, [name]: errs[name] }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    // Full validation on submit
    const errs = validate(formData);
    setFieldErrors(errs);
    setTouched({
      email: true,
      password: true,
      confirmPassword: true,
      first_name: true,
      last_name: true,
      address: true,
      course: true,
      gender: true,
      mobile_number: true,
    });
    if (Object.keys(errs).length > 0) {
      setError('Please fix the highlighted errors');
      setLoading(false);
      return;
    }
    
    try {
      const response = await axios.post('/api/public_register_student/', {
        email: formData.email.trim(),
        password: formData.password,
        first_name: formData.first_name.trim(),
        last_name: formData.last_name.trim(),
        address: formData.address.trim(),
        course: formData.course,
        gender: formData.gender,
        mobile_number: formData.mobile_number.trim()
      }, {
        withCredentials: true
      });
      
      if (response.data.status === 'success') {
        alert('Registration submitted successfully! Please wait for HOD approval. You will be able to login once your account is approved.');
        navigate('/student-login');
      } else {
        setError(response.data.message || 'Registration failed');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 py-12 px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-center">
      <div className="w-full max-w-2xl mx-auto">
        <div className="bg-white shadow-2xl rounded-2xl px-10 py-10 flex flex-col items-center border border-gray-200">
          <div className="flex flex-col items-center mb-6">
            <span className="text-5xl mb-2">🎓</span>
            <h2 className="text-3xl font-extrabold text-gray-900 mb-1">Student Registration</h2>
            <p className="text-gray-600 text-sm">Create your student account</p>
          </div>
          
          <form className="w-full" onSubmit={handleSubmit}>
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6 text-center">
                {error}
              </div>
            )}
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="relative">
                <EnvelopeIcon className="h-5 w-5 text-gray-500 absolute left-3 top-3.5 pointer-events-none" />
                <input 
                  id="email" 
                  name="email" 
                  type="email" 
                  required 
                  pattern="[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,4}"
                  title="Please enter a valid email address"
                  value={formData.email} 
                  onChange={handleChange} 
                  onBlur={handleBlur}
                  aria-invalid={touched.email && !!fieldErrors.email}
                  className={`pl-10 pr-3 py-2 block w-full border rounded-lg shadow-sm focus:outline-none text-gray-900 placeholder-gray-400 bg-white ${touched.email && fieldErrors.email ? 'border-red-500 focus:ring-2 focus:ring-red-500 focus:border-red-500' : 'border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-teal-500'}`} 
                  placeholder="Email address *" 
                />
                {touched.email && fieldErrors.email && (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.email}</p>
                )}
              </div>
              
              <div className="relative">
                <UserIcon className="h-5 w-5 text-gray-500 absolute left-3 top-3.5 pointer-events-none" />
                <input 
                  id="first_name" 
                  name="first_name" 
                  type="text" 
                  required 
                  pattern="[A-Za-z\s]+"
                  title="Please enter only alphabets and spaces"
                  minLength="2"
                  value={formData.first_name} 
                  onChange={handleChange} 
                  onBlur={handleBlur}
                  aria-invalid={touched.first_name && !!fieldErrors.first_name}
                  className={`pl-10 pr-3 py-2 block w-full border rounded-lg shadow-sm focus:outline-none text-gray-900 placeholder-gray-400 bg-white ${touched.first_name && fieldErrors.first_name ? 'border-red-500 focus:ring-2 focus:ring-red-500 focus:border-red-500' : 'border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-teal-500'}`} 
                  placeholder="First Name *" 
                />
                {touched.first_name && fieldErrors.first_name && (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.first_name}</p>
                )}
              </div>
              
              <div className="relative">
                <UserIcon className="h-5 w-5 text-gray-500 absolute left-3 top-3.5 pointer-events-none" />
                <input 
                  id="last_name" 
                  name="last_name" 
                  type="text" 
                  required 
                  pattern="[A-Za-z\s]+"
                  title="Please enter only alphabets and spaces"
                  minLength="2"
                  value={formData.last_name} 
                  onChange={handleChange} 
                  onBlur={handleBlur}
                  aria-invalid={touched.last_name && !!fieldErrors.last_name}
                  className={`pl-10 pr-3 py-2 block w-full border rounded-lg shadow-sm focus:outline-none text-gray-900 placeholder-gray-400 bg-white ${touched.last_name && fieldErrors.last_name ? 'border-red-500 focus:ring-2 focus:ring-red-500 focus:border-red-500' : 'border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-teal-500'}`} 
                  placeholder="Last Name *" 
                />
                {touched.last_name && fieldErrors.last_name && (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.last_name}</p>
                )}
              </div>
              
              <div className="relative">
                <PhoneIcon className="h-5 w-5 text-gray-500 absolute left-3 top-3.5 pointer-events-none" />
                <input 
                required
                  id="mobile_number" 
                  name="mobile_number" 
                  type="tel" 
                  pattern="[1-9][0-9]{9}"
                  title="Please enter a 10-digit phone number that doesn't start with 0"
                  minLength="10"
                  maxLength="10"
                  value={formData.mobile_number} 
                  onChange={handleChange} 
                  onBlur={handleBlur}
                  aria-invalid={touched.mobile_number && !!fieldErrors.mobile_number}
                  className={`pl-10 pr-3 py-2 block w-full border rounded-lg shadow-sm focus:outline-none text-gray-900 placeholder-gray-400 bg-white ${touched.mobile_number && fieldErrors.mobile_number ? 'border-red-500 focus:ring-2 focus:ring-red-500 focus:border-red-500' : 'border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-teal-500'}`} 
                  placeholder="Mobile Number" 
                />
                {touched.mobile_number && fieldErrors.mobile_number && (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.mobile_number}</p>
                )}
              </div>
              
              <div className="relative">
                <BookOpenIcon className="h-5 w-5 text-gray-500 absolute left-3 top-3.5 pointer-events-none" />
                <select 
                  id="course" 
                  name="course" 
                  required 
                  value={formData.course} 
                  onChange={handleChange} 
                  onBlur={handleBlur}
                  aria-invalid={touched.course && !!fieldErrors.course}
                  className={`pl-10 pr-3 py-2 block w-full border rounded-lg shadow-sm focus:outline-none text-gray-900 bg-white ${touched.course && fieldErrors.course ? 'border-red-500 focus:ring-2 focus:ring-red-500 focus:border-red-500' : 'border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-teal-500'}`}
                  disabled={coursesLoading}
                >
                  <option value="">
                    {coursesLoading ? 'Loading courses...' : 'Select Course *'}
                  </option>
                  {courses.map(course => (
                    <option key={course.id} value={course.id}>
                      {course.name}
                    </option>
                  ))}
                </select>
                {touched.course && fieldErrors.course && (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.course}</p>
                )}
                {coursesLoading && (
                  <div className="text-xs text-gray-500 mt-1">Loading available courses...</div>
                )}
                {!coursesLoading && courses.length === 0 && (
                  <div className="text-xs text-red-500 mt-1">
                    No courses available for registration. All courses currently have active students. Please contact the administrator.
                  </div>
                )}
              </div>

              <div className="relative">
                <UserIcon className="h-5 w-5 text-gray-500 absolute left-3 top-3.5 pointer-events-none" />
                <select 
                  id="gender" 
                  name="gender" 
                  required 
                  value={formData.gender} 
                  onChange={handleChange} 
                  onBlur={handleBlur}
                  aria-invalid={touched.gender && !!fieldErrors.gender}
                  className={`pl-10 pr-3 py-2 block w-full border rounded-lg shadow-sm focus:outline-none text-gray-900 bg-white ${touched.gender && fieldErrors.gender ? 'border-red-500 focus:ring-2 focus:ring-red-500 focus:border-red-500' : 'border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-teal-500'}`}
                >
                  <option value="">Select Gender *</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
                {touched.gender && fieldErrors.gender && (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.gender}</p>
                )}
              </div>
              
              <div className="md:col-span-2 relative">
                <HomeIcon className="h-5 w-5 text-gray-500 absolute left-3 top-3.5 pointer-events-none" />
                <textarea 
                  id="address" 
                  name="address" 
                  required 
                  rows="3" 
                  pattern="^(?!\d+$).*"
                  title="Address must not be numeric only"
                  minLength="10"
                  value={formData.address} 
                  onChange={handleChange} 
                  onBlur={handleBlur}
                  aria-invalid={touched.address && !!fieldErrors.address}
                  className={`pl-10 pr-3 py-2 block w-full border rounded-lg shadow-sm focus:outline-none text-gray-900 placeholder-gray-400 bg-white ${touched.address && fieldErrors.address ? 'border-red-500 focus:ring-2 focus:ring-red-500 focus:border-red-500' : 'border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-teal-500'}`} 
                  placeholder="Address *" 
                />
                {touched.address && fieldErrors.address && (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.address}</p>
                )}
              </div>
              
              <div className="relative">
                <LockClosedIcon className="h-5 w-5 text-gray-500 absolute left-3 top-3.5 pointer-events-none" />
                <input 
                  id="password" 
                  name="password" 
                  type="password" 
                  required 
                  value={formData.password} 
                  onChange={handleChange} 
                  onBlur={handleBlur}
                  aria-invalid={touched.password && !!fieldErrors.password}
                  className={`pl-10 pr-3 py-2 block w-full border rounded-lg shadow-sm focus:outline-none text-gray-900 placeholder-gray-400 bg-white ${touched.password && fieldErrors.password ? 'border-red-500 focus:ring-2 focus:ring-red-500 focus:border-red-500' : 'border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-teal-500'}`} 
                  placeholder="Password *" 
                />
                {touched.password && fieldErrors.password && (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.password}</p>
                )}
              </div>
              
              <div className="relative">
                <LockClosedIcon className="h-5 w-5 text-gray-500 absolute left-3 top-3.5 pointer-events-none" />
                <input 
                  id="confirmPassword" 
                  name="confirmPassword" 
                  type="password" 
                  required 
                  value={formData.confirmPassword} 
                  onChange={handleChange} 
                  onBlur={handleBlur}
                  aria-invalid={touched.confirmPassword && !!fieldErrors.confirmPassword}
                  className={`pl-10 pr-3 py-2 block w-full border rounded-lg shadow-sm focus:outline-none text-gray-900 placeholder-gray-400 bg-white ${touched.confirmPassword && fieldErrors.confirmPassword ? 'border-red-500 focus:ring-2 focus:ring-red-500 focus:border-red-500' : 'border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-teal-500'}`} 
                  placeholder="Confirm Password *" 
                />
                {touched.confirmPassword && fieldErrors.confirmPassword && (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.confirmPassword}</p>
                )}
              </div>
            </div>
            
            <div className="mt-6">
              <button
                type="submit"
                disabled={loading || coursesLoading || Object.keys(fieldErrors).length > 0}
                className="w-full py-3 px-4 rounded-lg text-white font-semibold bg-teal-600 hover:bg-teal-700 transition-all shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 disabled:opacity-60"
              >
                {loading ? 'Creating Account...' : 'Create Account'}
              </button>
            </div>
            
            <div className="text-center mt-4">
              <p className="text-sm text-gray-600">
                Already have an account?{' '}
                <Link to="/student-login" className="font-medium text-teal-600 hover:text-teal-700 transition-colors">Login here</Link>
              </p>
              <Link to="/" className="text-sm text-gray-600 hover:text-gray-700 transition-colors mt-2 block">← Back to Home</Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default StudentRegister; 