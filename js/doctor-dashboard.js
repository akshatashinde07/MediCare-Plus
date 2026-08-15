// =========================================================================
// MEDICARE+ CLINICAL DOCTOR DASHBOARD CORE LOGIC
// =========================================================================

let currentUser = null;
let currentDoctorObj = null;

document.addEventListener("DOMContentLoaded", async () => {
    // 1. Session Verification
    currentUser = ApiService.getCurrentUser();
    if (!currentUser) {
        window.location.href = "doctor-login.html";
        return;
    }

    // Redirect if wrong role accessed this page
    if (currentUser.role === 'patient') {
        window.location.href = "dashboard.html";
        return;
    } else if (currentUser.role === 'admin') {
        window.location.href = "admin.html";
        return;
    }

// 2. Fetch doctor specific metadata.
    //    The doctor may be identified by `doctorId` OR by the local stable id
    //    ("doc_X") from the alternates stored in the doctor's email.
    const doctorsList = await ApiService.getDoctors();
    const localDoctors = ApiService.getDoctorsLocal();

// Helper to resolve the doctor object, always preferring the stable local
    // "doc_X" identity so appointments & access permissions stay consistent
    // regardless of whether the doctor signed up via the backend (Mongo _id)
    // or the local directory (doc_X).
    function findLocalDoctor(localList, user) {
        if (!localList) return null;

        // 1) Match by the stored doctorId (e.g. "doc_1")
        let doc = localList.find(d => d.id === user.doctorId);
        if (doc) return doc;

        // 2) Match by email (seed user "dr.mehta@medicare.com" -> doc_1)
        if (user.email) {
            const idx = user.email.toLowerCase().replace(/[^a-z]/g, "");
            doc = localList.find(d =>
                d.id.replace("doc_", "") === idx ||
                d.name.toLowerCase().replace(/[^a-z]/g, "").includes(idx)
            );
            if (doc) return doc;
        }

        return null;
    }

function findDoctor(user) {
        // 1) Prefer the stable local doctor directory (doc_X). This keeps the
        //    doctor's appointments & access permissions consistent, because the
        //    patient-side toggles and bookings use these local IDs.
        let local = findLocalDoctor(localDoctors, user);
        if (local) return local;

        // 2) Fall back to the backend list (Mongo _id) if no local match.
        let doc = doctorsList.find(d => d.id === user.doctorId)
               || doctorsList.find(d => d._id === (user.doctorId || user.id));
        if (doc) return doc;

        // 3) If the account was created against a backend doctor profile (the
        //    selected doctor's Mongo _id is stored in user.doctorId), resolve
        //    the matching backend doctor and then map it to the stable local
        //    doctor (doc_X) by name so all downstream queries stay consistent.
        const backendDoc = doctorsList.find(d => d._id === user.doctorId);
        if (backendDoc && backendDoc.name) {
            const localByName = localDoctors.find(d => d.name === backendDoc.name);
            if (localByName) return localByName;
        }

        return null;
    }

    currentDoctorObj = findDoctor(currentUser);

    if (!currentDoctorObj) {
        alert("Specialist profile credentials not verified in clinic database.");
        ApiService.logoutUser();
        window.location.href = "doctor-login.html";
        return;
    }

    // Normalize to the stable local "doc_X" id whenever available. All
    // subsequent queries (appointments, authorized patients, shared files,
    // prescriptions) use this single identity so nothing mismatches.
    const stableLocal = findLocalDoctor(localDoctors, currentUser);
    const stableId = (stableLocal ? stableLocal.id : null)
                     || (currentDoctorObj.id)
                     || (currentDoctorObj._id)
                     || currentUser.doctorId;

    currentUser.doctorId = stableId;
    currentDoctorObj.id = stableId;

    // Persist the normalized id back into the session so other pages (e.g.
    // prescription creation) reference the same doctor identity.
    sessionStorage.setItem("mc_current_user", JSON.stringify(currentUser));

    // Update Header Profiling details
    document.getElementById("headerDocName").textContent = currentDoctorObj.name;
    document.getElementById("headerDocSpec").textContent = currentDoctorObj.specialty;
    document.getElementById("headerDeptBadge").textContent = `${currentDoctorObj.department} Department`;
    document.getElementById("headerInitials").textContent = getInitials(currentDoctorObj.name);

    // Setup Navigation Tabs
    setupSidebarNavigation();

    // Populate data grids
    refreshAllDoctorData();

    // Setup forms
    setupAvailabilityForm();
    setupProfileForm();
    setupSidebarToggle();
});

// Helper for Initials
function getInitials(name) {
    return name.replace("Dr. ", "").split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
}

// Sidebar switcher
function setupSidebarNavigation() {
    const sidebarItems = document.querySelectorAll(".sidebar-item[data-tab]");
    const panels = document.querySelectorAll(".dashboard-panel");
    const headerTitle = document.getElementById("headerTitle");

    sidebarItems.forEach(item => {
        item.addEventListener("click", () => {
            const tabName = item.getAttribute("data-tab");
            
            sidebarItems.forEach(el => el.classList.remove("active"));
            item.classList.add("active");

            panels.forEach(panel => {
                panel.classList.toggle("active", panel.id === `panel-${tabName}`);
            });

            headerTitle.textContent = item.querySelector("a").textContent.trim();

            const sidebar = document.getElementById("dashboardSidebar");
            if (sidebar) sidebar.classList.remove("active");
        });
    });
}

window.switchActiveTab = function(tabName) {
    const item = document.querySelector(`.sidebar-item[data-tab="${tabName}"]`);
    if (item) item.dispatchEvent(new Event("click"));
};

function setupSidebarToggle() {
    const btn = document.getElementById("sidebarToggleBtn");
    const sidebar = document.getElementById("dashboardSidebar");
    
    if (btn && sidebar) {
        btn.addEventListener("click", (e) => {
            e.stopPropagation();
            sidebar.classList.toggle("active");
        });

        document.addEventListener("click", (e) => {
            if (sidebar.classList.contains("active") && !sidebar.contains(e.target) && e.target !== btn) {
                sidebar.classList.remove("active");
            }
        });
    }
}

// =========================================================================
// CLINIC DATA REFRESHERS
// =========================================================================
async function refreshAllDoctorData() {
    // Keep the already-resolved local doctor object (with stable "doc_X" id).
    // Re-fetch from the local store so availability/profile edits persist.
    const localDoctors = ApiService.getDoctorsLocal();
    const refreshed = localDoctors.find(d => d.id === currentDoctorObj.id);
    if (refreshed) currentDoctorObj = refreshed;

    await refreshStats();
    await populateOverviewTodaySchedule();
    await populateFullAppointments();
    await populatePatientsRoster();
    await populateSharedFiles();
    populateAvailabilityTab();
    populateProfileTab();
}

async function refreshStats() {
    const appointments = await ApiService.getDoctorAppointments(currentDoctorObj.id);
    const todayStr = new Date().toISOString().split("T")[0];

    // Today's appointments count
    const todayConsults = appointments.filter(a => a.date === todayStr && a.status !== "Cancelled");
    document.getElementById("statTodayConsults").textContent = todayConsults.length;

    // Pending Booking requests count
    const pending = appointments.filter(a => a.status === "Pending");
    document.getElementById("statPendingApts").textContent = pending.length;

    // Authorized patients count = patients who granted access to THIS doctor.
    const authorized = await ApiService.getAuthorizedPatientsForDoctor(currentDoctorObj.id);
    document.getElementById("statTotalPatients").textContent = authorized.length;
}

// =========================================================================
// TAB: OVERVIEW & TODAY CALENDAR
// =========================================================================
async function populateOverviewTodaySchedule() {
    const body = document.getElementById("overviewTodayAptsBody");
    if (!body) return;

    const appointments = await ApiService.getDoctorAppointments(currentDoctorObj.id);
    const todayStr = new Date().toISOString().split("T")[0];
    
    const todayApts = appointments.filter(a => a.date === todayStr);
    body.innerHTML = "";

    if (todayApts.length > 0) {
        todayApts.forEach(apt => {
            let statusClass = "status-pending";
            if (apt.status === "Confirmed") statusClass = "status-confirmed";
            else if (apt.status === "Cancelled") statusClass = "status-cancelled";
            else if (apt.status === "Completed") statusClass = "status-completed";

const aptKey = apt._id || apt.id;
            let controls = "";
            if (apt.status === "Pending") {
                controls = `<button class="btn-sm-action btn-confirm" onclick="updateAptStatus('${aptKey}', 'Confirmed')"><i class="fa-solid fa-check"></i> Confirm</button>`;
            } else if (apt.status === "Confirmed") {
                controls = `<button class="btn-sm-action btn-complete" onclick="updateAptStatus('${aptKey}', 'Completed')"><i class="fa-solid fa-circle-check"></i> Complete</button>`;
            } else {
                controls = `<span style="font-size:12px; color:#94A3B8;">Closed</span>`;
            }

            body.innerHTML += `
                <tr>
                    <td><strong>${apt.patientName}</strong></td>
                    <td>${apt.time}</td>
                    <td>${apt.reason}</td>
                    <td><span class="status-badge ${statusClass}">${apt.status}</span></td>
                    <td>${controls}</td>
                </tr>
            `;
        });
    } else {
        body.innerHTML = `<tr><td colspan="5" style="text-align:center; color:#64748B;">No consultations scheduled for today.</td></tr>`;
    }
}

// =========================================================================
// TAB: APPOINTMENTS FULL LIST
// =========================================================================
async function populateFullAppointments() {
    const body = document.getElementById("appointmentsTableBody");
    if (!body) return;

    const appointments = await ApiService.getDoctorAppointments(currentDoctorObj.id);
    body.innerHTML = "";

    if (appointments.length > 0) {
        appointments.forEach(apt => {
            let statusClass = "status-pending";
            if (apt.status === "Confirmed") statusClass = "status-confirmed";
            else if (apt.status === "Cancelled") statusClass = "status-cancelled";
            else if (apt.status === "Completed") statusClass = "status-completed";

const aptKey = apt._id || apt.id;
            let controls = "";
            if (apt.status === "Pending") {
                controls = `
                    <button class="btn-sm-action btn-confirm" onclick="updateAptStatus('${aptKey}', 'Confirmed')"><i class="fa-solid fa-check"></i> Confirm</button>
                    <button class="btn-sm-action btn-cancel" onclick="updateAptStatus('${aptKey}', 'Cancelled')"><i class="fa-solid fa-xmark"></i> Cancel</button>
                `;
            } else if (apt.status === "Confirmed") {
                controls = `
                    <button class="btn-sm-action btn-complete" onclick="updateAptStatus('${aptKey}', 'Completed')"><i class="fa-solid fa-circle-check"></i> Complete</button>
                    <button class="btn-sm-action btn-cancel" onclick="updateAptStatus('${aptKey}', 'Cancelled')"><i class="fa-solid fa-xmark"></i> Cancel</button>
                `;
            } else {
                controls = `<span style="font-size:12px; color:#94A3B8;">Closed</span>`;
            }

            body.innerHTML += `
                <tr>
                    <td><strong>${aptKey}</strong></td>
                    <td>${apt.patientName}</td>
                    <td>${apt.date}</td>
                    <td>${apt.time}</td>
                    <td>${apt.reason}</td>
                    <td><span class="status-badge ${statusClass}">${apt.status}</span></td>
                    <td>${controls}</td>
                </tr>
            `;
        });
    } else {
        body.innerHTML = `<tr><td colspan="7" style="text-align:center; color:#64748B;">No clinical history recorded in system.</td></tr>`;
    }
}

window.updateAptStatus = async function(aptId, newStatus) {
    const res = await ApiService.updateAppointmentStatus(aptId, newStatus);
    if (res.success) {
        showDoctorAlert(`Appointment marked as: ${newStatus}`, "success");
        refreshAllDoctorData();
    }
};

// =========================================================================
// TAB: AUTHORIZED PATIENTS ROSTER & PRIVACY CONTROLS
// =========================================================================
async function populatePatientsRoster() {
    const body = document.getElementById("patientsTableBody");
    if (!body) return;

    // Retrieve ONLY patients who granted access to THIS doctor.
    const authorized = await ApiService.getAuthorizedPatientsForDoctor(currentDoctorObj.id);

    body.innerHTML = "";

if (authorized.length > 0) {
        const users = JSON.parse(localStorage.getItem("mc_users") || "[]");

        authorized.forEach(pat => {
            // Look up the patient's local profile for phone / dob.
            const profile = users.find(u => u.email === pat.patientEmail) || {};
            const phone = profile.phone || "--";
            const dob = profile.dob || "--";

            body.innerHTML += `
                <tr>
                    <td><strong>${pat.patientName}</strong></td>
                    <td>${pat.patientEmail}</td>
                    <td>${phone}</td>
                    <td>${dob}</td>
                    <td><span class="status-badge status-confirmed"><i class="fa-solid fa-shield-halved"></i> Access Granted</span></td>
                    <td>
                        <button class="btn-sm-action btn-complete" onclick="openPatientFolder('${pat.patientEmail}')"><i class="fa-solid fa-folder-open"></i> View Patient</button>
                    </td>
                </tr>
            `;
        });
    } else {
        body.innerHTML = `<tr><td colspan="6" style="text-align:center; color:#64748B;">No patients have granted access to you yet.</td></tr>`;
    }
}

// Opens the patient record view and (re)checks authorization for the SPECIFIC patient.
window.openPatientFolder = async function(patientEmail) {
    const modal = document.getElementById("patientFolderModal");
    const body = document.getElementById("patientFolderBody");
    if (!modal || !body) return;

    // Authorization check: only patients who granted access to THIS doctor may be viewed.
    const authorizedList = await ApiService.getAuthorizedPatientsForDoctor(currentDoctorObj.id);
    const permission = authorizedList.find(p => p.patientEmail === patientEmail);

    if (!permission) {
        body.innerHTML = `
            <div style="text-align:center; padding:30px;">
                <i class="fa-solid fa-lock" style="font-size:40px; color:#EF4444; margin-bottom:12px;"></i>
                <h3 style="font-size:18px; font-weight:700; color:#1E293B; margin-bottom:8px;">Access denied.</h3>
                <p style="color:#64748B; font-size:13px;">This patient has not granted you access to their protected medical records.</p>
                <button class="btn btn-secondary" style="margin-top:15px;" onclick="closePatientFolderModal()">Close</button>
            </div>
        `;
        modal.classList.add("active");
        return;
    }

    // Fetch the patient's OWN records (per-patient).
    const records = await ApiService.getMedicalRecords(patientEmail);
    const activeMedsHTML = (records.medications || []).map(m => `<li><strong>${m.name}</strong> - ${m.dosage} (${m.instructions})</li>`).join("");
    const vaccineHTML = (records.vaccinations || []).map(v => `<li>${v.name} (Administered: ${v.date})</li>`).join("");

    body.innerHTML = `
        <div class="patient-health-folder">
            <h3 style="font-size:20px; font-weight:700; margin-bottom:15px; border-bottom:1px solid #E2E8F0; padding-bottom:8px;"><i class="fa-solid fa-folder-open" style="color:#0EA5E9;"></i> Patient Digital Health Folder</h3>
            <p style="font-size:13px; color:#64748B; margin-bottom:15px;"><strong>Patient:</strong> ${permission.patientName} (${permission.patientEmail})</p>
            
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:20px; font-size:13px; margin-bottom:20px;">
                <div>
                    <p style="margin-bottom:8px;"><strong>Blood Group:</strong> ${records.bloodGroup || "--"}</p>
                    <p style="margin-bottom:8px;"><strong>Known Allergies:</strong> <span style="color:#EF4444; font-weight:600;">${records.allergies || "None"}</span></p>
                </div>
                <div>
                    <p style="margin-bottom:8px;"><strong>Chronic Conditions:</strong> ${records.conditions || "None"}</p>
                    <p style="margin-bottom:8px;"><strong>Surgical History:</strong> ${records.history || "None"}</p>
                </div>
            </div>

            <div style="margin-bottom:20px;">
                <h4 style="font-size:14px; font-weight:600; color:#0F172A; margin-bottom:8px; border-bottom:1px solid #F1F5F9; padding-bottom:4px;">Active Drug Regimen</h4>
                <ul style="padding-left:15px; font-size:13px;">
                    ${activeMedsHTML || "<li>No active medications cataloged.</li>"}
                </ul>
            </div>

            <div>
                <h4 style="font-size:14px; font-weight:600; color:#0F172A; margin-bottom:8px; border-bottom:1px solid #F1F5F9; padding-bottom:4px;">Immunization Log</h4>
                <ul style="padding-left:15px; font-size:13px;">
                    ${vaccineHTML || "<li>No immunizations registered.</li>"}
                </ul>
            </div>

            <!-- Prescription form for this specific patient -->
            <div style="margin-top:25px; border-top:1px solid #E2E8F0; padding-top:20px;">
                <h4 style="font-size:15px; font-weight:700; color:#0F172A; margin-bottom:15px;"><i class="fa-solid fa-prescription"></i> Issue Prescription to ${permission.patientName}</h4>
                <form id="prescriptionForm">
                    <input type="hidden" id="prescPatientEmail" value="${permission.patientEmail}">
                    <input type="hidden" id="prescPatientName" value="${permission.patientName}">
                    <div class="form-grid">
                        <div class="input-group">
                            <label for="prescMedicine">Medicine Name</label>
                            <input type="text" id="prescMedicine" placeholder="e.g. Paracetamol" required>
                        </div>
                        <div class="input-group">
                            <label for="prescDosage">Dosage</label>
                            <input type="text" id="prescDosage" placeholder="e.g. 500mg" required>
                        </div>
                    </div>
                    <div style="display:grid; grid-template-columns:1fr 1fr; gap:20px; margin-top:15px;">
                        <div class="input-group">
                            <label for="prescFrequency">Frequency</label>
                            <input type="text" id="prescFrequency" placeholder="e.g. Twice a day" required>
                        </div>
                        <div class="input-group">
                            <label for="prescDuration">Duration</label>
                            <input type="text" id="prescDuration" placeholder="e.g. 5 days" required>
                        </div>
                    </div>
                    <div class="input-group" style="margin-top:15px;">
                        <label for="prescInstructions">Instructions</label>
                        <input type="text" id="prescInstructions" placeholder="e.g. Take after food">
                    </div>
                    <div class="input-group" style="margin-top:15px;">
                        <label for="prescNotes">Additional Doctor Notes</label>
                        <textarea id="prescNotes" rows="2" style="width:100%; padding:12px 16px; border:1px solid #CBD5E1; border-radius:10px;" placeholder="e.g. Drink sufficient water."></textarea>
                    </div>
                    <div style="display:flex; justify-content:flex-end; gap:12px; margin-top:20px;">
                        <button type="button" class="btn btn-secondary" onclick="closePatientFolderModal()">Close</button>
                        <button type="submit" class="btn">Issue Prescription <i class="fa-solid fa-paper-plane"></i></button>
                    </div>
                </form>
            </div>
        </div>
    `;

    // Bind the prescription submit for this specific patient.
    const pForm = document.getElementById("prescriptionForm");
    if (pForm) {
        pForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            await submitPrescription(permission);
        });
    }

    modal.classList.add("active");
};

// Saves a prescription specifically for the selected patient.
async function submitPrescription(patientObj) {
    const data = {
        medicine: document.getElementById("prescMedicine").value.trim(),
        dosage: document.getElementById("prescDosage").value.trim(),
        frequency: document.getElementById("prescFrequency").value.trim(),
        duration: document.getElementById("prescDuration").value.trim(),
        instructions: document.getElementById("prescInstructions").value.trim(),
        notes: document.getElementById("prescNotes").value.trim()
    };

    if (!data.medicine || !data.dosage || !data.frequency || !data.duration) {
        showDoctorAlert("Please complete all required prescription fields.", "error");
        return;
    }

    const res = await ApiService.createPrescription(patientObj, data);
    if (res.success) {
        showDoctorAlert(`Prescription issued to ${patientObj.patientName}.`, "success");
        const pForm = document.getElementById("prescriptionForm");
        if (pForm) pForm.reset();
    } else {
        showDoctorAlert("Failed to save prescription. " + (res.message || ""), "error");
    }
}

window.closePatientFolderModal = function() {
    const modal = document.getElementById("patientFolderModal");
    if (modal) modal.classList.remove("active");
};

// =========================================================================
// TAB: SHARED MEDICAL FILES
// =========================================================================
async function populateSharedFiles() {
    const body = document.getElementById("reportsTableBody");
    if (!body) return;

    body.innerHTML = "";

    // Only aggregate reports from patients who granted THIS doctor access.
    const authorized = await ApiService.getAuthorizedPatientsForDoctor(currentDoctorObj.id);

    if (authorized.length === 0) {
        body.innerHTML = `<tr><td colspan="6" style="text-align:center; color:#64748B;">No patients have granted access to you yet.</td></tr>`;
        return;
    }

    let rows = "";
    for (const pat of authorized) {
        const reports = await ApiService.getMedicalReports(pat.patientEmail);
        if (reports.length > 0) {
reports.forEach(r => {
                rows += `
                    <tr>
                        <td><strong>${pat.patientName}</strong></td>
                        <td>${r.name}</td>
                        <td>${r.type}</td>
                        <td>${r.uploadDate}</td>
                        <td>${r.size}</td>
                        <td style="max-width:250px; font-size:12px; color:#64748B;">"${r.contentSummary}"</td>
                        <td>
                            <button class="btn-sm-action btn-complete" onclick="downloadReportFile('${r.name}', '${r.type}', '${r.uploadDate}', '${r.contentSummary}')"><i class="fa-solid fa-download"></i> Download</button>
                        </td>
                    </tr>
                `;
            });
        }
    }

    body.innerHTML = rows || `<tr><td colspan="6" style="text-align:center; color:#64748B;">No shared diagnostic files available from authorized patients.</td></tr>`;
}

// =========================================================================
// TAB: AVAILABILITY & SCHEDULER MANAGEMENT
// =========================================================================
function populateAvailabilityTab() {
    const feeInput = document.getElementById("consultFee");
    const locInput = document.getElementById("consultLocation");
    if (!feeInput || !locInput) return;

    feeInput.value = currentDoctorObj.fee;
    locInput.value = currentDoctorObj.location;

    // Render checking states
    const boxes = document.querySelectorAll("#schedulerDaysGrid input[type='checkbox']");
    boxes.forEach(box => {
        const day = box.value;
        const isActive = currentDoctorObj.availability.days.includes(day);
        box.checked = isActive;
        
        // style box wrapper
        const boxWrapper = box.closest(".schedule-day-box");
        if (boxWrapper) boxWrapper.classList.toggle("active", isActive);
    });
}

window.toggleScheduleDay = function(boxWrapper) {
    const checkbox = boxWrapper.querySelector("input[type='checkbox']");
    checkbox.checked = !checkbox.checked;
    boxWrapper.classList.toggle("active", checkbox.checked);
};

function setupAvailabilityForm() {
    const form = document.getElementById("availabilityForm");
    if (!form) return;

    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const fee = parseInt(document.getElementById("consultFee").value);
        const location = document.getElementById("consultLocation").value.trim();

        // Get checked days
        const checkedDays = [];
        const checkboxes = document.querySelectorAll("#schedulerDaysGrid input[type='checkbox']");
        checkboxes.forEach(box => {
            if (box.checked) checkedDays.push(box.value);
        });

        if (checkedDays.length === 0) {
            alert("Please select at least one available work day.");
            return;
        }

        // Update local object
        currentDoctorObj.fee = fee;
        currentDoctorObj.location = location;
        currentDoctorObj.availability.days = checkedDays;

        // Save to global list
        const doctors = JSON.parse(localStorage.getItem("mc_doctors"));
        const idx = doctors.findIndex(d => d.id === currentDoctorObj.id);
        if (idx !== -1) {
            doctors[idx] = currentDoctorObj;
            localStorage.setItem("mc_doctors", JSON.stringify(doctors));
        }

        showDoctorAlert("Clinical calendar settings saved successfully.", "success");
        refreshAllDoctorData();
    });
}

// =========================================================================
// TAB: DOCTOR PROFILE BIO EDITING
// =========================================================================
function populateProfileTab() {
    const nameInput = document.getElementById("docFormName");
    if (!nameInput) return;

    nameInput.value = currentDoctorObj.name;
    document.getElementById("docFormQuals").value = currentDoctorObj.qualification;
    document.getElementById("docFormBio").value = currentDoctorObj.bio;
}

function setupProfileForm() {
    const form = document.getElementById("doctorProfileForm");
    if (!form) return;

    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const quals = document.getElementById("docFormQuals").value.trim();
        const bio = document.getElementById("docFormBio").value.trim();

        // Update local
        currentDoctorObj.qualification = quals;
        currentDoctorObj.bio = bio;

        // Save
        const doctors = JSON.parse(localStorage.getItem("mc_doctors"));
        const idx = doctors.findIndex(d => d.id === currentDoctorObj.id);
        if (idx !== -1) {
            doctors[idx] = currentDoctorObj;
            localStorage.setItem("mc_doctors", JSON.stringify(doctors));
        }

        showDoctorAlert("Specialist bio profile saved.", "success");
        refreshAllDoctorData();
    });
}

// =========================================================================
// DOWNLOAD REPORT (client-side generated diagnostic file)
// =========================================================================
window.downloadReportFile = function(name, type, date, summary) {
    const content = [
        "MEDICARE+ DIAGNOSTIC REPORT",
        "======================================",
        `Report Title : ${name}`,
        `Category     : ${type}`,
        `Date Uploaded: ${date}`,
        "",
        "CLINICAL SUMMARY",
        "--------------------------------------",
        summary || "No summary provided.",
        "",
        "Generated from MediCare+ Doctor Portal.",
        `Downloaded on: ${new Date().toLocaleString()}`
    ].join("\n");

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${name.replace(/[^a-z0-9]+/gi, "_")}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    showDoctorAlert(`Downloading report: ${name}`, "success");
};

// =========================================================================
// DOCTOR LOGOUT
// =========================================================================
window.handleDoctorLogout = function() {
    ApiService.logoutUser();
    window.location.href = "doctor-login.html";
};

// =========================================================================
// TOAST UTILITY
// =========================================================================
function showDoctorAlert(message, type = "success") {
    const banner = document.getElementById("doctorToastAlert");
    if (!banner) return;

    banner.className = `alert-banner-box alert-${type}`;
    banner.style.padding = "12px 20px";
    banner.style.borderRadius = "8px";
    banner.style.fontSize = "13px";
    banner.style.fontWeight = "500";
    banner.style.marginBottom = "20px";
    banner.style.display = "flex";
    banner.style.alignItems = "center";
    banner.style.gap = "10px";
    banner.style.animation = "fadeIn 0.3s";

    if (type === "success") {
        banner.style.background = "#DCFCE7";
        banner.style.color = "#16A34A";
        banner.style.border = "1px solid #BBF7D0";
        banner.innerHTML = `<i class="fa-solid fa-circle-check"></i> <span>${message}</span>`;
    } else {
        banner.style.background = "#FEE2E2";
        banner.style.color = "#EF4444";
        banner.style.border = "1px solid #FCA5A5";
        banner.innerHTML = `<i class="fa-solid fa-circle-xmark"></i> <span>${message}</span>`;
    }

    setTimeout(() => {
        banner.style.display = "none";
    }, 4000);
}
