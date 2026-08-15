const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();
const Appointment = require("./models/Appointment");
const authRoutes = require("./routes/authRoutes");
const appointmentController = require("./controllers/appointmentController");
const prescriptionController = require("./controllers/prescriptionController");
const Doctor = require("./models/Doctor");
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);

// MongoDB connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB connected successfully!");
    })
    .catch((error) => {
        console.error("MongoDB connection failed:", error.message);
    });

// Test route
app.get("/", (req, res) => {
    res.send("MediCare+ Backend is running successfully!");
});

// Create Appointment
app.post("/api/appointments", appointmentController.createAppointment);

// Get appointments by patient email
app.get("/api/appointments/patient/:email", appointmentController.getAppointmentsByPatient);

// Get appointments by doctor id
app.get("/api/appointments/doctor/:doctorId", appointmentController.getAppointmentsByDoctor);

// Update appointment status
app.patch("/api/appointments/:id/status", appointmentController.updateAppointmentStatus);

// ==========================================
// PRESCRIPTIONS
// ==========================================
app.post("/api/prescriptions", prescriptionController.createPrescription);
app.get("/api/prescriptions/patient/:email", prescriptionController.getPrescriptionsByPatient);

// Get all doctors
app.get("/api/doctors", async (req, res) => {
    try {

        const doctors = await Doctor.find({ available: true });

        res.json({
            success: true,
            doctors: doctors
        });

    } catch (error) {

        console.error("Doctor fetch error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch doctors."
        });

    }
});

// Get a single doctor by ID
app.get("/api/doctors/:id", async (req, res) => {
    try {
        const doctor = await Doctor.findById(req.params.id);

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: "Doctor not found"
            });
        }

        res.json({
            success: true,
            doctor: doctor
        });

    } catch (error) {
        console.error("Doctor profile error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to load doctor profile"
        });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`MediCare+ Backend running on http://localhost:${PORT}`);
});

