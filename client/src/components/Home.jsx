import React from 'react';
import { useNavigate, Link } from 'react-router-dom';

export default function Home() {
  const navigate = useNavigate();
  
  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Navigation Bar */}
      <nav className="bg-[#134E4A] text-white py-6 shadow-xl">
        <div className="container mx-auto px-6 flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-[#0D9488] rounded-full flex items-center justify-center shadow-lg">
              <span className="text-3xl">🎓</span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-white">UniPortal</h1>
          </div>
          
          <div className="hidden md:flex space-x-8">
            <button 
              onClick={() => navigate('/student-login')} 
              className="hover:text-[#F59E0B] transition-all duration-300 font-semibold text-lg px-4 py-2 rounded-lg hover:bg-white/10"
            >
              Student Portal
            </button>
            <button 
              onClick={() => navigate('/staff-login')} 
              className="hover:text-[#F59E0B] transition-all duration-300 font-semibold text-lg px-4 py-2 rounded-lg hover:bg-white/10"
            >
              Staff Portal
            </button>
            <button 
              onClick={() => navigate('/hod-login')} 
              className="hover:text-[#F59E0B] transition-all duration-300 font-semibold text-lg px-4 py-2 rounded-lg hover:bg-white/10"
            >
              HOD Portal
            </button>
            <button 
              onClick={() => navigate('/admin-login')} 
              className="hover:text-[#F59E0B] transition-all duration-300 font-semibold text-lg px-4 py-2 rounded-lg hover:bg-white/10"
            >
              Admin Portal
            </button>
          </div>
          
          {/* Mobile menu button */}
          <div className="md:hidden">
            <button className="text-white hover:text-[#F59E0B] transition-colors duration-200">
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section: two-column, left text + right image */}
      <section className="flex-1 flex items-stretch bg-white m-0 p-0">
        <div className="grid grid-cols-1 md:grid-cols-2 w-full min-h-screen">
          {/* Left: Text */}
          <div className="flex items-center">
            <div className="w-full px-4 sm:px-6 md:px-10 py-6">
              <h2 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-slate-800 tracking-tight leading-tight">
                Welcome to <span className="text-accent">UniPortal</span>
              </h2>
              <p className="mt-6 text-gray-600 text-base sm:text-2xl max-w-xl">
                Excellence in Education, Innovation, and Research. Empowering students and faculty to shape the future.
              </p>
              <div className="mt-8">
                
              </div>
            </div>
          </div>

          {/* Right: Image */}
          <div className="relative m-0 p-0 overflow-hidden">
            <img
              src="/unnamed (1).png"
              alt="University building"
              className="absolute inset-0 w-full h-full object-cover object-left-top"
            />
          </div>
        </div>
      </section>

      
      {/* Features Section */}
      <section className="py-20 bg-gray-200">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">Why Choose UniPortal?</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Experience world-class education with cutting-edge technology and dedicated support
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 max-w-7xl mx-auto">
            {/* Card 1: Academic Excellence */}
            <div className="bg-white rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-3 p-10 text-center border border-[#F8FAFC] group">
              <div className="w-24 h-24 bg-gradient-to-br from-[#0D9488] to-[#134E4A] rounded-full flex items-center justify-center mx-auto mb-8 shadow-lg group-hover:shadow-xl transition-all duration-300">
                <span className="text-4xl">🎯</span>
              </div>
              <h3 className="text-2xl font-bold text-[#134E4A] mb-6">Academic Excellence</h3>
              <p className="text-[#1E293B] leading-relaxed text-lg">
                Rigorous curriculum designed by industry experts and academic leaders to ensure the highest quality education
              </p>
              <div className="mt-8 pt-8 border-t border-[#F8FAFC]">
                <div className="flex justify-center space-x-3">
                  <div className="w-3 h-3 bg-[#0D9488] rounded-full"></div>
                  <div className="w-3 h-3 bg-[#0D9488] rounded-full"></div>
                  <div className="w-3 h-3 bg-[#0D9488] rounded-full"></div>
                </div>
              </div>
            </div>
            
            {/* Card 2: Modern Technology */}
            <div className="bg-white rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-3 p-10 text-center border border-[#F8FAFC] group">
              <div className="w-24 h-24 bg-gradient-to-br from-[#F59E0B] to-[#D97706] rounded-full flex items-center justify-center mx-auto mb-8 shadow-lg group-hover:shadow-xl transition-all duration-300">
                <span className="text-4xl">💻</span>
              </div>
              <h3 className="text-2xl font-bold text-[#134E4A] mb-6">Modern Technology</h3>
              <p className="text-[#1E293B] leading-relaxed text-lg">
                State-of-the-art digital platform for seamless learning and management with intuitive user experience
              </p>
              <div className="mt-8 pt-8 border-t border-[#F8FAFC]">
                <div className="flex justify-center space-x-3">
                  <div className="w-3 h-3 bg-[#F59E0B] rounded-full"></div>
                  <div className="w-3 h-3 bg-[#F59E0B] rounded-full"></div>
                  <div className="w-3 h-3 bg-[#F59E0B] rounded-full"></div>
                </div>
              </div>
            </div>
            
            {/* Card 3: Personal Support */}
            <div className="bg-white rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-3 p-10 text-center border border-[#F8FAFC] group">
              <div className="w-24 h-24 bg-gradient-to-br from-[#0D9488] to-[#134E4A] rounded-full flex items-center justify-center mx-auto mb-8 shadow-lg group-hover:shadow-xl transition-all duration-300">
                <span className="text-4xl">🤝</span>
              </div>
              <h3 className="text-2xl font-bold text-[#134E4A] mb-6">Personal Support</h3>
              <p className="text-[#1E293B] leading-relaxed text-lg">
                Dedicated staff and faculty committed to your success with personalized guidance and mentorship
              </p>
              <div className="mt-8 pt-8 border-t border-[#F8FAFC]">
                <div className="flex justify-center space-x-3">
                  <div className="w-3 h-3 bg-[#0D9488] rounded-full"></div>
                  <div className="w-3 h-3 bg-[#0D9488] rounded-full"></div>
                  <div className="w-3 h-3 bg-[#0D9488] rounded-full"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-24 bg-gradient-to-r from-[#0D9488] to-[#134E4A]">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-center gap-16 text-center">
            <div className="flex-1">
              <div className="text-5xl font-bold text-[#F59E0B] mb-3 drop-shadow-lg">10,000+</div>
              <div className="text-xl text-white font-medium">Active Students</div>
            </div>
            <div className="flex-1">
              <div className="text-5xl font-bold text-[#F59E0B] mb-3 drop-shadow-lg">800+</div>
              <div className="text-xl text-white font-medium">Faculty & Staff</div>
            </div>
            <div className="flex-1">
              <div className="text-5xl font-bold text-[#F59E0B] mb-3 drop-shadow-lg">150+</div>
              <div className="text-xl text-white font-medium">Programs Offered</div>
            </div>
            <div className="flex-1">
              <div className="text-5xl font-bold text-[#F59E0B] mb-3 drop-shadow-lg">50+</div>
              <div className="text-xl text-white font-medium">Research Centers</div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#1E293B] text-white py-16">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-start gap-12">
            <div className="flex-1">
              <div className="flex items-center space-x-4 mb-6">
                <div className="w-12 h-12 bg-[#0D9488] rounded-full flex items-center justify-center shadow-lg">
                  <span className="text-xl">🎓</span>
                </div>
                <h3 className="text-2xl font-bold text-white">UniPortal</h3>
              </div>
              <p className="text-white/80 max-w-md text-lg leading-relaxed">
                Empowering education through innovation and technology. Join us in shaping the future of learning.
              </p>
            </div>
            
            <div className="text-center md:text-right">
              <h4 className="text-xl font-semibold mb-6 text-[#F59E0B]">Contact Information</h4>
              <div className="space-y-3 text-white/80 text-lg">
                <p>456 University Avenue, City, Country</p>
                <p>Email: info@uniportal.edu</p>
                <p>Phone: +1 234 567 8900</p>
              </div>
            </div>
          </div>
          
          <div className="border-t border-white/20 mt-12 pt-8 text-center text-white/60">
            <p className="text-lg">&copy; 2024 UniPortal. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}