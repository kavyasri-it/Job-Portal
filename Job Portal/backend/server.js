const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("./Model/UserModel");
const Job = require("./Model/JobModel");
const Application = require("./Model/ApplicationModel");

const app = express();
const PORT = 4000;

app.use(cors());
app.use(express.json());

// MongoDB connection
mongoose.connect("mongodb://localhost:27017/jobportal")
.then(() => console.log("Connected to MongoDB"))
.catch(err => console.log(err));

/* ---------- REGISTER ---------- */
app.post("/api/register", async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      name,
      email,
      password: hashedPassword,
      role
    });

    await user.save();
    res.status(201).json({ message: "User registered successfully" });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ---------- LOGIN ---------- */
app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid password" });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      "secretkey",
      { expiresIn: "1d" }
    );

    res.json({
      message: "Login successful",
      token,
      role: user.role,
      name: user.name
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ---------- MIDDLEWARE FOR AUTH ---------- */
const authenticateToken = (req, res, next) => {
  const token = req.header("Authorization")?.replace("Bearer ", "");
  if (!token) {
    return res.status(401).json({ message: "Access denied" });
  }
  try {
    const decoded = jwt.verify(token, "secretkey");
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ message: "Invalid token" });
  }
};

/* ---------- POST JOB (Employer only) ---------- */
app.post("/api/jobs", authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== "employer") {
      return res.status(403).json({ message: "Only employers can post jobs" });
    }

    const { title, company, location, salary, description, requirements } = req.body;
    const employer = await User.findById(req.user.id);

    const job = new Job({
      title,
      company,
      location,
      salary,
      description,
      requirements,
      employerId: req.user.id,
      employerName: employer.name
    });

    await job.save();
    res.status(201).json({ message: "Job posted successfully", job });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ---------- GET ALL JOBS ---------- */
app.get("/api/jobs", async (req, res) => {
  try {
    const jobs = await Job.find().sort({ createdAt: -1 });
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ---------- GET JOBS BY EMPLOYER ---------- */
app.get("/api/employer/jobs", authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== "employer") {
      return res.status(403).json({ message: "Access denied" });
    }
    const jobs = await Job.find({ employerId: req.user.id }).sort({ createdAt: -1 });
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ---------- APPLY FOR JOB ---------- */
app.post("/api/jobs/:jobId/apply", authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== "jobseeker") {
      return res.status(403).json({ message: "Only job seekers can apply" });
    }

    const job = await Job.findById(req.params.jobId);
    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    const existingApplication = await Application.findOne({
      jobId: req.params.jobId,
      applicantId: req.user.id
    });

    if (existingApplication) {
      return res.status(400).json({ message: "Already applied for this job" });
    }

    const applicant = await User.findById(req.user.id);

    const application = new Application({
      jobId: req.params.jobId,
      jobTitle: job.title,
      company: job.company,
      applicantId: req.user.id,
      applicantName: applicant.name,
      applicantEmail: applicant.email
    });

    await application.save();
    res.status(201).json({ message: "Application submitted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ---------- GET MY APPLICATIONS (Job Seeker) ---------- */
app.get("/api/my-applications", authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== "jobseeker") {
      return res.status(403).json({ message: "Access denied" });
    }
    const applications = await Application.find({ applicantId: req.user.id }).sort({ createdAt: -1 });
    res.json(applications);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ---------- GET APPLICATIONS FOR MY JOBS (Employer) ---------- */
app.get("/api/job-applications", authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== "employer") {
      return res.status(403).json({ message: "Access denied" });
    }
    const myJobs = await Job.find({ employerId: req.user.id });
    const jobIds = myJobs.map(job => job._id);
    const applications = await Application.find({ jobId: { $in: jobIds } }).sort({ createdAt: -1 });
    res.json(applications);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ---------- UPDATE APPLICATION STATUS (Employer) ---------- */
app.put("/api/applications/:id/status", authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== "employer") {
      return res.status(403).json({ message: "Access denied" });
    }
    const { status } = req.body;
    const application = await Application.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    res.json({ message: "Application status updated", application });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
