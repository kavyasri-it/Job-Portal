import { useState, useEffect } from "react";
import api from "../api/axios";
import "./Dashboard.css";

const EmployerDashboard = () => {
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [activeTab, setActiveTab] = useState("post");
  const [formData, setFormData] = useState({
    title: "",
    company: "",
    location: "",
    salary: "",
    description: "",
    requirements: ""
  });

  useEffect(() => {
    fetchMyJobs();
    fetchApplications();
  }, []);

  const fetchMyJobs = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await api.get("/employer/jobs", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setJobs(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchApplications = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await api.get("/job-applications", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setApplications(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handlePostJob = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      const res = await api.post("/jobs", formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert(res.data.message);
      setFormData({
        title: "",
        company: "",
        location: "",
        salary: "",
        description: "",
        requirements: ""
      });
      fetchMyJobs();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to post job");
    }
  };

  const updateApplicationStatus = async (appId, status) => {
    try {
      const token = localStorage.getItem("token");
      await api.put(`/applications/${appId}/status`, { status }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert("Application status updated");
      fetchApplications();
    } catch (err) {
      alert("Failed to update status");
    }
  };

  const logout = () => {
    localStorage.clear();
    window.location.href = "/login";
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h2>Employer Dashboard</h2>
        <div>
          <span>Welcome, {localStorage.getItem("name") || "Employer"}!</span>
          <button onClick={logout} className="logout-btn">Logout</button>
        </div>
      </header>

      <div className="tabs">
        <button 
          className={activeTab === "post" ? "active" : ""} 
          onClick={() => setActiveTab("post")}
        >
          Post Job
        </button>
        <button 
          className={activeTab === "myjobs" ? "active" : ""} 
          onClick={() => setActiveTab("myjobs")}
        >
          My Jobs ({jobs.length})
        </button>
        <button 
          className={activeTab === "applications" ? "active" : ""} 
          onClick={() => setActiveTab("applications")}
        >
          Applications ({applications.length})
        </button>
      </div>

      {activeTab === "post" && (
        <div className="post-job-section">
          <h3>Post a New Job</h3>
          <form className="job-form" onSubmit={handlePostJob}>
            <input
              type="text"
              name="title"
              placeholder="Job Title"
              value={formData.title}
              onChange={handleChange}
              required
            />
            <input
              type="text"
              name="company"
              placeholder="Company Name"
              value={formData.company}
              onChange={handleChange}
              required
            />
            <input
              type="text"
              name="location"
              placeholder="Location"
              value={formData.location}
              onChange={handleChange}
              required
            />
            <input
              type="text"
              name="salary"
              placeholder="Salary (e.g., $50,000 - $70,000)"
              value={formData.salary}
              onChange={handleChange}
              required
            />
            <textarea
              name="description"
              placeholder="Job Description"
              value={formData.description}
              onChange={handleChange}
              rows="4"
              required
            />
            <textarea
              name="requirements"
              placeholder="Requirements"
              value={formData.requirements}
              onChange={handleChange}
              rows="4"
              required
            />
            <button type="submit">Post Job</button>
          </form>
        </div>
      )}

      {activeTab === "myjobs" && (
        <div className="jobs-section">
          <h3>My Posted Jobs ({jobs.length})</h3>
          <div className="jobs-grid">
            {jobs.map(job => (
              <div key={job._id} className="job-card">
                <h4>{job.title}</h4>
                <p><strong>Company:</strong> {job.company}</p>
                <p><strong>Location:</strong> {job.location}</p>
                <p><strong>Salary:</strong> {job.salary}</p>
                <p><strong>Description:</strong> {job.description}</p>
                <p><strong>Requirements:</strong> {job.requirements}</p>
                <p><strong>Posted on:</strong> {new Date(job.createdAt).toLocaleDateString()}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "applications" && (
        <div className="applications-section">
          <h3>Job Applications Received ({applications.length})</h3>
          {applications.length === 0 ? (
            <div className="no-data">
              <p>No applications received yet.</p>
            </div>
          ) : (
            <div className="applications-grid">
              {applications.map(app => (
                <div key={app._id} className="application-card">
                  <div className="job-info">
                    <h4>{app.jobTitle}</h4>
                    <p><strong>Company:</strong> {app.company}</p>
                  </div>
                  
                  <div className="applicant-info">
                    <h5>👤 Job Seeker Details:</h5>
                    <p><strong>Name:</strong> {app.applicantName}</p>
                    <p><strong>Email:</strong> {app.applicantEmail}</p>
                    <p><strong>Applied Date:</strong> {new Date(app.createdAt).toLocaleDateString()}</p>
                  </div>
                  
                  <div className="status-section">
                    <p className={`status ${app.status}`}>
                      <strong>Status:</strong> {app.status.toUpperCase()}
                    </p>
                  </div>
                  
                  {app.status === "pending" && (
                    <div className="action-buttons">
                      <button 
                        className="accept-btn" 
                        onClick={() => updateApplicationStatus(app._id, "accepted")}
                      >
                        ✅ Accept Application
                      </button>
                      <button 
                        className="reject-btn" 
                        onClick={() => updateApplicationStatus(app._id, "rejected")}
                      >
                        ❌ Reject Application
                      </button>
                    </div>
                  )}
                  
                  {app.status !== "pending" && (
                    <div className="final-status">
                      <p><strong>Decision:</strong> Application {app.status}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default EmployerDashboard;