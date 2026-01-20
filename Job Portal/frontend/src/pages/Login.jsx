import { useState } from "react";
import api from "../api/axios";
import "./Login.css";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const res = await api.post("/login", {
        email,
        password
      });

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("role", res.data.role);
      localStorage.setItem("name", res.data.name);

      alert(res.data.message);

      if (res.data.role === "jobseeker") {
        window.location.href = "/jobseeker/dashboard";
      } else if (res.data.role === "employer") {
        window.location.href = "/employer/dashboard";
      }

    } catch (err) {
      alert(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="login-container">
      <h3 className="app-title">
        CareerConnect – Job Portal & Recruitment Platform
      </h3>

      <form className="login-box" onSubmit={handleLogin}>
        <h2>Login to Your Account</h2>

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button type="submit">Login</button>
        
        <p>
          Don't have an account? 
          <a href="/register" style={{color: "#007bff", marginLeft: "5px"}}>Register</a>
        </p>
      </form>
    </div>
  );
};

export default Login;
