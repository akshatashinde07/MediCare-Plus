const Appointment = require("../models/Appointment");

// Create a new appointment
exports.createAppointment = async (req, res) => {
    try {
        const {
            patientName, patientEmail, patientPhone,
            doctorId, doctorName, department,
            date, time, reason, message,
            type, location, consultationFee
        } = req.body;

        if (!patientName || !patientEmail || !doctorName || !department || !date) {
            return res.status(400).json({
                success: false,
                message: "Patient name, email, doctor, department and date are required."
            });
        }

        const appointment = new Appointment({
            patientName,
            patientEmail,
            patientPhone: patientPhone || "",
            doctorId: doctorId || "",
            doctorName,
            department,
            date,
            time: time || "",
            reason: reason || "",
            message: message || "",
            type: type || "In-Person Consultation",
            location: location || "",
            consultationFee: consultationFee || 0,
            status: "Pending"
        });

        await appointment.save();

        res.status(201).json({
            success: true,
            message: "Appointment booked successfully!",
            appointment
        });

    } catch (error) {
        console.error("Appointment create error:", error);
        res.status(500).json({ success: false, message: "Failed to book appointment." });
    }
};

// Get appointments by patient email
exports.getAppointmentsByPatient = async (req, res) => {
    try {
        const { email } = req.params;
        const appointments = await Appointment.find({ patientEmail: email }).sort({ createdAt: -1 });
        res.json({ success: true, appointments });
    } catch (error) {
        console.error("Patient appointments error:", error);
        res.status(500).json({ success: false, message: "Failed to load appointments." });
    }
};

// Get appointments by doctor id
exports.getAppointmentsByDoctor = async (req, res) => {
    try {
        const { doctorId } = req.params;
        const appointments = await Appointment.find({ doctorId }).sort({ createdAt: -1 });
        res.json({ success: true, appointments });
    } catch (error) {
        console.error("Doctor appointments error:", error);
        res.status(500).json({ success: false, message: "Failed to load appointments." });
    }
};

// Update appointment status (Confirm / Cancel / Complete)
exports.updateAppointmentStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const validStatuses = ["Pending", "Confirmed", "Cancelled", "Completed"];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ success: false, message: "Invalid status." });
        }

        const appointment = await Appointment.findByIdAndUpdate(
            id,
            { status },
            { new: true }
        );

        if (!appointment) {
            return res.status(404).json({ success: false, message: "Appointment not found." });
        }

        res.json({ success: true, appointment });
    } catch (error) {
        console.error("Appointment status error:", error);
        res.status(500).json({ success: false, message: "Failed to update appointment." });
    }
};
