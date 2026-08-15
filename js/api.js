// ==========================================
// MEDICARE+ MOCK API SERVICE
// ==========================================

// Initialize LocalStorage Database with Seed Data if not already present
function initDatabase() {
    if (!localStorage.getItem("mc_doctors")) {
        localStorage.setItem("mc_doctors", JSON.stringify(window.DOCTORS));
    }
    if (!localStorage.getItem("mc_departments")) {
        localStorage.setItem("mc_departments", JSON.stringify(window.DEPARTMENTS));
    }
    if (!localStorage.getItem("mc_packages")) {
        localStorage.setItem("mc_packages", JSON.stringify(window.HEALTH_PACKAGES));
    }
    if (!localStorage.getItem("mc_appointments")) {
        localStorage.setItem("mc_appointments", JSON.stringify(window.INITIAL_APPOINTMENTS));
    }
    if (!localStorage.getItem("mc_records")) {
        localStorage.setItem("mc_records", JSON.stringify(window.INITIAL_RECORDS));
    }
    if (!localStorage.getItem("mc_reports")) {
        localStorage.setItem("mc_reports", JSON.stringify(window.INITIAL_REPORTS));
    }
    if (!localStorage.getItem("mc_prescriptions")) {
        localStorage.setItem("mc_prescriptions", JSON.stringify(window.INITIAL_PRESCRIPTIONS));
    }
    if (!localStorage.getItem("mc_lab_reports")) {
        localStorage.setItem("mc_lab_reports", JSON.stringify(window.INITIAL_LAB_REPORTS));
    }
    if (!localStorage.getItem("mc_notifications")) {
        localStorage.setItem("mc_notifications", JSON.stringify(window.INITIAL_NOTIFICATIONS));
    }
    if (!localStorage.getItem("mc_reviews")) {
        localStorage.setItem("mc_reviews", JSON.stringify(window.INITIAL_REVIEWS));
    }

    // Starter users
    if (!localStorage.getItem("mc_users")) {
        const defaultUsers = [
            {
                name: "John Doe",
                email: "patient@medicare.com",
                phone: "9876543210",
                dob: "1990-01-15",
                gender: "Male",
                password: "password123", // Simulated cleartext for mock auth
                role: "patient"
            },
            {
                name: "Dr. Rahul Mehta",
                email: "dr.mehta@medicare.com",
                doctorId: "doc_1",
                password: "doctor123",
                role: "doctor"
            },
            {
                name: "System Admin",
                email: "admin@medicare.com",
                password: "admin123",
                role: "admin"
            }
        ];
        localStorage.setItem("mc_users", JSON.stringify(defaultUsers));
    }

    // ------------------------------------------------------------------
    // Migrate legacy GLOBAL seeds into PER-PATIENT stores so the demo
    // patient (patient@medicare.com) sees the original seeded content.
    // (Records, reports, prescriptions, labs & notifications are now all
    // keyed per patient email for isolation.)
    // ------------------------------------------------------------------
    migrateLegacyToPerPatient("patient@medicare.com", "John Doe");

    // Keep the older demo patient (from INITIAL_APPOINTMENTS) in sync too.
    migrateLegacyToPerPatient("heena@gmail.com", "Heena");
}

// Helper: copy the legacy global seeds into a specific patient's store.
function migrateLegacyToPerPatient(email, name) {
    // Prescriptions (convert legacy nested format -> flat doctor format)
    if (!localStorage.getItem(`mc_prescriptions_${email}`)) {
        const legacyPrescriptions = JSON.parse(localStorage.getItem("mc_prescriptions") || "[]");
        const migrated = legacyPrescriptions.map(p => ({
            prescriptionId: "pr_" + p.id,
            patientId: email,
            patientEmail: email,
            patientName: name,
            doctorId: "doc_1",
            doctorEmail: "dr.mehta@medicare.com",
            doctorName: p.doctor || "Dr. Rahul Mehta",
            medicine: (p.medicines && p.medicines[0] && p.medicines[0].name) || "",
            dosage: (p.medicines && p.medicines[0] && p.medicines[0].dosage) || "",
            frequency: (p.medicines && p.medicines[0] && p.medicines[0].frequency) || "",
            duration: (p.medicines && p.medicines[0] && p.medicines[0].duration) || "",
            instructions: (p.medicines && p.medicines[0] && p.medicines[0].instructions) || "",
            notes: p.diagnoses || "",
            issuedAt: new Date(p.date ? p.date + "T00:00:00" : Date.now()).toISOString()
        }));
        localStorage.setItem(`mc_prescriptions_${email}`, JSON.stringify(migrated));
    }

    // Medical records
    if (!localStorage.getItem(`mc_records_${email}`)) {
        const legacyRecords = JSON.parse(localStorage.getItem("mc_records") || "{}");
        const records = {
            patientEmail: email,
            bloodGroup: legacyRecords.bloodGroup || "",
            allergies: legacyRecords.allergies || "",
            conditions: legacyRecords.conditions || "",
            history: legacyRecords.history || "",
            sharedWith: Array.isArray(legacyRecords.sharedWith) ? legacyRecords.sharedWith : [],
            medications: Array.isArray(legacyRecords.medications) ? legacyRecords.medications : [],
            vaccinations: Array.isArray(legacyRecords.vaccinations) ? legacyRecords.vaccinations : []
        };
        localStorage.setItem(`mc_records_${email}`, JSON.stringify(records));
    }

    // Reports
    if (!localStorage.getItem(`mc_reports_${email}`)) {
        localStorage.setItem(
            `mc_reports_${email}`,
            JSON.stringify(JSON.parse(localStorage.getItem("mc_reports") || "[]"))
        );
    }

    // Lab reports
    if (!localStorage.getItem(`mc_lab_reports_${email}`)) {
        localStorage.setItem(
            `mc_lab_reports_${email}`,
            JSON.stringify(JSON.parse(localStorage.getItem("mc_lab_reports") || "[]"))
        );
    }

    // Notifications
    if (!localStorage.getItem(`mc_notifications_${email}`)) {
        const legacyNotifications = JSON.parse(localStorage.getItem("mc_notifications") || "[]");
        localStorage.setItem(`mc_notifications_${email}`, JSON.stringify(legacyNotifications));
    }
}

// Call immediately
initDatabase();

// Helper to simulate network latency
const delay = (ms = 200) => new Promise(resolve => setTimeout(resolve, ms));

const ApiService = {
    // ------------------------------------------
    // AUTHENTICATION
    // ------------------------------------------
async loginUser(emailOrId, password) {
        await delay();

        // Try the backend first (real database login).
        let backendReached = false;
        try {
            const response = await fetch("http://localhost:5000/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: emailOrId, password })
            });
            const res = await response.json();
            backendReached = true;

            if (res.success) {
                localStorage.setItem("token", res.token);
                localStorage.setItem("currentUser", JSON.stringify(res.user));
                sessionStorage.setItem("mc_current_user", JSON.stringify(res.user));

                // Mirror a backend-only doctor into the local store so their
                // account also works when the backend is offline later.
                const users = JSON.parse(localStorage.getItem("mc_users") || "[]");
                if (res.user.role === "doctor" && !users.some(u => u.email === res.user.email)) {
                    users.push({
                        name: res.user.name,
                        email: res.user.email,
                        doctorId: res.user.doctorId || "",
                        department: res.user.department || "",
                        specialty: res.user.specialty || "",
                        password: "BACKEND_MANAGED",
                        role: "doctor"
                    });
                    localStorage.setItem("mc_users", JSON.stringify(users));
                }

                return {
                    success: true,
                    user: {
                        name: res.user.name,
                        email: res.user.email,
                        role: res.user.role,
                        doctorId: res.user.doctorId || "",
                        department: res.user.department || "",
                        specialty: res.user.specialty || ""
                    }
                };
            }

            // If the backend is reachable but the account doesn't exist there,
            // fall through to the local mock store (demo/offline doctor accounts).
            if (res.message && res.message.toLowerCase().includes("not found")) {
                backendReached = false;
            } else {
                return { success: false, message: res.message || "Invalid credentials." };
            }
        } catch (err) {
            console.warn("Backend login unavailable, falling back to local store.", err);
        }

        // Fallback to local mock store (fires when backend is unreachable OR
        // when the doctor account only exists locally).
        if (backendReached) {
            return { success: false, message: "Account not found in clinic database." };
        }

        const users = JSON.parse(localStorage.getItem("mc_users") || "[]");
        const user = users.find(u => 
            (u.email === emailOrId || u.doctorId === emailOrId) && u.password === password
        );

        if (user) {
            sessionStorage.setItem("mc_current_user", JSON.stringify(user));
            return { success: true, user: { name: user.name, email: user.email, role: user.role, doctorId: user.doctorId } };
        } else {
            return { success: false, message: "Invalid email, doctor ID, or password." };
        }
    },

async registerDoctor(doctorData) {
        await delay();

        // Try the backend first (real database registration).
        try {
            const response = await fetch("http://localhost:5000/api/auth/register-doctor", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(doctorData)
            });
            const res = await response.json();

            if (res.success) {
                localStorage.setItem("token", res.token);
                localStorage.setItem("currentUser", JSON.stringify(res.user));
                sessionStorage.setItem("mc_current_user", JSON.stringify(res.user));

                // Mirror the newly registered doctor into the local store so
                // they can also log in when the backend/offline.
                const users = JSON.parse(localStorage.getItem("mc_users") || "[]");
                if (!users.some(u => u.email === doctorData.email)) {
                    users.push({
                        name: doctorData.name,
                        email: doctorData.email,
                        doctorId: doctorData.doctorId,
                        department: doctorData.department || "",
                        specialty: doctorData.specialty || "",
                        password: doctorData.password, // stored for offline mock auth
                        role: "doctor"
                    });
                    localStorage.setItem("mc_users", JSON.stringify(users));
                }

                return res;
            }

            // If the backend is reachable but rejected the registration for a
            // non-fatal reason (e.g. connection issue disguised as a response),
            // fall through to the local store like the offline path below.
            if (res.message && /server|unable|failed|reach/i.test(res.message)) {
                console.warn("Backend doctor registration issue, storing locally.", res.message);
            } else {
                return res;
            }
        } catch (err) {
            console.warn("Backend doctor registration unavailable, storing locally.", err);
        }

        // Fallback to local mock store (works even with backend/MongoDB down).
        const users = JSON.parse(localStorage.getItem("mc_users") || "[]");

        // Check duplicate email
        if (users.some(u => u.email === doctorData.email)) {
            return {
                success: false,
                message: "An account with this email already exists."
            };
        }

        // Check duplicate doctor profile
        if (users.some(u => u.role === "doctor" && u.doctorId === doctorData.doctorId)) {
            return {
                success: false,
                message: "This doctor is already registered. Please log in instead."
            };
        }

        const newDoctor = {
            name: doctorData.name,
            email: doctorData.email,
            doctorId: doctorData.doctorId,
            department: doctorData.department || "",
            specialty: doctorData.specialty || "",
            password: doctorData.password, // stored for offline mock auth
            role: "doctor"
        };

        users.push(newDoctor);
        localStorage.setItem("mc_users", JSON.stringify(users));

        // Login automatically
        sessionStorage.setItem("mc_current_user", JSON.stringify(newDoctor));

        return {
            success: true,
            user: {
                name: newDoctor.name,
                email: newDoctor.email,
                role: newDoctor.role,
                doctorId: newDoctor.doctorId,
                department: newDoctor.department || "",
                specialty: newDoctor.specialty || ""
            }
        };
    },

    async registerUser(userData) {
    await delay();

    const users = JSON.parse(localStorage.getItem("mc_users") || "[]");

    // Check duplicate email
    if (users.some(u => u.email === userData.email)) {
        return {
            success: false,
            message: "User with this email already exists."
        };
    }

    userData.role = "patient";

    // Add user
    users.push(userData);
    localStorage.setItem("mc_users", JSON.stringify(users));

    // Create EMPTY personal medical record
    const newPatientRecord = {
        patientEmail: userData.email,
        bloodGroup: "",
        allergies: "",
        conditions: "",
        history: "",
        sharedWith: [],
        medications: [],
        vaccinations: []
    };

    localStorage.setItem(
        `mc_records_${userData.email}`,
        JSON.stringify(newPatientRecord)
    );

    // Create EMPTY personal data
    localStorage.setItem(`mc_reports_${userData.email}`, JSON.stringify([]));
    localStorage.setItem(`mc_prescriptions_${userData.email}`, JSON.stringify([]));
    localStorage.setItem(`mc_notifications_${userData.email}`, JSON.stringify([]));
    localStorage.setItem(`mc_lab_reports_${userData.email}`, JSON.stringify([]));

    // Login automatically
    sessionStorage.setItem(
        "mc_current_user",
        JSON.stringify(userData)
    );

    return {
        success: true,
        user: {
            name: userData.name,
            email: userData.email,
            role: userData.role
        }
    };
},

    async forgotPassword(email) {
        await delay();
        const users = JSON.parse(localStorage.getItem("mc_users"));
        const exists = users.some(u => u.email === email);
        if (exists) {
            return { success: true, message: "A password reset link has been dispatched to your email." };
        } else {
            return { success: false, message: "Email address not found in system." };
        }
    },

getCurrentUser() {
    let user = sessionStorage.getItem("mc_current_user");

    if (!user) {
        // Fallback: check legacy localStorage session (set by auth.html login)
        user = localStorage.getItem("currentUser");
    }

    if (!user) {
        return null;
    }

    try {
        return JSON.parse(user);
    } catch (error) {
        console.error("Invalid session user data:", error);
        return null;
    }
},

  logoutUser() {
    localStorage.removeItem("token");
    localStorage.removeItem("currentUser");

    sessionStorage.removeItem("mc_current_user");
},

    // ------------------------------------------
    // DOCTORS & DEPARTMENTS
    // ------------------------------------------
    async getDoctors() {
    try {
        const response = await fetch("http://localhost:5000/api/doctors");
        const data = await response.json();

        if (data.success) {
            return data.doctors;
        }

        return [];
    } catch (err) {
        console.error(err);
        return [];
    }
},

    async getDoctorById(id) {
    const doctors = await this.getDoctors();

    return doctors.find(d => d._id === id);
},

    async getDoctorReviews(doctorId) {
        await delay();
        const reviews = JSON.parse(localStorage.getItem("mc_reviews"));
        return reviews.filter(r => r.doctorId === doctorId);
    },

    async addDoctorReview(doctorId, rating, comment, patientName) {
        await delay();
        const reviews = JSON.parse(localStorage.getItem("mc_reviews"));
        const newReview = {
            id: "rev_" + Date.now(),
            doctorId,
            patientName,
            rating: parseInt(rating),
            comment,
            date: new Date().toISOString().split("T")[0]
        };
        reviews.unshift(newReview);
        localStorage.setItem("mc_reviews", JSON.stringify(reviews));
        return { success: true, review: newReview };
    },

    async getDepartments() {
        await delay();
        return JSON.parse(localStorage.getItem("mc_departments"));
    },

    async getPackages() {
        await delay();
        return JSON.parse(localStorage.getItem("mc_packages"));
    },

    // ------------------------------------------
    // APPOINTMENTS
    // ------------------------------------------
    async getAppointments() {
        await delay();
        return JSON.parse(localStorage.getItem("mc_appointments"));
    },

async getPatientAppointments(email) {
    await delay();

    // Try backend first (real DB appointments).
    try {
        const response = await fetch(`http://localhost:5000/api/appointments/patient/${email}`);
        const data = await response.json();
        if (data.success && Array.isArray(data.appointments)) {
            return data.appointments;
        }
    } catch (err) {
        console.warn("Backend patient appointments unavailable, using local store.", err);
    }

    const appointments =
        JSON.parse(localStorage.getItem("mc_appointments")) || [];

    return appointments.filter(a => {
        return a.patientEmail === email;
    });
},

async getDoctorAppointments(doctorId) {
        await delay();

        // Try backend first (real DB appointments).
        try {
            const response = await fetch(`http://localhost:5000/api/appointments/doctor/${doctorId}`);
            const data = await response.json();
            if (data.success && Array.isArray(data.appointments)) {
                return data.appointments;
            }
        } catch (err) {
            console.warn("Backend doctor appointments unavailable, using local store.", err);
        }

        const appointments = JSON.parse(localStorage.getItem("mc_appointments")) || [];
        return appointments.filter(a => a.doctorId === doctorId);
    },

async bookAppointment(aptData) {
    await delay();

    // Try to persist to the backend database first.
    try {
        const response = await fetch("http://localhost:5000/api/appointments", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(aptData)
        });
        const res = await response.json();
        if (res.success) {
            return { success: true, appointment: res.appointment };
        }
    } catch (err) {
        console.warn("Backend booking unavailable, storing locally.", err);
    }

    // Fallback to local store.
    let appointments = JSON.parse(
        localStorage.getItem("mc_appointments") || "[]"
    );

    const newApt = {
        id: "apt_" + Date.now(),
        status: "Pending",
        type: "In-Person Consultation",
        location: "MediCare+ Main Complex",
        ...aptData
    };

    appointments.unshift(newApt);

    localStorage.setItem(
        "mc_appointments",
        JSON.stringify(appointments)
    );

    // Get this patient's notifications only
    let notifications = JSON.parse(
        localStorage.getItem(
            `mc_notifications_${aptData.patientEmail}`
        ) || "[]"
    );

    notifications.unshift({
        id: "not_" + Date.now(),
        message: `Your appointment request with ${aptData.doctorName} for ${aptData.date} is pending approval.`,
        date: new Date().toISOString().split("T")[0],
        read: false
    });

    localStorage.setItem(
        `mc_notifications_${aptData.patientEmail}`,
        JSON.stringify(notifications)
    );

    return {
        success: true,
        appointment: newApt
    };
},


    async cancelAppointment(id) {
        await delay();
        const appointments = JSON.parse(localStorage.getItem("mc_appointments"));
        const aptIndex = appointments.findIndex(a => a.id === id);
        if (aptIndex !== -1) {
            appointments[aptIndex].status = "Cancelled";
            localStorage.setItem("mc_appointments", JSON.stringify(appointments));

            // Notify patient
            const notifications = JSON.parse(localStorage.getItem("mc_notifications"));
            notifications.unshift({
                id: "not_" + Date.now(),
                message: `Your appointment with ${appointments[aptIndex].doctorName} on ${appointments[aptIndex].date} has been cancelled.`,
                date: new Date().toISOString().split("T")[0],
                read: false
            });
            localStorage.setItem("mc_notifications", JSON.stringify(notifications));

            return { success: true };
        }
        return { success: false, message: "Appointment not found." };
    },

    async rescheduleAppointment(id, date, time) {
        await delay();
        const appointments = JSON.parse(localStorage.getItem("mc_appointments"));
        const aptIndex = appointments.findIndex(a => a.id === id);
        if (aptIndex !== -1) {
            appointments[aptIndex].date = date;
            appointments[aptIndex].time = time;
            appointments[aptIndex].status = "Pending"; // Returns to pending status
            localStorage.setItem("mc_appointments", JSON.stringify(appointments));

            return { success: true };
        }
        return { success: false, message: "Appointment not found." };
    },

async updateAppointmentStatus(id, status) {
        await delay();

        // Try backend first (real DB update).
        try {
            const response = await fetch(`http://localhost:5000/api/appointments/${id}/status`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status })
            });
            const res = await response.json();
            if (res.success) {
                return { success: true, appointment: res.appointment };
            }
        } catch (err) {
            console.warn("Backend status update unavailable, using local store.", err);
        }

        // Fallback to local store.
        const appointments = JSON.parse(localStorage.getItem("mc_appointments") || "[]");
        const aptIndex = appointments.findIndex(a => a.id === id);
        if (aptIndex !== -1) {
            appointments[aptIndex].status = status;
            localStorage.setItem("mc_appointments", JSON.stringify(appointments));

            const notifications = JSON.parse(localStorage.getItem("mc_notifications") || "[]");
            notifications.unshift({
                id: "not_" + Date.now(),
                message: `Your appointment with ${appointments[aptIndex].doctorName} on ${appointments[aptIndex].date} has been marked as ${status}.`,
                date: new Date().toISOString().split("T")[0],
                read: false
            });
            localStorage.setItem("mc_notifications", JSON.stringify(notifications));

            return { success: true };
        }
        return { success: false, message: "Appointment not found." };
    },

    // ------------------------------------------
    // CLINICAL RECORDS & PRIVACY
    // ------------------------------------------
    async getMedicalRecords(patientEmail) {
    await delay();

    const key = `mc_records_${patientEmail}`;

    let records = JSON.parse(localStorage.getItem(key));

    if (!records) {
        records = {
            patientEmail,
            bloodGroup: "",
            allergies: "",
            conditions: "",
            history: "",
            sharedWith: [],
            medications: [],
            vaccinations: []
        };

        localStorage.setItem(key, JSON.stringify(records));
    }

    return records;
},

    async updateMedicalRecords(records) {
    await delay();

    const email = records.patientEmail || ApiService.getCurrentUser()?.email;

    if (!email) {
        return {
            success: false,
            message: "Patient account not found."
        };
    }

    localStorage.setItem(
        `mc_records_${email}`,
        JSON.stringify(records)
    );

    return { success: true };
},

async toggleDoctorSharing(doctorId, shareState) {
    await delay();

    const user = ApiService.getCurrentUser();

    if (!user) {
        return {
            success: false,
            message: "Patient account not found."
        };
    }

    const key = `mc_records_${user.email}`;

    const records = JSON.parse(
        localStorage.getItem(key) || "{}"
    );

    if (!records.sharedWith) {
        records.sharedWith = [];
    }

    if (shareState) {
        if (!records.sharedWith.includes(doctorId)) {
            records.sharedWith.push(doctorId);
        }
    } else {
        records.sharedWith =
            records.sharedWith.filter(id => id !== doctorId);
    }

    localStorage.setItem(
        key,
        JSON.stringify(records)
    );

    // Also maintain the per-patient <-> per-doctor access permission store.
    const doctorObj = this.getDoctorsLocal().find(d => d.id === doctorId) || {};
    if (shareState) {
        await this.grantDoctorAccess(doctorId, doctorObj.name || doctorId);
    } else {
        await this.revokeDoctorAccess(doctorId);
    }

    return {
        success: true,
        sharedWith: records.sharedWith
    };
},

    // ==========================================
    // PATIENT <-> DOCTOR ACCESS PERMISSIONS
    // ------------------------------------------
    // Each record ties a SPECIFIC patient to a SPECIFIC doctor.
    // There is NO global access flag.
    // ==========================================
    _getAccessPermissions() {
        return JSON.parse(localStorage.getItem("mc_access_permissions") || "[]");
    },

    _saveAccessPermissions(list) {
        localStorage.setItem("mc_access_permissions", JSON.stringify(list));
    },

    // Local doctors (from data.js) always carry the stable `id` ("doc_X") that
    // is used by the access toggles and the doctor dashboards.
    getDoctorsLocal() {
        return JSON.parse(localStorage.getItem("mc_doctors") || "[]");
    },

    async grantDoctorAccess(doctorId, doctorName) {
        await delay();
        const user = ApiService.getCurrentUser();
        if (!user) {
            return { success: false, message: "Patient account not found." };
        }

        const list = this._getAccessPermissions();
        const doctorObj = this.getDoctorsLocal().find(d => d.id === doctorId) || {};

        const existing = list.find(p => p.patientEmail === user.email && p.doctorId === doctorId);

        if (existing) {
            existing.accessStatus = "granted";
            existing.grantedAt = new Date().toISOString();
            existing.revokedAt = null;
        } else {
            list.push({
                id: "acc_" + Date.now(),
                patientId: user.id || user.email,
                patientEmail: user.email,
                patientName: user.name || "",
                doctorId: doctorId,
                doctorEmail: doctorObj.email || "",
                doctorName: doctorName || doctorObj.name || doctorId,
                accessStatus: "granted",
                grantedAt: new Date().toISOString(),
                revokedAt: null
            });
        }

        this._saveAccessPermissions(list);
        return { success: true };
    },

    async revokeDoctorAccess(doctorId) {
        await delay();
        const user = ApiService.getCurrentUser();
        if (!user) {
            return { success: false, message: "Patient account not found." };
        }

        const list = this._getAccessPermissions();
        const existing = list.find(p => p.patientEmail === user.email && p.doctorId === doctorId);
        if (existing) {
            existing.accessStatus = "revoked";
            existing.revokedAt = new Date().toISOString();
        }
        this._saveAccessPermissions(list);
        return { success: true };
    },

    // Returns ONLY patients who have granted access to a SPECIFIC doctor.
    async getAuthorizedPatientsForDoctor(doctorId) {
        await delay();
        const list = this._getAccessPermissions();
        return list.filter(p => p.doctorId === doctorId && p.accessStatus === "granted");
    },

    // Whether the currently logged-in patient has granted access to a doctor.
    hasDoctorAccess(doctorId) {
        const user = ApiService.getCurrentUser();
        if (!user) return false;
        const list = this._getAccessPermissions();
        return list.some(p => p.patientEmail === user.email && p.doctorId === doctorId && p.accessStatus === "granted");
    },

    // ==========================================
    // PER-PATIENT PRESCRIPTIONS
    // ==========================================
async createPrescription(patientObj, prescriptionData) {
        await delay();
        const user = ApiService.getCurrentUser();
        if (!user) {
            return { success: false, message: "Doctor not logged in." };
        }

        const payload = {
            patientId: patientObj.id || patientObj.email,
            patientEmail: patientObj.email,
            patientName: patientObj.name,
            doctorId: user.doctorId || user.id || "",
            doctorEmail: user.email || "",
            doctorName: user.name || "",
            medicine: prescriptionData.medicine || "",
            dosage: prescriptionData.dosage || "",
            frequency: prescriptionData.frequency || "",
            duration: prescriptionData.duration || "",
            instructions: prescriptionData.instructions || "",
            notes: prescriptionData.notes || ""
        };

// NEW prescription object (always mirrored locally so the patient sees
        // it regardless of backend availability).
        const newPrescription = {
            prescriptionId: "pr_" + Date.now(),
            ...payload,
            issuedAt: new Date().toISOString()
        };

        // Always persist to the local store first so the patient reliably sees
        // the prescription even if the backend is unavailable or the browser is
        // queried while the backend returns an empty/partial list.
        const key = `mc_prescriptions_${patientObj.email}`;
        const prescriptions = JSON.parse(localStorage.getItem(key) || "[]");
        prescriptions.unshift(newPrescription);
        localStorage.setItem(key, JSON.stringify(prescriptions));

        // Try to persist to the backend database too (best effort).
        try {
            const response = await fetch("http://localhost:5000/api/prescriptions", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });
            const res = await response.json();
            if (res.success) {
                return { success: true, prescription: res.prescription };
            }
        } catch (err) {
            console.warn("Backend prescription unavailable, stored locally.", err);
        }

        return { success: true, prescription: newPrescription };
    },

// Returns ONLY the prescriptions belonging to a SPECIFIC patient.
    // Merges backend + local prescriptions (deduped by id) so the patient
    // reliably sees prescriptions regardless of where they were saved.
    async getPatientPrescriptions(email) {
        await delay();

        let backendList = [];
        try {
            const response = await fetch(`http://localhost:5000/api/prescriptions/patient/${email}`);
            const data = await response.json();
            if (data.success && Array.isArray(data.prescriptions)) {
                backendList = data.prescriptions;
            }
        } catch (err) {
            console.warn("Backend prescriptions unavailable, using local store.", err);
        }

        const localList = JSON.parse(localStorage.getItem(`mc_prescriptions_${email}`) || "[]");

        // Dedupe by a stable key (prescriptionId / _id / id).
        const seen = new Set();
        const merged = [];
        [...backendList, ...localList].forEach(p => {
            const key = p.prescriptionId || p._id || p.id || JSON.stringify(p);
            if (!seen.has(key)) {
                seen.add(key);
                merged.push(p);
            }
        });

        // Sort newest first.
        merged.sort((a, b) => {
            const ta = new Date(a.issuedAt || 0).getTime();
            const tb = new Date(b.issuedAt || 0).getTime();
            return tb - ta;
        });

        return merged;
    },

    // ------------------------------------------
    // REPORTS UPLOAD & MOCK AI
    // ------------------------------------------
    async getMedicalReports(patientEmail) {
    await delay();

    // Explicit patient takes priority. Otherwise falls back to current user.
    let email = patientEmail;
    if (!email) {
        const user = ApiService.getCurrentUser();
        email = user && user.email;
    }

    if (!email) return [];

    return JSON.parse(
        localStorage.getItem(`mc_reports_${email}`) || "[]"
    );
},

    async uploadMedicalReport(reportName, reportType, fileSizeText) {
    await delay();

    const user = ApiService.getCurrentUser();

    if (!user) {
        return {
            success: false,
            message: "User not logged in."
        };
    }

    const key = `mc_reports_${user.email}`;

    const reports = JSON.parse(
        localStorage.getItem(key) || "[]"
    );

    const newReport = {
        id: "rep_" + Date.now(),
        patientEmail: user.email,
        name: reportName,
        type: reportType,
        uploadDate: new Date().toISOString().split("T")[0],
        status: "Uploaded",
        size: fileSizeText || "2.1 MB",
        contentSummary:
            "This report has been uploaded to secure server. Patient requested AI review."
    };

    reports.unshift(newReport);

    localStorage.setItem(key, JSON.stringify(reports));

    return {
        success: true,
        report: newReport
    };
},

   async deleteMedicalReport(id) {
    await delay();

    const user = ApiService.getCurrentUser();

    if (!user) return { success: false };

    const key = `mc_reports_${user.email}`;

    const reports = JSON.parse(
        localStorage.getItem(key) || "[]"
    );

    const updated = reports.filter(r => r.id !== id);

    localStorage.setItem(
        key,
        JSON.stringify(updated)
    );

    return { success: true };
},

    // ------------------------------------------
    // PRESCRIPTIONS & LAB REPORTS
    // ------------------------------------------
    async getPrescriptions() {
    await delay();

    const user = ApiService.getCurrentUser();

    if (!user) return [];

    return JSON.parse(
        localStorage.getItem(`mc_prescriptions_${user.email}`) || "[]"
    );
},

    async getLabReports() {
    await delay();

    const user = ApiService.getCurrentUser();

    if (!user) return [];

    return JSON.parse(
        localStorage.getItem(`mc_lab_reports_${user.email}`) || "[]"
    );
},

    // ------------------------------------------
    // NOTIFICATIONS
    // ------------------------------------------
   async getNotifications() {
    await delay();

    const user = ApiService.getCurrentUser();

    if (!user) return [];

    return JSON.parse(
        localStorage.getItem(`mc_notifications_${user.email}`) || "[]"
    );
},

   async markNotificationRead(id) {
    await delay();

    const user = ApiService.getCurrentUser();

    if (!user) {
        return {
            success: false,
            message: "User not logged in."
        };
    }

    const key = `mc_notifications_${user.email}`;

    const notifications = JSON.parse(
        localStorage.getItem(key) || "[]"
    );

    const index = notifications.findIndex(
        n => n.id === id
    );

    if (index !== -1) {
        notifications[index].read = true;

        localStorage.setItem(
            key,
            JSON.stringify(notifications)
        );
    }

    return {
        success: true
    };
},
    async addPrescription(patientEmail, prescriptionData) {
    await delay();

    const key = `mc_prescriptions_${patientEmail}`;

    const prescriptions = JSON.parse(
        localStorage.getItem(key) || "[]"
    );

    prescriptions.unshift({
        id: "pres_" + Date.now(),
        ...prescriptionData
    });

    localStorage.setItem(
        key,
        JSON.stringify(prescriptions)
    );

    return {
        success: true
    };
},

    async clearAllNotifications() {
    await delay();

    const user = ApiService.getCurrentUser();

    if (!user) {
        return {
            success: false,
            message: "User not logged in."
        };
    }

    localStorage.setItem(
        `mc_notifications_${user.email}`,
        JSON.stringify([])
    );

    return {
        success: true
    };
},

    // ------------------------------------------
    // AI HEALTH ASSISTANT SIMULATOR
    // ------------------------------------------
    async getSimulatedChatResponse(userMessage) {
        await delay(800); // realistic typing wait
        const lower = userMessage.toLowerCase();

        let response = "";

        if (lower.includes("what does my medical report mean") || lower.includes("report")) {
            response = "Based on the hematology profile you uploaded, your Hemoglobin (14.2 g/dL) and WBC (6,800/mcL) are in the normal range, indicating no active signs of anemia or acute bacterial infections. However, your lipid profile reports border-line elevations in LDL cholesterol. I suggest limiting saturated fats, eating more soluble fiber, and scheduling a follow-up with your primary physician.";
        } else if (lower.includes("department") || lower.includes("which department")) {
            response = "Medicare+ features 18 specialized clinics. If you are dealing with chest tightness, heart palpitations, or high blood pressure, consult our **Cardiology** department. For joint pain or fracture assessments, select **Orthopedics**. For nerve sensations, chronic headaches, or seizures, check in with **Neurology**.";
        } else if (lower.includes("book") || lower.includes("appointment")) {
            response = "To schedule a consult, click the **Book Appointment** shortcut inside this dashboard, select your preferred healthcare specialist, choose a date, and pick an open slot. You can view all confirmed sessions in the 'My Appointments' tab.";
        } else if (lower.includes("cardiologist") || lower.includes("neurologist")) {
            response = "A **cardiologist** diagnoses and treats heart and blood vessel disorders (like coronary artery diseases or heart rhythm problems). A **neurologist** evaluates diseases affecting the central and peripheral nervous system (including strokes, multiple sclerosis, Alzheimer's, and Parkinson's disease).";
        } else if (lower.includes("discuss with my doctor") || lower.includes("discuss")) {
            response = "When consulting, it is best to share: 1) any current symptoms and their duration, 2) your family medical history, 3) details of any drugs or vitamins you take daily, and 4) any reports you have uploaded. Remember you can use the 'Share Medical Record' toggle in the dashboard to make your digital files accessible to them.";
        } else {
            response = "Hello! I am the MediCare+ AI Health Assistant. I can help explain your medical reports, guide you on what questions to discuss with your physician, or suggest the appropriate department for your symptoms. Please note: I am an educational support assistant, not a doctor. Please consult a qualified practitioner for medical concerns.";
        }

        return {
            success: true,
            message: response
        };
    }
};

window.ApiService = ApiService;
