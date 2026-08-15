// =========================================================================
// MEDICARE+ PATIENT DASHBOARD CORE LOGIC
// =========================================================================

let currentUser = null;
let patientRecords = null;

document.addEventListener("DOMContentLoaded", async () => {
    // 1. Session Verification
    currentUser = ApiService.getCurrentUser();

if (!currentUser) {
    console.log("No current user");
    return;
}
    
    // Redirect if wrong role accessed this page
    if (currentUser.role === 'doctor') {
        window.location.href = "doctor-dashboard.html";
        return;
    } else if (currentUser.role === 'admin') {
        window.location.href = "admin.html";
        return;
    }

    // Load patient profile data
    patientRecords = await ApiService.getMedicalRecords(currentUser.email);

    // Update Header Profile Badge
    document.getElementById("headerUserName").textContent = currentUser.name;
    document.getElementById("headerInitials").textContent = getInitials(currentUser.name);

    // Initialize View Navigation Links
    setupSidebarNavigation();

    // Populate Data panels
    refreshAllDashboardData();

// Bind Forms
    setupProfileForm();
    setupMedicationForm();
    setupRescheduleForm();
    setupPasswordForm();
setupDashboardChatbot();
    setupSidebarToggle();
});

// Helper for Initials
function getInitials(name) {
    return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
}

// =========================================================================
// SIDEBAR VIEW NAVIGATION SWITCHER
// =========================================================================
function setupSidebarNavigation() {
    const sidebarItems = document.querySelectorAll(".sidebar-item[data-tab]");
    const panels = document.querySelectorAll(".dashboard-panel");
    const headerTitle = document.getElementById("headerTitle");

    sidebarItems.forEach(item => {
        item.addEventListener("click", () => {
            const tabName = item.getAttribute("data-tab");
            
            // Switch tabs
            sidebarItems.forEach(el => el.classList.remove("active"));
            item.classList.add("active");

            // Switch Panels
            panels.forEach(panel => {
                panel.classList.toggle("active", panel.id === `panel-${tabName}`);
            });

            // Update Header Title
            const tabTitle = item.querySelector("a").textContent.trim();
            headerTitle.textContent = tabTitle;

            // Close sidebar on mobile after clicking
            const sidebar = document.getElementById("dashboardSidebar");
            if (sidebar) sidebar.classList.remove("active");

            // Custom tab trigger logic
            if (tabName === "notifications") {
                markAllNotificationsAsRead();
            }
        });
    });
}

// Global programmatic switch tab
window.switchActiveTab = function(tabName) {
    const item = document.querySelector(`.sidebar-item[data-tab="${tabName}"]`);
    if (item) {
        item.dispatchEvent(new Event("click"));
    }
};

function setupSidebarToggle() {
    const btn = document.getElementById("sidebarToggleBtn");
    const sidebar = document.getElementById("dashboardSidebar");
    
    if (btn && sidebar) {
        btn.addEventListener("click", (e) => {
            e.stopPropagation();
            sidebar.classList.toggle("active");
        });

        // Close sidebar if clicking outside
        document.addEventListener("click", (e) => {
            if (sidebar.classList.contains("active") && !sidebar.contains(e.target) && e.target !== btn) {
                sidebar.classList.remove("active");
            }
        });
    }
}

// =========================================================================
// REFRESH ALL DATA PANELS
// =========================================================================
async function refreshAllDashboardData() {
    // Re-fetch records
    patientRecords = await ApiService.getMedicalRecords(currentUser.email);

    // Refresh Overview stats
    await refreshStats();

    // Populate tabs
    await populateOverview();
    populateProfile();
    await populateAppointments();
    await populateMedicalRecords();
    await populateReportsList();
    await populatePrescriptions();
    populateMedications();
    await populateLabReports();
    populateVaccinations();
    await populateNotifications();
}

// =========================================================================
// COUNTER STATS
// =========================================================================
async function refreshStats() {
    const apts = await ApiService.getPatientAppointments(currentUser.email);
    const reports = await ApiService.getMedicalReports();
    const pres = await ApiService.getPrescriptions();
    const nots = await ApiService.getNotifications();

    document.getElementById("statTotalApts").textContent = apts.length;
    document.getElementById("statTotalReports").textContent = reports.length;
    document.getElementById("statTotalPres").textContent = pres.length;
    
    const unreadNots = nots.filter(n => !n.read).length;
    document.getElementById("statTotalNots").textContent = unreadNots;
    
    // Update red notification dots
    const bellDot = document.getElementById("bellDot");
    const sideBadge = document.getElementById("sideBadgeNot");

    if (bellDot) bellDot.style.display = unreadNots > 0 ? "block" : "none";
    if (sideBadge) {
        sideBadge.textContent = unreadNots;
        sideBadge.style.display = unreadNots > 0 ? "inline-block" : "none";
    }
}

// =========================================================================
// TAB: OVERVIEW POPULATOR
// =========================================================================
async function populateOverview() {
    const overviewUpcomingCard = document.getElementById("overviewUpcomingCard");
    const overviewReportsTableBody = document.getElementById("overviewReportsTableBody");

    if (!overviewUpcomingCard) return;

    // Load active records
    document.getElementById("quickBloodGroup").textContent = patientRecords?.bloodGroup || "--";
    document.getElementById("quickAllergies").textContent = patientRecords?.allergies || "None";
    document.getElementById("quickConditions").textContent = patientRecords?.conditions || "None";

    // 1. Load Upcoming Appointment
    const appointments = await ApiService.getPatientAppointments(currentUser.email);
    const activeApts = appointments.filter(a => a.status === "Confirmed" || a.status === "Pending");
    
    if (activeApts.length > 0) {
        // Sort by closest date
        activeApts.sort((a, b) => new Date(a.date) - new Date(b.date));
        const nextApt = activeApts[0];

        overviewUpcomingCard.innerHTML = `
            <div class="upcoming-apt-card">
                <div class="upcoming-apt-details">
                    <h4>${nextApt.doctorName}</h4>
                    <p class="specialty">${nextApt.department} Department</p>
                    <p><i class="fa-solid fa-calendar-days"></i> ${nextApt.date}</p>
                    <p><i class="fa-solid fa-clock"></i> ${nextApt.time}</p>
                    <p><i class="fa-solid fa-location-dot"></i> ${nextApt.location}</p>
                </div>
                <div class="upcoming-apt-badge">
                    <span>Booking Status</span>
                    <div class="status-badge ${nextApt.status === 'Confirmed' ? 'status-confirmed' : 'status-pending'}" style="margin-top: 5px;">
                        ${nextApt.status}
                    </div>
                </div>
            </div>
        `;
    } else {
        overviewUpcomingCard.innerHTML = `
            <div style="text-align: center; padding: 25px; color: #64748B;">
                <i class="fa-solid fa-calendar-xmark" style="font-size: 32px; margin-bottom: 8px;"></i>
                <p>No upcoming appointments found.</p>
                <a href="index.html#appointment" class="btn btn-sm" style="margin-top: 10px; display: inline-block;">Schedule One now</a>
            </div>
        `;
    }

    // 2. Load recent reports (first 3)
    const reports = await ApiService.getMedicalReports();
    const recentReports = reports.slice(0, 3);
    
    if (overviewReportsTableBody) {
        overviewReportsTableBody.innerHTML = "";
        if (recentReports.length > 0) {
            recentReports.forEach(r => {
                overviewReportsTableBody.innerHTML += `
                    <tr>
                        <td><strong>${r.name}</strong></td>
                        <td>${r.type}</td>
                        <td>${r.uploadDate}</td>
                        <td><span class="status-badge status-confirmed">${r.status}</span></td>
                    </tr>
                `;
            });
        } else {
            overviewReportsTableBody.innerHTML = `<tr><td colspan="4" style="text-align:center; color:#64748B;">No medical files uploaded yet.</td></tr>`;
        }
    }
}

// =========================================================================
// TAB: PROFILE
// =========================================================================
function populateProfile() {
    const form = document.getElementById("profileForm");
    if (!form) return;

    document.getElementById("profName").value = currentUser.name;
    document.getElementById("profEmail").value = currentUser.email;
    document.getElementById("profPhone").value = currentUser.phone || "";
    document.getElementById("profDob").value = currentUser.dob || "";
    document.getElementById("profGender").value = currentUser.gender || "Male";
    document.getElementById("profBlood").value = patientRecords.bloodGroup || "";
    document.getElementById("profAllergies").value = patientRecords.allergies || "";
    document.getElementById("profConditions").value = patientRecords.conditions || "";
}

function setupProfileForm() {
    const form = document.getElementById("profileForm");
    if (!form) return;

    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const name = document.getElementById("profName").value.trim();
        const phone = document.getElementById("profPhone").value.trim();
        const dob = document.getElementById("profDob").value;
        const gender = document.getElementById("profGender").value;

        const blood = document.getElementById("profBlood").value.trim();
        const allergies = document.getElementById("profAllergies").value.trim();
        const conditions = document.getElementById("profConditions").value.trim();

        // 1. Update session storage & users list
        const users = JSON.parse(localStorage.getItem("mc_users"));
        const userIndex = users.findIndex(u => u.email === currentUser.email);
        if (userIndex !== -1) {
            users[userIndex].name = name;
            users[userIndex].phone = phone;
            users[userIndex].dob = dob;
            users[userIndex].gender = gender;
            localStorage.setItem("mc_users", JSON.stringify(users));

            // update current session
            currentUser = users[userIndex];
            sessionStorage.setItem("mc_current_user", JSON.stringify(currentUser));
        }

        // 2. Update medical records file
        patientRecords.bloodGroup = blood;
        patientRecords.allergies = allergies;
        patientRecords.conditions = conditions;
        await ApiService.updateMedicalRecords(patientRecords);

        showDashboardAlert("Profile details updated successfully!", "success");
        refreshAllDashboardData();
    });
}

// =========================================================================
// TAB: APPOINTMENTS
// =========================================================================
async function populateAppointments() {
    const body = document.getElementById("appointmentsTableBody");
    if (!body) return;

    const appointments = await ApiService.getPatientAppointments(currentUser.email);
    body.innerHTML = "";

    if (appointments.length > 0) {
        appointments.forEach(apt => {
            let statusClass = "status-pending";
            if (apt.status === "Confirmed") statusClass = "status-confirmed";
            else if (apt.status === "Cancelled") statusClass = "status-cancelled";
            else if (apt.status === "Completed") statusClass = "status-completed";

            let actionsHTML = "";
            if (apt.status === "Pending" || apt.status === "Confirmed") {
                actionsHTML = `
                    <button class="btn-sm-action btn-reschedule" onclick="triggerReschedule('${apt.id}', '${apt.date}')">Reschedule</button>
                    <button class="btn-sm-action btn-cancel" onclick="triggerCancelAppointment('${apt.id}')">Cancel</button>
                `;
            } else {
                actionsHTML = `<span style="color: #94A3B8; font-size:12px;">No Actions Available</span>`;
            }

            body.innerHTML += `
                <tr>
                    <td><strong>${apt.id}</strong></td>
                    <td>${apt.doctorName}</td>
                    <td>${apt.department}</td>
                    <td>${apt.date}</td>
                    <td>${apt.time}</td>
                    <td><span class="status-badge ${statusClass}">${apt.status}</span></td>
                    <td>${apt.type}</td>
                    <td>${actionsHTML}</td>
                </tr>
            `;
        });
    } else {
        body.innerHTML = `<tr><td colspan="8" style="text-align:center; color:#64748B;">No appointments booked yet.</td></tr>`;
    }
}

window.triggerCancelAppointment = async function(aptId) {
    if (confirm("Are you sure you want to cancel this consultation booking?")) {
        const res = await ApiService.cancelAppointment(aptId);
        if (res.success) {
            showDashboardAlert("Appointment cancelled successfully.", "success");
            refreshAllDashboardData();
        } else {
            showDashboardAlert("Failed to cancel appointment.", "error");
        }
    }
};

window.triggerReschedule = function(aptId, currentDate) {
    const modal = document.getElementById("rescheduleModal");
    if (!modal) return;

    document.getElementById("reschedAptId").value = aptId;
    
    const dateInput = document.getElementById("reschedDate");
    dateInput.value = currentDate;
    dateInput.setAttribute("min", new Date().toISOString().split("T")[0]);

    modal.classList.add("active");
};

window.closeRescheduleModal = function() {
    const modal = document.getElementById("rescheduleModal");
    if (modal) modal.classList.remove("active");
};

function setupRescheduleForm() {
    const form = document.getElementById("rescheduleForm");
    if (!form) return;

    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const id = document.getElementById("reschedAptId").value;
        const date = document.getElementById("reschedDate").value;
        const time = document.getElementById("reschedTime").value;

        const res = await ApiService.rescheduleAppointment(id, date, time);
        if (res.success) {
            showDashboardAlert("Rescheduling request submitted. Under clinical approval.", "success");
            closeRescheduleModal();
            refreshAllDashboardData();
        } else {
            showDashboardAlert("Rescheduling failed.", "error");
        }
    });
}

// =========================================================================
// TAB: MEDICAL RECORDS (CLINICAL SHARING)
// =========================================================================
async function populateMedicalRecords() {
    const grid = document.getElementById("shareDoctorsGrid");
    if (!grid) return;

    document.getElementById("recsAllergies").textContent = patientRecords.allergies || "None";
    document.getElementById("recsConditions").textContent = patientRecords.conditions || "None";
    document.getElementById("recsBlood").textContent = patientRecords.bloodGroup || "--";
    document.getElementById("recsHistory").textContent = patientRecords.history || "None";

// Use the local doctors so the toggle uses the stable "doc_X" id that
    // matches the doctor dashboard's access-permission store.
    const doctors = ApiService.getDoctorsLocal();
    grid.innerHTML = "";

    doctors.forEach(doc => {
        const isShared = patientRecords.sharedWith.includes(doc.id);
        const card = document.createElement("div");
        card.className = "share-doctor-card";
        card.innerHTML = `
            <div class="share-doctor-info">
                <img src="${doc.image}" alt="${doc.name}">
                <div>
                    <h4>${doc.name}</h4>
                    <p>${doc.specialty}</p>
                </div>
            </div>
            <label class="toggle-switch-wrapper">
                <input type="checkbox" id="share_toggle_${doc.id}" ${isShared ? 'checked' : ''} onchange="toggleRecordSharing('${doc.id}', this.checked)">
                <span class="toggle-slider"></span>
            </label>
        `;
        grid.appendChild(card);
    });
}

window.toggleRecordSharing = async function(doctorId, checked) {
    const res = await ApiService.toggleDoctorSharing(doctorId, checked);
    if (res.success) {
        showDashboardAlert(
            checked ? "Record sharing authorized for this doctor." : "Clinical sharing revoked for this doctor.",
            "success"
        );
        refreshAllDashboardData();
    }
};

// =========================================================================
// TAB: MEDICAL REPORTS (UPLOAD & AI EXPLAIN)
// =========================================================================
async function populateReportsList() {
    const body = document.getElementById("reportsTableBody");
    if (!body) return;

    const reports = await ApiService.getMedicalReports();
    body.innerHTML = "";

    if (reports.length > 0) {
        reports.forEach(r => {
            body.innerHTML += `
                <tr>
                    <td><strong>${r.name}</strong></td>
                    <td>${r.type}</td>
                    <td>${r.uploadDate}</td>
                    <td>${r.size}</td>
                    <td><span class="status-badge status-confirmed">${r.status}</span></td>
                    <td>
                        <button class="btn-sm-action btn-reschedule" style="background:#DCFCE7; color:#16A34A;" onclick="explainReportAI('${r.id}')"><i class="fa-solid fa-robot"></i> Explain Report</button>
                        <button class="btn-sm-action btn-reschedule" onclick="mockDownload('${r.name}')"><i class="fa-solid fa-download"></i> Download</button>
                        <button class="btn-sm-action btn-cancel" onclick="deleteReport('${r.id}')"><i class="fa-solid fa-trash"></i> Delete</button>
                    </td>
                </tr>
            `;
        });
    } else {
        body.innerHTML = `<tr><td colspan="6" style="text-align:center; color:#64748B;">No medical reports uploaded yet.</td></tr>`;
    }
}

// File Selection simulation
const dragArea = document.getElementById("uploadDragArea");
const fileInput = document.getElementById("reportFileInput");

if (fileInput) {
    fileInput.addEventListener("change", (e) => {
        const file = e.target.files[0];
        if (file) {
            showUploadForm(file.name, file.size);
        }
    });
}

function showUploadForm(fileName, fileSize) {
    const fields = document.getElementById("customUploadFields");
    if (fields) {
        fields.style.display = "grid";
        document.getElementById("uploadFileName").value = fileName;
        
        // Save metadata on drag area
        dragArea.dataset.sizeText = (fileSize / (1024 * 1024)).toFixed(1) + " MB";
    }
}

window.cancelFileSelection = function() {
    const fields = document.getElementById("customUploadFields");
    if (fields) fields.style.display = "none";
    if (fileInput) fileInput.value = "";
};

window.submitFileReport = async function() {
    const name = document.getElementById("uploadFileName").value.trim();
    const type = document.getElementById("uploadFileType").value;
    const size = dragArea.dataset.sizeText || "1.5 MB";

    if (name === "") {
        alert("Please enter a report title.");
        return;
    }

    const res = await ApiService.uploadMedicalReport(name, type, size);
    if (res.success) {
        showDashboardAlert("Diagnostic report uploaded securely.", "success");
        cancelFileSelection();
        refreshAllDashboardData();
    }
};

window.deleteReport = async function(id) {
    if (confirm("Are you sure you want to permanently delete this report file?")) {
        const res = await ApiService.deleteMedicalReport(id);
        if (res.success) {
            showDashboardAlert("Report deleted.", "success");
            refreshAllDashboardData();
        }
    }
};

window.mockDownload = function(fileName) {
    showDashboardAlert(`Initiating download for: ${fileName}`, "success");
};

// AI Explain Report Action
window.explainReportAI = async function(reportId) {
    const reports = await ApiService.getMedicalReports();
    const report = reports.find(r => r.id === reportId);
    if (!report) return;

    showDashboardAlert("Analyzing report. Redirecting to AI Workspace...", "success");
    
    // Switch to Assistant tab
    switchActiveTab("assistant");

    // Push explanation query into Chatbot Input and submit
    const chatInput = document.getElementById("panelChatInput");
    if (chatInput) {
        chatInput.value = `Explain my medical report: ${report.name} (Category: ${report.type}). Raw details: ${report.contentSummary}`;
        
        // Trigger submit
        setTimeout(() => {
            const form = document.getElementById("panelChatForm");
            if (form) form.dispatchEvent(new Event("submit"));
        }, 300);
    }
};

// =========================================================================
// TAB: PRESCRIPTIONS
// =========================================================================
async function populatePrescriptions() {
    const container = document.getElementById("prescriptionsContainer");
    if (!container) return;

// Load this patient's prescriptions from the backend (real DB), falling
    // back to the local per-patient store when offline.
    const prescriptions = await ApiService.getPatientPrescriptions(currentUser.email);
    container.innerHTML = "";

    if (prescriptions.length > 0) {
        prescriptions.forEach(p => {
            // New format issued by a doctor (flat prescription record).
            if (p.medicine) {
                container.innerHTML += `
                    <div class="card-panel" style="background:#F8FAFC; border:1px solid #E2E8F0;">
                        <div style="display:flex; justify-content:space-between; margin-bottom:15px; border-bottom:1px solid #E2E8F0; padding-bottom:8px;">
                            <span>Prescribed by: <strong>${p.doctorName || "--"}</strong></span>
                            <span>Issued: <strong>${(p.issuedAt || "").split("T")[0] || "--"}</strong></span>
                        </div>
                        <div style="border-left: 3px solid #0EA5E9; padding-left:12px; margin-bottom:10px;">
                            <div style="font-size:14px; font-weight:600; margin-bottom:4px;">${p.medicine} - ${p.dosage}</div>
                            <div style="font-size:12px; color:#64748B;">Frequency: ${p.frequency} | Duration: ${p.duration}</div>
                            <div style="font-size:12px; color:#475569;">Instructions: ${p.instructions || "None"}</div>
                            ${p.notes ? `<div style="font-size:12px; color:#475569;">Doctor notes: ${p.notes}</div>` : ""}
                        </div>
                    </div>
                `;
                return;
            }

            // Legacy seeded format (nested medicines[]).
            let medsHTML = "";
            (p.medicines || []).forEach(m => {
                medsHTML += `
                    <div style="border-left: 3px solid #0EA5E9; padding-left:12px; margin-bottom:10px;">
                        <strong>${m.name}</strong> - ${m.dosage}<br>
                        <span style="font-size:12px; color:#64748B;">Frequency: ${m.frequency} | Duration: ${m.duration}</span><br>
                        <span style="font-size:12px; color:#475569;">Instructions: ${m.instructions}</span>
                    </div>
                `;
            });

            container.innerHTML += `
                <div class="card-panel" style="background:#F8FAFC; border:1px solid #E2E8F0;">
                    <div style="display:flex; justify-content:space-between; margin-bottom:15px; border-bottom:1px solid #E2E8F0; padding-bottom:8px;">
                        <span>Prescribed by: <strong>${p.doctor}</strong> (${p.department})</span>
                        <span>Date: <strong>${p.date}</strong></span>
                    </div>
                    <p style="font-size:13px; margin-bottom:12px;"><strong>Diagnosis:</strong> ${p.diagnoses}</p>
                    <div>
                        ${medsHTML}
                    </div>
                </div>
            `;
        });
    } else {
        container.innerHTML = `<p style="text-align:center; color:#64748B;">No prescriptions available.</p>`;
    }
}

// =========================================================================
// TAB: MEDICATIONS SCHEDULES
// =========================================================================
function populateMedications() {
    const body = document.getElementById("medicationsTableBody");
    if (!body) return;

    body.innerHTML = "";
    if (patientRecords.medications && patientRecords.medications.length > 0) {
        patientRecords.medications.forEach((med, idx) => {
            body.innerHTML += `
                <tr>
                    <td><strong>${med.name}</strong></td>
                    <td>${med.dosage}</td>
                    <td>${med.instructions}</td>
                    <td><span class="status-badge status-confirmed">Active Tracking</span></td>
                    <td>
                        <button class="btn-sm-action btn-cancel" onclick="deleteMedication(${idx})">Remove</button>
                    </td>
                </tr>
            `;
        });
    } else {
        body.innerHTML = `<tr><td colspan="5" style="text-align:center; color:#64748B;">No active drugs cataloged.</td></tr>`;
    }
}

function setupMedicationForm() {
    const form = document.getElementById("addMedicationForm");
    if (!form) return;

    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const name = document.getElementById("medName").value.trim();
        const dosage = document.getElementById("medDosage").value.trim();
        const instructions = document.getElementById("medInstructions").value.trim();

        if (!patientRecords.medications) patientRecords.medications = [];

        patientRecords.medications.push({
            name, dosage, instructions, active: true
        });

        await ApiService.updateMedicalRecords(patientRecords);
        showDashboardAlert("Medicine logged successfully.", "success");
        form.reset();
        refreshAllDashboardData();
    });
}

window.deleteMedication = async function(idx) {
    patientRecords.medications.splice(idx, 1);
    await ApiService.updateMedicalRecords(patientRecords);
    showDashboardAlert("Medicine removed from schedule tracker.", "success");
    refreshAllDashboardData();
};

// =========================================================================
// TAB: LAB REPORTS
// =========================================================================
async function populateLabReports() {
    const container = document.getElementById("labReportsContainer");
    if (!container) return;

    const reports = await ApiService.getLabReports();
    container.innerHTML = "";

    if (reports.length > 0) {
        reports.forEach(r => {
            let resultsHTML = "";
            r.results.forEach(res => {
                const statusClass = res.status === 'High' || res.status === 'Low' ? 'color:#EF4444; font-weight:600;' : 'color:#16A34A;';
                resultsHTML += `
                    <tr>
                        <td>${res.name}</td>
                        <td><strong>${res.result}</strong></td>
                        <td>${res.referenceRange}</td>
                        <td style="${statusClass}">${res.status}</td>
                    </tr>
                `;
            });

            container.innerHTML += `
                <div class="lab-result-item-card">
                    <div class="lab-result-header">
                        <span>Analysis: <strong>${r.testName}</strong></span>
                        <span>Date: ${r.date}</span>
                    </div>
                    <table class="dashboard-table" style="background:#ffffff;">
                        <thead>
                            <tr>
                                <th>Test Parameter</th>
                                <th>Report Result</th>
                                <th>Healthy Standard Range</th>
                                <th>Status Alert</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${resultsHTML}
                        </tbody>
                    </table>
                </div>
            `;
        });
    } else {
        container.innerHTML = `<p style="text-align:center; color:#64748B;">No laboratory files cataloged.</p>`;
    }
}

// =========================================================================
// TAB: VACCINATIONS HISTORY
// =========================================================================
function populateVaccinations() {
    const body = document.getElementById("vaccinesTableBody");
    if (!body) return;

    body.innerHTML = "";
    if (patientRecords.vaccinations && patientRecords.vaccinations.length > 0) {
        patientRecords.vaccinations.forEach(v => {
            body.innerHTML += `
                <tr>
                    <td><span class="vaccine-badge"><i class="fa-solid fa-shield-virus"></i> ${v.name}</span></td>
                    <td>${v.date}</td>
                    <td><span class="status-badge status-confirmed">${v.status}</span></td>
                </tr>
            `;
        });
    } else {
        body.innerHTML = `<tr><td colspan="3" style="text-align:center; color:#64748B;">No immunization logs registered.</td></tr>`;
    }
}

// =========================================================================
// TAB: NOTIFICATIONS
// =========================================================================
async function populateNotifications() {
    const container = document.getElementById("notificationsContainer");
    if (!container) return;

    const notifications = await ApiService.getNotifications();
    container.innerHTML = "";

    if (notifications.length > 0) {
        notifications.forEach(n => {
            container.innerHTML += `
                <div class="card-panel" style="background:${n.read ? '#ffffff' : '#F0F9FF'}; border-left:4px solid ${n.read ? '#CBD5E1' : '#0EA5E9'}; margin-bottom:0; padding:16px;">
                    <div style="display:flex; justify-content:space-between; font-size:12px; color:#64748B; margin-bottom:6px;">
                        <span>Alert Broadcast</span>
                        <span>${n.date}</span>
                    </div>
                    <p style="font-size:13px; color:#1E293B; font-weight:${n.read ? '400' : '600'};">${n.message}</p>
                </div>
            `;
        });
    } else {
        container.innerHTML = `<p style="text-align:center; color:#64748B; padding:20px;">No alerts inbox notifications.</p>`;
    }
}

async function markAllNotificationsAsRead() {
    const notifications = await ApiService.getNotifications();
    for (const n of notifications) {
        if (!n.read) await ApiService.markNotificationRead(n.id);
    }
    refreshStats();
}

window.clearAllPanelNotifications = async function() {
    if (confirm("Permanently erase notifications logs?")) {
        await ApiService.clearAllNotifications();
        showDashboardAlert("Alert inbox cleared.", "success");
        refreshAllDashboardData();
    }
};

// =========================================================================
// TAB: AI ASSISTANT CHAT PANEL
// =========================================================================
function setupDashboardChatbot() {
    const form = document.getElementById("panelChatForm");
    const input = document.getElementById("panelChatInput");
    const messages = document.getElementById("panelChatMessages");

    if (!form || !messages) return;

    // Predefined suggested queries click
    messages.addEventListener("click", (e) => {
        if (e.target.classList.contains("suggested-query-btn")) {
            const queryText = e.target.textContent;
            handleDashboardChatSubmit(queryText);
        }
    });

    form.addEventListener("submit", (e) => {
        e.preventDefault();
        const text = input.value.trim();
        if (text === "") return;

        handleDashboardChatSubmit(text);
        input.value = "";
    });

    async function handleDashboardChatSubmit(query) {
        // Remove suggestions row
        const suggs = messages.querySelector(".suggested-queries");
        if (suggs) suggs.remove();

        // Push User Message
        appendPanelMessage("user", query);

        // Typing Indicator
        const typingId = appendPanelTyping();

        // Call API simulator
        const res = await ApiService.getSimulatedChatResponse(query);
        
        // Remove typing
        const typingEl = document.getElementById(typingId);
        if (typingEl) typingEl.remove();

        if (res.success) {
            appendPanelMessage("ai", res.message);
        } else {
            appendPanelMessage("ai", "Communication issue linking to Medicare services. Please try again.");
        }
    }

    function appendPanelMessage(sender, text) {
        const msgDiv = document.createElement("div");
        msgDiv.className = `chat-message ${sender === "user" ? "user-message" : "ai-message"}`;
        
        // Standard bullet lists formats support if present
        let formattedText = text;
        if (text.includes("1)")) {
            formattedText = text.replace(/(\d\)\s[^\d]+)/g, "<li>$1</li>").replace(/(<li>)/, "<ul style='margin-top:10px; padding-left:15px;'>$1").replace(/(<\/li>)$/, "$1</ul>");
        }

        msgDiv.innerHTML = `<p>${formattedText}</p>`;
        messages.appendChild(msgDiv);
        messages.scrollTop = messages.scrollHeight;
    }

    function appendPanelTyping() {
        const id = "typing_panel_" + Date.now();
        const div = document.createElement("div");
        div.id = id;
        div.className = "chat-message ai-message typing-indicator-wrapper";
        div.innerHTML = `
            <div class="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
            </div>
        `;
        messages.appendChild(div);
        messages.scrollTop = messages.scrollHeight;
        return id;
    }
}

// =========================================================================
// TAB: SETTINGS & PASSWORD CHANGE
// =========================================================================
function setupPasswordForm() {
    const form = document.getElementById("settingsPasswordForm");
    if (!form) return;

    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const oldPass = document.getElementById("oldPass").value;
        const newPass = document.getElementById("newPass").value;
        const confirmPass = document.getElementById("newPassConfirm").value;

        if (newPass !== confirmPass) {
            alert("New passwords do not match. Please verify.");
            return;
        }

        // Validate current password
        const users = JSON.parse(localStorage.getItem("mc_users"));
        const uIdx = users.findIndex(u => u.email === currentUser.email);
        
        if (uIdx !== -1) {
            if (users[uIdx].password !== oldPass) {
                alert("Old password does not match current records.");
                return;
            }

            // Save new
            users[uIdx].password = newPass;
            localStorage.setItem("mc_users", JSON.stringify(users));

            // update current session
            currentUser = users[uIdx];
            sessionStorage.setItem("mc_current_user", JSON.stringify(currentUser));

            showDashboardAlert("Security password updated successfully.", "success");
            form.reset();
        }
    });
}

// =========================================================================
// DASHBOARD LOGOUT
// =========================================================================
window.handleDashboardLogout = function() {
    ApiService.logoutUser();
    window.location.href = "auth.html";
};

// =========================================================================
// TOAST ALERT NOTIFICATION CREATOR
// =========================================================================
function showDashboardAlert(message, type = "success") {
    const banner = document.getElementById("dashboardToastAlert");
    if (!banner) return;

    banner.className = `alert-banner-box alert-${type}`;
    
    // Style directly inside JS helper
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

    // Auto-fade after 4s
    setTimeout(() => {
        banner.style.display = "none";
    }, 4000);
}
window.showDashboardAlert = showDashboardAlert;
