import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ---------------- MongoDB Connection ----------------
const MONGO_URI =
  "mongodb+srv://rahulg_db_user:qR5Faohu2FV9qYEc@cluster0.32krttd.mongodb.net/Students_Feedback?retryWrites=true&w=majority&appName=Cluster0";

mongoose
  .connect(MONGO_URI, {
    serverApi: { version: "1", strict: true, deprecationErrors: true },
  })
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.error("❌ MongoDB Error:", err));

// ---------------- SCHEMA & MODEL ----------------
const feedbackSchema = new mongoose.Schema({
  name: { type: String, required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

const Feedback = mongoose.model("Feedback", feedbackSchema);

// ---------------- ROUTES ----------------

// Serve dashboard as home page
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
});

// POST - Submit Feedback
app.post("/api/feedback/submit", async (req, res) => {
  try {
    const { name, rating, comment } = req.body;
    const feedback = new Feedback({ name, rating, comment });
    await feedback.save();
    res.status(201).json({ message: "✅ Feedback submitted successfully!" });
  } catch (err) {
    res.status(500).json({ error: "❌ Error saving feedback" });
  }
});

// GET - Fetch All Feedback
app.get("/api/feedback", async (req, res) => {
  try {
    const feedbacks = await Feedback.find().sort({ createdAt: -1 });
    res.json({ 
      success: true, 
      data: feedbacks,
      count: feedbacks.length 
    });
  } catch (err) {
    res.status(500).json({ 
      success: false, 
      error: "❌ Error fetching feedback" 
    });
  }
});

// ---------------- START SERVER ----------------
const PORT = 5000;
app.listen(PORT, () =>
  console.log(`🚀 Server running on http://localhost:${PORT}`)
);
