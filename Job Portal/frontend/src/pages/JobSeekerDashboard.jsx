import { useState, useEffect } from "react";
import api from "../api/axios";
import "./Dashboard.css";

const JobSeekerDashboard = () => {
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [activeTab, setActiveTab] = useState("jobs");

  useEffect(() => {
    fetchJobs();
    fetchMyApplications();
  }, []);

  const fetchJobs = async () => {
    try {
      const res = await api.get("/jobs");
      setJobs(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchMyApplications = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await api.get("/my-applications", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setApplications(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const applyForJob = async (jobId) => {
    try {
      const token = localStorage.getItem("token");
      const res = await api.post(`/jobs/${jobId}/apply`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert(res.data.message);
      fetchMyApplications();
    } catch (err) {
      alert(err.response?.data?.message || "Application failed");
    }
  };

  const logout = () => {
    localStorage.clear();
    window.location.href = "/login";
  };

  const isApplied = (jobId) => {
    return applications.some(app => app.jobId === jobId);
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h2>Job Seeker Dashboard</h2>
        <div>
          <span>Welcome, {localStorage.getItem("name") || "User"}!</span>
          <button onClick={logout} className="logout-btn">Logout</button>
        </div>
      </header>

      <div className="tabs">
        <button 
          className={activeTab === "jobs" ? "active" : ""} 
          onClick={() => setActiveTab("jobs")}
        >
          Available Jobs
        </button>
        <button 
          className={activeTab === "applications" ? "active" : ""} 
          onClick={() => setActiveTab("applications")}
        >
          My Applications
        </button>
      </div>

      {activeTab === "jobs" && (
        <div className="jobs-section">
          <h3>Available Jobs ({jobs.length})</h3>
          {jobs.length === 0 ? (
            <div className="no-data">
              <p>No jobs available at the moment.</p>
            </div>
          ) : (
            <div className="jobs-grid">
              {jobs.map(job => (
                <div key={job._id} className="job-card">
                  <div className="job-header">
                    <h4>{job.title}</h4>
                    <span className="company-name">{job.company}</span>
                  </div>
                  
                  <div className="job-details">
                    <p><strong>📍 Location:</strong> {job.location}</p>
                    <p><strong>💰 Salary:</strong> {job.salary}</p>
                    <p><strong>📝 Description:</strong> {job.description}</p>
                    <p><strong>✅ Requirements:</strong> {job.requirements}</p>
                    <p><strong>👤 Posted by:</strong> {job.employerName}</p>
                    <p><strong>📅 Posted:</strong> {new Date(job.createdAt).toLocaleDateString()}</p>
                  </div>
                  
                  <div className="job-actions">
                    {isApplied(job._id) ? (
                      <button className="applied-btn" disabled>
                        ✅ Already Applied
                      </button>
                    ) : (
                      <button 
                        className="apply-btn" 
                        onClick={() => applyForJob(job._id)}
                      >
                        📝 Apply Now
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "applications" && (
        <div className="applications-section">
          <h3>My Job Applications ({applications.length})</h3>
          {applications.length === 0 ? (
            <div className="no-data">
              <p>You haven't applied for any jobs yet.</p>
              <button onClick={() => setActiveTab("jobs")} className="apply-btn">
                Browse Jobs
              </button>
            </div>
          ) : (
            <div className="applications-grid">
              {applications.map(app => (
                <div key={app._id} className="application-card">
                  <h4>{app.jobTitle}</h4>
                  <p><strong>Company:</strong> {app.company}</p>
                  <p><strong>Applied Date:</strong> {new Date(app.createdAt).toLocaleDateString()}</p>
                  <div className="status-section">
                    <p className={`status ${app.status}`}>
                      <strong>Application Status:</strong> {app.status.toUpperCase()}
                    </p>
                    {app.status === "pending" && (
                      <small style={{color: "#666"}}>Your application is under review</small>
                    )}
                    {app.status === "accepted" && (
                      <small style={{color: "#28a745"}}>Congratulations! Your application was accepted</small>
                    )}
                    {app.status === "rejected" && (
                      <small style={{color: "#dc3545"}}>Unfortunately, your application was not selected</small>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default JobSeekerDashboard;