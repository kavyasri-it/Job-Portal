import { useState } from "react";
import api from "../api/axios";
import "./Login.css";

const Register = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "jobseeker"
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post("/register", formData);
      alert(res.data.message);
      window.location.href = "/login";
    } catch (err) {
      alert(err.response?.data?.message || "Registration failed");
    }
  };

  return (
    <div className="login-container">
      <h3 className="app-title">
        CareerConnect – Job Portal & Recruitment Platform
      </h3>

      <form className="login-box" onSubmit={handleRegister}>
        <h2>Register</h2>

        <input
          type="text"
          name="name"
          placeholder="Full Name"
          value={formData.name}
          onChange={handleChange}
          required
        />

        <input
          type="email"
          name="email"
          placeholder="Email"
          value={formData.email}
          onChange={handleChange}
          required
        />

        <input
          type="password"
          name="password"
          placeholder="Password"
          value={formData.password}
          onChange={handleChange}
          required
        />

        <select name="role" value={formData.role} onChange={handleChange}>
          <option value="jobseeker">Job Seeker</option>
          <option value="employer">Recruiter</option>
        </select>

        <button type="submit">Register</button>
        
        <p>
          Already have an account? 
          <a href="/login" style={{color: "#007bff", marginLeft: "5px"}}>Login</a>
        </p>
      </form>
    </div>
  );
};

export default Register;