const dns = require('dns').promises;   // or just require('dns') in older Node
dns.setServers(['8.8.8.8', '1.1.1.1']);   // to fix DNS refused block error
const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const cors = require("cors");
require("dotenv").config();

const app = express();

// ================== MIDDLEWARE ==================
app.use(express.json());
app.use(cors());

// ================== DB CONNECT ==================
mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));

// ================== SCHEMAS ==================
const studentSchema = new mongoose.Schema({
    name: String,
    email: { type: String, unique: true },
    password: String
});

const grievanceSchema = new mongoose.Schema({
    title: String,
    description: String,
    category: {
        type: String,
        enum: ["Academic", "Hostel", "Transport", "Other"]
    },
    date: { type: Date, default: Date.now },
    status: {
        type: String,
        enum: ["Pending", "Resolved"],
        default: "Pending"
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Student"
    }
});

const Student = mongoose.model("Student", studentSchema);
const Grievance = mongoose.model("Grievance", grievanceSchema);

// ================== AUTH MIDDLEWARE ==================
const authMiddleware = (req, res, next) => {
    const token = req.headers.authorization;

    if (!token) return res.status(401).json({ msg: "No token, Unauthorized" });

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch {
        res.status(401).json({ msg: "Invalid Token" });
    }
};

// ================== AUTH APIs ==================

// REGISTER
app.post("/api/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        let user = await Student.findOne({ email });
        if (user) return res.status(400).json({ msg: "Email already exists" });

        const hashedPassword = await bcrypt.hash(password, 10);

        user = new Student({
            name,
            email,
            password: hashedPassword
        });

        await user.save();

        res.json({ msg: "User Registered Successfully" });
    } catch (err) {
        res.status(500).json({ msg: err.message });
    }
});

// LOGIN
app.post("/api/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await Student.findOne({ email });
        if (!user) return res.status(400).json({ msg: "Invalid Credentials" });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ msg: "Invalid Credentials" });

        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.json({ token, user });
    } catch (err) {
        res.status(500).json({ msg: err.message });
    }
});

// ================== GRIEVANCE APIs ==================

// CREATE
app.post("/api/grievances", authMiddleware, async (req, res) => {
    try {
        const grievance = new Grievance({
            ...req.body,
            userId: req.user.id
        });

        await grievance.save();
        res.json(grievance);
    } catch (err) {
        res.status(500).json({ msg: err.message });
    }
});

// GET ALL
app.get("/api/grievances", authMiddleware, async (req, res) => {
    try {
        const grievances = await Grievance.find({ userId: req.user.id });
        res.json(grievances);
    } catch (err) {
        res.status(500).json({ msg: err.message });
    }
});

// ✅ SEARCH (MUST BE BEFORE :id)
app.get("/api/grievances/search", authMiddleware, async (req, res) => {
    try {
        const { title } = req.query;

        const results = await Grievance.find({
            userId: req.user.id,
            title: { $regex: title, $options: "i" }
        });

        res.json(results);
    } catch (err) {
        res.status(500).json({ msg: err.message });
    }
});

// GET BY ID
app.get("/api/grievances/:id", authMiddleware, async (req, res) => {
    try {
        const grievance = await Grievance.findById(req.params.id);

        if (!grievance) return res.status(404).json({ msg: "Not found" });

        if (grievance.userId.toString() !== req.user.id)
            return res.status(403).json({ msg: "Unauthorized" });

        res.json(grievance);
    } catch (err) {
        res.status(500).json({ msg: err.message });
    }
});

// UPDATE
app.put("/api/grievances/:id", authMiddleware, async (req, res) => {
    try {
        const grievance = await Grievance.findById(req.params.id);

        if (!grievance) return res.status(404).json({ msg: "Not found" });

        if (grievance.userId.toString() !== req.user.id)
            return res.status(403).json({ msg: "Unauthorized" });

        const updated = await Grievance.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );

        res.json(updated);
    } catch (err) {
        res.status(500).json({ msg: err.message });
    }
});

// DELETE
app.delete("/api/grievances/:id", authMiddleware, async (req, res) => {
    try {
        const grievance = await Grievance.findById(req.params.id);

        if (!grievance) return res.status(404).json({ msg: "Not found" });

        if (grievance.userId.toString() !== req.user.id)
            return res.status(403).json({ msg: "Unauthorized" });

        await grievance.deleteOne();

        res.json({ msg: "Deleted Successfully" });
    } catch (err) {
        res.status(500).json({ msg: err.message });
    }
});

// ================== SERVER ==================
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));