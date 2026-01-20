# CareerConnect - Job Portal & Recruitment Platform

A simple job portal built with React.js frontend and Express.js backend using MongoDB.

## Features

### For Job Seekers:
- Register and login
- Browse available jobs
- Apply for jobs
- Track application status

### For Employers:
- Register and login
- Post new jobs
- View posted jobs
- Manage job applications (Accept/Reject)

## Technologies Used

**Frontend:**
- React.js (with JSX)
- CSS3
- Axios for API calls

**Backend:**
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT for authentication
- bcryptjs for password hashing
- CORS for cross-origin requests

## Setup Instructions

### Prerequisites
- Node.js installed
- MongoDB Compass installed and running
- MongoDB server running on localhost:27017

### Backend Setup
1. Navigate to backend folder:
   ```
   cd backend
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Start the server:
   ```
   node server.js
   ```
   Server will run on http://localhost:4000

### Frontend Setup
1. Navigate to frontend folder:
   ```
   cd frontend
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Start the development server:
   ```
   npm run dev
   ```
   Frontend will run on http://localhost:5173

## Usage

1. **Register**: Create account as Job Seeker or Employer
2. **Login**: Use your credentials to access dashboard
3. **Job Seekers**: Browse and apply for jobs
4. **Employers**: Post jobs and manage applications

## Database Collections

- **users**: Stores user information (job seekers and employers)
- **jobs**: Stores job postings
- **applications**: Stores job applications

## API Endpoints

### Authentication
- POST `/api/register` - User registration
- POST `/api/login` - User login

### Jobs
- GET `/api/jobs` - Get all jobs
- POST `/api/jobs` - Post new job (Employer only)
- GET `/api/employer/jobs` - Get employer's jobs

### Applications
- POST `/api/jobs/:jobId/apply` - Apply for job
- GET `/api/my-applications` - Get user's applications
- GET `/api/job-applications` - Get applications for employer's jobs
- PUT `/api/applications/:id/status` - Update application status

## Default Users for Testing

You can register new users or create test accounts:

**Employer Account:**
- Email: employer@test.com
- Password: 123456
- Role: Employer

**Job Seeker Account:**
- Email: jobseeker@test.com
- Password: 123456
- Role: Job Seeker