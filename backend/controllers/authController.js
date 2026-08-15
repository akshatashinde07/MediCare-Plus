const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
console.log("authController loaded");
console.log(User);
// REGISTER
exports.register = async (req, res) => {
    try {
        const { name, email, phone, password } = req.body;

        // Check if user already exists
        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: "Email already registered"
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user
        const user = await User.create({
            name,
            email,
            phone,
            password: hashedPassword
        });

        res.status(201).json({
            success: true,
            message: "Registration successful"
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: "Server Error"
        });
    }
};

// DOCTOR REGISTER
// A doctor selects their name from the existing database doctors directory and
// sets a password. This creates a login account (role=doctor) linked to the
// selected DB doctor profile.
exports.registerDoctor = async (req, res) => {
    try {
        const { name, email, password, doctorId, department, specialty } = req.body;

        if (!name || !email || !password || !doctorId) {
            return res.status(400).json({
                success: false,
                message: "Name, email, password and a selected doctor are required."
            });
        }

        // Check if email already registered
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: "An account with this email already exists."
            });
        }

        // Check if this doctor profile is already registered by another account
        const existingDoctorAcct = await User.findOne({ doctorId, role: "doctor" });
        if (existingDoctorAcct) {
            return res.status(400).json({
                success: false,
                message: "This doctor is already registered. Please log in instead."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name,
            email,
            phone: "",
            password: hashedPassword,
            role: "doctor",
            doctorId,
            department: department || "",
            specialty: specialty || ""
        });

        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET || "mysecretkey",
            { expiresIn: "7d" }
        );

        res.status(201).json({
            success: true,
            message: "Doctor account registered successfully",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                doctorId: user.doctorId,
                department: user.department,
                specialty: user.specialty
            }
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: "Server Error"
        });
    }
};

// LOGIN
exports.login = async (req, res) => {

    try {

        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({
                success: false,
                message: "User not found"
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(400).json({
                success: false,
                message: "Incorrect Password"
            });
        }

        const token = jwt.sign(
            {
                id: user._id,
                role: user.role
            },
            process.env.JWT_SECRET || "mysecretkey",
            {
                expiresIn: "7d"
            }
        );

        res.json({
            success: true,
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                doctorId: user.doctorId || "",
                department: user.department || "",
                specialty: user.specialty || ""
            }
        });

    } catch (err) {

        console.error(err);

        res.status(500).json({
            success: false,
            message: "Server Error"
        });

    }

};
