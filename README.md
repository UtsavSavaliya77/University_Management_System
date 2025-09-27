# 🏫 UniPortal - University Management System

A comprehensive university management system with hierarchical role-based access control, featuring a Django REST API backend and React frontend. The system manages four distinct portals: Admin, HOD, Staff, and Students with a secure approval-based registration workflow.

## 🚀 System Overview

UniPortal is a modern, full-stack university management system designed to streamline academic operations through a hierarchical role-based access control system. The platform provides separate portals for different user types, ensuring secure and organized management of university resources.

### Key Features

- **Four-Portal Architecture**: Admin, HOD, Staff, and Student portals
- **Hierarchical Access Control**: Role-based permissions with approval workflows
- **Real-time Management**: Attendance, results, leave management, and feedback systems
- **Modern UI/UX**: Responsive design with Tailwind CSS
- **Secure Authentication**: Session-based authentication with role validation
- **Approval Workflows**: Controlled user registration and leave management

## 🏗️ Technical Architecture

### Backend
- **Framework**: Django + Django REST Framework
- **Database**: SQLite (development) / PostgreSQL (production ready)
- **Authentication**: Custom User Model with role-based access
- **API**: RESTful API with CORS support

### Frontend
- **Framework**: React 18 with Vite
- **Styling**: Tailwind CSS
- **Routing**: React Router DOM
- **HTTP Client**: Axios
- **Charts**: Chart.js with React Chart.js 2

## 👥 User Roles & Permissions

### 1. Admin Portal (User Type: '1' - Highest Authority)
- Approve/Reject Student and Staff registration requests
- View registration approval/rejection history
- Manage Courses: Add course (name + duration)
- Manage HODs: Add HOD, Assign 1 HOD per Course
- Manage Staff: Assign Staff to a Course
- System-wide oversight and control

### 2. HOD Portal (User Type: '2' - Course-Level Management)
- Assigned to exactly 1 Course by Admin
- Manage Course: Update name, duration of assigned course
- Manage Students: View all students of their course
- Manage Subjects: Add/edit/delete subjects under their course
- Manage Staff Assignments: Assign course staff to subjects
- Attendance Management: View/monitor attendance for course students
- Results Management: Upload/manage results for course students
- Leave Management: Approve/reject staff + student leaves
- Feedback Management: View subject feedback and respond

### 3. Staff Portal (User Type: '3' - Subject-Level Operations)
- Assigned to a Course by Admin
- Assigned to specific Subjects by HOD
- Take attendance for assigned subjects
- Enter results for assigned subjects
- Apply for leave (approval by HOD)
- Submit feedback (to Admin/HOD)

### 4. Student Portal (User Type: '4' - End User Access)
- Register with course selection (approval by Admin)
- View attendance (overall + subject-wise)
- View results
- Submit subject-based feedback
- Access course information and academic records

## 🛠️ Installation & Setup

### Prerequisites
- Python 3.8+
- Node.js 16+
- npm or yarn

### Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Create virtual environment**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Apply database migrations**
   ```bash
   python manage.py migrate
   ```

5. **Create superuser account**
   ```bash
   python manage.py createsuperuser
   ```

6. **Start development server**
   ```bash
   python manage.py runserver
   ```

The backend will be available at `http://localhost:8000`

### Frontend Setup

1. **Navigate to client directory**
   ```bash
   cd client
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

The frontend will be available at `http://localhost:5173`

### Production Build

1. **Build frontend for production**
   ```bash
   cd client
   npm run build
   ```

2. **Serve static files** (configure your web server to serve the `dist` folder)

## 📁 Project Structure

```
FinalUniPortal_GP/
├── backend/                    # Django backend
│   ├── core/                   # Main Django app
│   │   ├── models.py          # Database models
│   │   ├── views.py           # API views
│   │   ├── urls.py            # URL routing
│   │   └── management/        # Custom Django commands
│   ├── school_management/     # Django project settings
│   ├── requirements.txt       # Python dependencies
│   └── db.sqlite3            # SQLite database
├── client/                    # React frontend
│   ├── src/
│   │   ├── components/        # React components
│   │   ├── App.jsx           # Main app component
│   │   └── main.jsx          # Entry point
│   ├── package.json          # Node.js dependencies
│   └── vite.config.js        # Vite configuration
└── README.md                 # This file
```

## 🔧 Key Components

### Backend Models
- **CustomUser**: Extended user model with role-based access
- **Courses**: Academic programs with duration
- **HODs**: Head of Department assignments
- **Staffs**: Faculty members assigned to courses
- **Students**: Student records with course enrollment
- **Subjects**: Course subjects managed by HODs
- **Attendance**: Attendance tracking system
- **LeaveReportStaff**: Staff leave applications
- **FeedBackStudent/Staff**: Feedback system
- **StudentResult**: Academic results management

### Frontend Components
- **Authentication**: Login/Register components for each user type
- **Dashboards**: Role-specific dashboard components
- **Management**: CRUD operations for various entities
- **Reports**: Attendance, results, and feedback views
- **Navigation**: Protected routes with role-based access

## 🔐 Security Features

- **Role-based Access Control**: Hierarchical permissions system
- **Session Management**: Secure authentication with session cookies
- **CORS Protection**: Configured for secure cross-origin requests
- **Input Validation**: Server-side validation for all inputs
- **Audit Trail**: Complete history of approval decisions
- **Password Security**: Django's built-in password validation

## 🚀 API Endpoints

### Authentication
- `POST /api/login/` - User authentication
- `POST /api/logout/` - User logout
- `POST /api/register/` - User registration

### Admin Endpoints
- `GET /api/admin/dashboard/` - Admin dashboard data
- `GET /api/pending-registrations/` - Pending registrations
- `POST /api/approve-registration/` - Approve/reject registrations
- `GET /api/courses/` - Course management
- `POST /api/courses/` - Create course
- `GET /api/hods/` - HOD management
- `POST /api/hods/` - Create HOD

### HOD Endpoints
- `GET /api/hod_manage_students/` - Course students
- `GET /api/hod_manage_attendance/` - Attendance management
- `POST /api/hod_manage_attendance/` - Mark attendance
- `GET /api/hod_manage_results/` - Results management
- `POST /api/hod_manage_results/` - Add results
- `GET /api/hod_manage_leaves/` - Leave management
- `POST /api/hod_manage_leaves/` - Approve/reject leaves
- `GET /api/hod_manage_feedback/` - Feedback management
- `POST /api/hod_manage_feedback/` - Reply to feedback

### Staff Endpoints
- `GET /api/staff/dashboard/` - Staff dashboard
- `GET /api/staff/attendance/` - Take attendance
- `POST /api/staff/attendance/` - Submit attendance
- `GET /api/staff/results/` - Enter results
- `POST /api/staff/results/` - Submit results
- `POST /api/staff/leave/` - Apply for leave
- `POST /api/staff/feedback/` - Submit feedback

### Student Endpoints
- `GET /api/student/dashboard/` - Student dashboard
- `GET /api/student/attendance/` - View attendance
- `GET /api/student/results/` - View results
- `POST /api/student/feedback/` - Submit feedback

## 🎨 UI/UX Features

- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **Modern Interface**: Clean, intuitive design with smooth animations
- **Role-based Navigation**: Contextual menus based on user permissions
- **Real-time Updates**: Dynamic content updates without page refresh
- **Accessibility**: WCAG compliant design patterns
- **Charts & Analytics**: Visual data representation with Chart.js

## 🔄 Workflow Examples

### Student Registration Workflow
1. Student registers with course selection → Status: PENDING
2. Admin reviews registration request
3. Admin approves/rejects registration
4. Approved student is automatically linked to selected course

### Course Management Workflow
1. Admin creates course and assigns HOD
2. HOD adds subjects under their course
3. HOD assigns course staff to specific subjects
4. Staff can only work on subjects assigned by their course HOD

### Daily Operations Workflow
1. Staff manage attendance & results for assigned subjects
2. Students view attendance, results, and submit feedback
3. HOD handles feedback responses, leave approvals, results oversight
4. Admin monitors registration and course assignments

## 🛡️ Security Considerations

- All API endpoints require authentication
- Role-based access control enforced at both frontend and backend
- CSRF protection for state-changing operations
- Input validation and sanitization
- Secure session management
- Audit logging for sensitive operations

## 🚀 Deployment

### Backend Deployment
1. Configure production database (PostgreSQL recommended)
2. Set up environment variables
3. Configure static file serving
4. Set up reverse proxy (Nginx)
5. Use WSGI server (Gunicorn)

### Frontend Deployment
1. Build production assets: `npm run build`
2. Serve static files from `dist` folder
3. Configure API endpoints for production
4. Set up CDN for static assets

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 📞 Support

For support and questions:
- Email: info@uniportal.edu
- Phone: +1 234 567 8900
- Address: 456 University Avenue, City, Country

## 🎯 Future Enhancements

- [ ] Mobile app development
- [ ] Advanced reporting and analytics
- [ ] Integration with external systems
- [ ] Multi-language support
- [ ] Advanced notification system
- [ ] Document management system
- [ ] Video conferencing integration
- [ ] AI-powered insights and recommendations

---

**UniPortal** - Empowering education through innovation and technology. Join us in shaping the future of learning.
