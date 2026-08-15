const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema(
    {
        // Patient info
        patientName: { type: String, required: true },
        patientEmail: { type: String, required: true },
        patientPhone: { type: String, default: "" },

        // Doctor info
        doctorId: { type: String, default: "" },
        doctorName: { type: String, required: true },
        department: { type: String, required: true },

        // Schedule
        date: { type: String, required: true },
        time: { type: String, default: "" },

        // Consult details
        reason: { type: String, default: "" },
        message: { type: String, default: "" },
        type: { type: String, default: "In-Person Consultation" },
        location: { type: String, default: "" },
        consultationFee: { type: Number, default: 0 },

        status: { type: String, default: "Pending" }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Appointment", appointmentSchema);