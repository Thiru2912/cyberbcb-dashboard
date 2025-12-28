# CyberBCB - Monorepo Project

A comprehensive cybersecurity assessment platform with separate Admin and Student interfaces, unified under a single monorepo architecture.

## 📁 Project Structure

```
cyberbcb-main/
├── frontend/
│   ├── admin/          # Admin Dashboard Interface (Port: 5174)
│   │   ├── src/
│   │   │   ├── pages/
│   │   │   │   ├── admin/      # Admin-specific pages
│   │   │   │   ├── Login.jsx
│   │   │   │   ├── Signup.jsx
│   │   │   │   └── VerifyOtp.jsx
│   │   │   └── ...
│   │   └── package.json
│   │
│   └── student/        # Student Portal Interface (Port: 5173)
│       ├── src/
│       │   ├── pages/
│       │   │   ├── Dashboard.jsx
│       │   │   ├── Assessment.jsx
│       │   │   ├── PreAssessment.jsx
│       │   │   ├── Profile.jsx
│       │   │   └── ...
│       │   └── ...
│       └── package.json
│
├── backend/             # Shared Backend Server (Port: 5000)
│   ├── routes/
│   │   ├── auth.js          # Student authentication
│   │   ├── adminAuth.js     # Admin authentication (with OTP)
│   │   ├── assessments.js   # Assessment management
│   │   └── preAssessment.js # Pre-assessment routes
│   ├── utils/
│   │   ├── mailer.js        # Email utilities
│   │   └── otp-delivery.js  # OTP delivery methods
│   ├── db.js
│   ├── server.js
│   └── package.json
│
└── package.json        # Root workspace configuration
```

## 🚀 Features

### Admin Interface
- **Dashboard Overview**: Analytics, statistics, and activity monitoring
- **Student Management**: View and manage student accounts
- **Employer Management**: Manage employer accounts and job postings
- **OTP-based Authentication**: Secure two-factor authentication
- **Student Portal Access**: Direct navigation to student interface

### Student Interface
- **Pre-Assessment**: Initial skill assessment
- **Assessments**: Multiple cybersecurity assessments
- **Profile Management**: Complete profile with skills and qualifications
- **Results & Analytics**: View assessment results and recommendations
- **Dashboard**: Personalized dashboard with progress tracking

### Shared Backend
- **Unified API**: Single backend serving both interfaces
- **Separate Auth Routes**: `/api/auth` for students, `/api/admin/auth` for admins
- **Database Integration**: MySQL database with connection pooling
- **Email Services**: OTP delivery via email

## 🛠️ Setup Instructions

### Prerequisites
- Node.js (v18 or higher)
- MySQL Server
- npm or yarn

### 1. Clone and Install Dependencies

```bash
# Install root dependencies
npm install

# Install all workspace dependencies
npm run install:all
```

Or manually install in each workspace:
```bash
cd frontend/admin && npm install
cd ../student && npm install
cd ../../backend && npm install
```

### 2. Database Setup

1. Create a MySQL database:
```sql
CREATE DATABASE admin_auth;
```

2. Update database credentials in `backend/.env`:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=admin_auth
PORT=5000
```

3. (Optional) Set up email for OTP:
```env
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
```

### 3. Run the Application

#### Option 1: Run All Services Together
```bash
npm run dev
```

This will start:
- Backend server on `http://localhost:5000`
- Admin frontend on `http://localhost:5174`
- Student frontend on `http://localhost:5173`

#### Option 2: Run Services Individually

**Backend:**
```bash
npm run dev:backend
# or
cd backend && npm run dev
```

**Admin Frontend:**
```bash
npm run dev:admin
# or
cd frontend/admin && npm run dev
```

**Student Frontend:**
```bash
npm run dev:student
# or
cd frontend/student && npm run dev
```

## 📡 API Endpoints

### Student Endpoints
- `POST /api/auth/signup` - Student registration
- `POST /api/auth/login` - Student login
- `GET /api/auth/profile/:userId` - Get user profile
- `PUT /api/auth/profile/:userId` - Update user profile
- `POST /api/auth/forgot-password` - Password reset
- `GET /api/assessments` - Get all assessments
- `GET /api/assessments/:id/questions` - Get assessment questions
- `POST /api/assessments/:id/submit` - Submit assessment
- `GET /api/pre-assessment/questions` - Get pre-assessment questions
- `POST /api/pre-assessment/submit` - Submit pre-assessment

### Admin Endpoints
- `POST /api/admin/auth/signup` - Admin registration
- `POST /api/admin/auth/login` - Admin login (returns OTP)
- `POST /api/admin/auth/verify-otp` - Verify OTP and authenticate

### Health Check
- `GET /api/health` - Server health status

## 🔗 Navigation Between Interfaces

### From Admin to Student Portal
1. Navigate to the Admin Dashboard
2. Go to "Students" section
3. Click "Open Student Portal" button
4. Student portal opens in a new tab at `http://localhost:5173`

## 🏗️ Architecture

### Monorepo Benefits
- **Code Sharing**: Shared backend logic and utilities
- **Unified Development**: Single repository for all components
- **Consistent Versioning**: Synchronized dependencies
- **Easier Deployment**: Single deployment pipeline

### Separation of Concerns
- **Frontend Separation**: Admin and Student interfaces are completely separate
- **Backend Unification**: Single API server handles both interfaces
- **Route Separation**: Different authentication flows for admin and students
- **Port Separation**: Different ports prevent conflicts during development

## 📦 Build for Production

```bash
# Build all frontends
npm run build

# Build individually
npm run build:admin
npm run build:student
```

## 🔧 Development

### Adding New Features

1. **Backend Routes**: Add new routes in `backend/routes/`
2. **Admin Pages**: Add pages in `frontend/admin/src/pages/`
3. **Student Pages**: Add pages in `frontend/student/src/pages/`

### Environment Variables

Create `.env` files in respective directories:
- `backend/.env` - Database and server configuration
- `frontend/admin/.env` - Admin-specific config (if needed)
- `frontend/student/.env` - Student-specific config (if needed)

## 📝 Notes

- Admin interface uses OTP-based authentication for enhanced security
- Student interface uses traditional email/password authentication
- Both interfaces share the same database but use different authentication flows
- The backend uses connection pooling for efficient database operations

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Test all interfaces
4. Submit a pull request

## 📄 License

ISC

---

**Built for College Project** | Scalable Monorepo Architecture

