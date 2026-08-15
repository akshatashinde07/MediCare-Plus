const mongoose = require("mongoose");

const prescriptionSchema = new mongoose.Schema(
    {
        patientId: { type: String, default: "" },
        patientEmail: { type: String, required: true },
        patientName: { type: String, required: true },

        doctorId: { type: String, default: "" },
        doctorEmail: { type: String, default: "" },
        doctorName: { type: String, required: true },

        medicine: { type: String, required: true },
        dosage: { type: String, required: true },
        frequency: { type: String, default: "" },
        duration: { type: String, default: "" },
        instructions: { type: String, default: "" },
        notes: { type: String, default: "" },

        issuedAt: { type: Date, default: Date.now }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Prescription", prescriptionSchema);
