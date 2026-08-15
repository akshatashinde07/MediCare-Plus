const Prescription = require("../models/Prescription");

// Create a prescription issued by a doctor to a patient
exports.createPrescription = async (req, res) => {
    try {
        const {
            patientId, patientEmail, patientName,
            doctorId, doctorEmail, doctorName,
            medicine, dosage, frequency, duration, instructions, notes
        } = req.body;

        if (!patientEmail || !patientName || !doctorName || !medicine || !dosage) {
            return res.status(400).json({
                success: false,
                message: "Patient, doctor, medicine and dosage are required."
            });
        }

        const prescription = new Prescription({
            patientId: patientId || "",
            patientEmail,
            patientName,
            doctorId: doctorId || "",
            doctorEmail: doctorEmail || "",
            doctorName,
            medicine,
            dosage,
            frequency: frequency || "",
            duration: duration || "",
            instructions: instructions || "",
            notes: notes || "",
            issuedAt: new Date()
        });

        await prescription.save();

        res.status(201).json({
            success: true,
            message: "Prescription issued successfully!",
            prescription
        });

    } catch (error) {
        console.error("Prescription create error:", error);
        res.status(500).json({ success: false, message: "Failed to issue prescription." });
    }
};

// Get prescriptions by patient email
exports.getPrescriptionsByPatient = async (req, res) => {
    try {
        const { email } = req.params;
        const prescriptions = await Prescription.find({ patientEmail: email }).sort({ issuedAt: -1 });
        res.json({ success: true, prescriptions });
    } catch (error) {
        console.error("Patient prescriptions error:", error);
        res.status(500).json({ success: false, message: "Failed to load prescriptions." });
    }
};
