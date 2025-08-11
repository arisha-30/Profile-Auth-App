require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const UserProfile = require("./models/UserProfile");

const app = express();
app.use(express.json());
app.use(cors());

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => console.log(err));

// User model
const User = mongoose.model("User", {
  name: String,
  email: String,
  password: String
});

// Register
app.post("/register", async (req, res) => {
  const { name, email, password } = req.body;
  const hash = await bcrypt.hash(password, 10);
  await User.create({ name, email, password: hash });
  res.send({ message: "User registered" });
});

// Login
app.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(400).send({ error: "User not found" });

  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(400).send({ error: "Invalid password" });

  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
  res.send({ token });
});

// Profile
app.get("/profile", async (req, res) => {
  const token = req.headers.authorization;
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    res.send(user);
  } catch (err) {
    res.status(401).send({ error: "Invalid token" });
  }
});
function authMiddleware(req, res, next) {
  let token = req.headers.authorization;
  if (!token) return res.status(401).send({ error: "No token" });

  // Remove "Bearer " if present
  if (token.startsWith("Bearer ")) {
    token = token.slice(7);
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id;
    next();
  } catch {
    res.status(401).send({ error: "Invalid token" });
  }
}

// Create or Update Profile
app.post("/profile", authMiddleware, async (req, res) => {
  const data = { ...req.body, userId: req.userId };
  const profile = await UserProfile.findOneAndUpdate(
    { userId: req.userId },
    data,
    { new: true, upsert: true }
  );
  res.send(profile);
});

// Get Own Profile
app.get("/profile", authMiddleware, async (req, res) => {
  const profile = await UserProfile.findOne({ userId: req.userId });
  res.send(profile);
});

// Delete Profile
app.delete("/profile", authMiddleware, async (req, res) => {
  await UserProfile.findOneAndDelete({ userId: req.userId });
  res.send({ message: "Profile deleted" });
});

const Project = require("./models/Project");

// Add Project
app.post("/projects", authMiddleware, async (req, res) => {
  try {
    const project = await Project.create({
      ...req.body,
      userId: req.userId
    });
    res.json(project);
  } catch (err) {
    res.status(500).json({ error: "Failed to add project" });
  }
});

// Get all user projects
app.get("/projects", authMiddleware, async (req, res) => {
  const projects = await Project.find({ userId: req.userId });
  res.json(projects);
});

// Delete a project
app.delete("/projects/:id", authMiddleware, async (req, res) => {
  await Project.findOneAndDelete({ _id: req.params.id, userId: req.userId });
  res.json({ message: "Project deleted" });
});
import cors from 'cors';

app.use(cors({
  origin: 'http://localhost:5173', // your frontend dev URL
  credentials: true
}));


app.listen(process.env.PORT, () => console.log(`http://localhost:${process.env.PORT}`));



