// =========================================================================
// MEDICARE+ MAIN PORTAL CORE LOGIC
// =========================================================================

document.addEventListener("DOMContentLoaded", () => {
    // Check user session and update Nav bar actions
    updateNavAuth();

    // Render Departments
    renderDepartments();

    // Render Packages
    renderPackages();

    // Setup Doctors Directory Search & Filters
    setupDoctorsDirectory();

    // Setup Appointment Booking Form
    setupAppointmentForm();

    // Setup Modals
    setupModals();

    // Setup FAQ Accordion
    setupFAQ();

    // Setup Mobile Navigation Menu
    setupMobileMenu();

    // Setup Back to Top Scroll Behavior
    setupBackToTop();

    // Setup Floating Chatbot Widget
    setupChatbot();
    
    // Smooth Scroll Reveal Animation
    setupScrollReveal();
});

// =========================================================================
// AUTH STATE HEADER MANAGER
// =========================================================================
function updateNavAuth() {
    const navActions = document.getElementById("navActions");
    if (!navActions) return;

    const currentUser = ApiService.getCurrentUser();
    if (currentUser) {
        let dashboardUrl = "dashboard.html";
        if (currentUser.role === "doctor") {
            dashboardUrl = "doctor-dashboard.html";
        } else if (currentUser.role === "admin") {
            dashboardUrl = "admin.html";
        }

        navActions.innerHTML = `
            <div class="user-nav-status">
                <span class="user-greeting">Hi, <strong>${currentUser.name}</strong></span>
                <a href="${dashboardUrl}" class="btn nav-btn"><i class="fa-solid fa-gauge"></i> Dashboard</a>
                <button class="btn-text-logout" id="navLogoutBtn" onclick="handleHeaderLogout()"><i class="fa-solid fa-right-from-bracket"></i> Logout</button>
            </div>
        `;
} else {
        navActions.innerHTML = `
            <a href="auth.html" class="btn nav-btn" id="navAuthBtn">Login / Register</a>
            <a href="doctor-login.html" class="btn-text nav-btn-text" title="Practitioner Portal">
                <i class="fa-solid fa-user-doctor"></i> Doctor Login
            </a>
        `;
    }
}

window.handleHeaderLogout = function() {
    ApiService.logoutUser();
    updateNavAuth();
    showToast("Logged out successfully");
    setTimeout(() => {
        window.location.reload();
    }, 500);
};

// =========================================================================
// MEDICAL DEPARTMENTS POPULATOR
// =========================================================================
let showAllDepts = false;

function renderDepartments() {
    const grid = document.getElementById("departmentGrid");
    const toggleBtn = document.getElementById("toggleAllDeptsBtn");
    if (!grid) return;

    grid.innerHTML = "";
    
    // Top 6 vs all 18
    const visibleDepts = showAllDepts ? window.DEPARTMENTS : window.DEPARTMENTS.slice(0, 6);

    visibleDepts.forEach(dept => {
        const card = document.createElement("div");
        card.className = "department-card reveal";
        card.setAttribute("data-department", dept.name);
        card.innerHTML = `
            <i class="${dept.icon}"></i>
            <h3>${dept.name}</h3>
            <p>${dept.description}</p>
            <button class="btn-text-link">View Specialists &rarr;</button>
        `;
        
        card.addEventListener("click", () => {
            // Set filter and scroll
            const deptFilter = document.getElementById("deptFilter");
            if (deptFilter) {
                deptFilter.value = dept.name;
                // Trigger change event to filter doctors list
                deptFilter.dispatchEvent(new Event("change"));
            }
            document.getElementById("doctors").scrollIntoView({ behavior: "smooth" });
        });

        grid.appendChild(card);
    });

    if (toggleBtn) {
        toggleBtn.textContent = showAllDepts ? "Show Less" : "Show All 18 Departments";
    }
}

// Bind load more departments button
const toggleDeptsBtn = document.getElementById("toggleAllDeptsBtn");
if (toggleDeptsBtn) {
    toggleDeptsBtn.addEventListener("click", () => {
        showAllDepts = !showAllDepts;
        renderDepartments();
    });
}

// =========================================================================
// HEALTH CHECKUP PACKAGES
// =========================================================================
function renderPackages() {
    const grid = document.getElementById("packagesGrid");
    if (!grid) return;

    grid.innerHTML = "";

    window.HEALTH_PACKAGES.forEach(pkg => {
        const card = document.createElement("div");
        card.className = `package-card ${pkg.featured ? 'featured' : ''} reveal`;
        
        let testListHTML = "";
        pkg.tests.forEach(test => {
            testListHTML += `<li><i class="fa-solid fa-circle-check"></i> ${test}</li>`;
        });

        card.innerHTML = `
            <div>
                <h3>${pkg.name}</h3>
                <h1>₹${pkg.price.toLocaleString("en-IN")}</h1>
                <p class="pkg-benefits">${pkg.benefits}</p>
                <ul>
                    ${testListHTML}
                </ul>
            </div>
            <button class="btn book-pkg-btn" data-package-name="${pkg.name}">Book Package</button>
        `;

        // Book checkup package click event
        card.querySelector(".book-pkg-btn").addEventListener("click", () => {
            document.getElementById("formReason").value = "General Checkup";
            document.getElementById("formMessage").value = `Interested in Booking health checkup pack: ${pkg.name}`;
            document.getElementById("appointment").scrollIntoView({ behavior: "smooth" });
            showToast(`Selected: ${pkg.name}`);
        });

        grid.appendChild(card);
    });
}

// =========================================================================
// FIND A DOCTOR SEARCH & FILTERS
// =========================================================================
let allDoctorsCached = [];

async function setupDoctorsDirectory() {
    const grid = document.getElementById("doctorResultsGrid");
    const deptFilter = document.getElementById("deptFilter");
    const searchInput = document.getElementById("doctorSearchInput");
    const locationFilter = document.getElementById("locationFilter");
    const availabilityFilter = document.getElementById("availabilityFilter");
    const experienceFilter = document.getElementById("experienceFilter");
    const clearFiltersBtn = document.getElementById("clearFiltersBtn");

    if (!grid) return;
    allDoctorsCached = window.DOCTORS || [];

    if (!allDoctorsCached.length) {
        console.error("Doctors data not found.");
        return;
    }

    // Load dynamic dropdown specialties filter
    if (deptFilter) {
        deptFilter.innerHTML = `<option value="">All Departments</option>`;
        window.DEPARTMENTS.forEach(dept => {
            deptFilter.innerHTML += `<option value="${dept.name}">${dept.name}</option>`;
        });
    }

    // Retrieve doctors list from local API layer
   // =========================================================
// LOAD DOCTORS
// Try backend first, then fall back to local data.js
// =========================================================

try {
    const response = await fetch(
        "http://localhost:5000/api/doctors"
    );

    if (!response.ok) {
        throw new Error(
            "Doctor API returned HTTP " + response.status
        );
    }

    const data = await response.json();

    if (data && Array.isArray(data.doctors)) {
        allDoctorsCached = data.doctors;
        console.log(
            "Doctors loaded from backend:",
            allDoctorsCached.length
        );
    } else {
        throw new Error("Invalid doctors API response");
    }

} catch (error) {

    console.warn(
        "Doctor API unavailable. Using local DOCTORS dataset.",
        error
    );

    allDoctorsCached = Array.isArray(window.DOCTORS)
        ? window.DOCTORS
        : [];
}

console.log(
    "Total doctors available:",
    allDoctorsCached.length
);

    // Trigger Filtering Handler
    function filterDoctors() {
        const query = searchInput ? searchInput.value.toLowerCase().trim() : "";
        const dept = deptFilter ? deptFilter.value : "";
        const location = locationFilter ? locationFilter.value : "";
        const day = availabilityFilter ? availabilityFilter.value : "";
        const expMin = experienceFilter && experienceFilter.value ? parseInt(experienceFilter.value) : 0;

        const filtered = allDoctorsCached.filter(doc => {
            // Search Query Filter
            const matchesQuery = query === "" || 
                doc.name.toLowerCase().includes(query) || 
                doc.specialty.toLowerCase().includes(query) || 
                doc.bio.toLowerCase().includes(query);

            // Specialty/Department Filter
            const matchesDept = dept === "" || doc.department === dept;

            // Location Filter
            const matchesLocation = location === "" || doc.location.includes(location);

            // Availability Day Filter
            const matchesDay = day === "" || doc.availability.days.includes(day);

            // Experience Filter
            const matchesExp = doc.experience >= expMin;

            return matchesQuery && matchesDept && matchesLocation && matchesDay && matchesExp;
        });

        renderDoctorCards(filtered);
    }

    // Bind events
    if (searchInput) searchInput.addEventListener("input", filterDoctors);
    if (deptFilter) deptFilter.addEventListener("change", filterDoctors);
    if (locationFilter) locationFilter.addEventListener("change", filterDoctors);
    if (availabilityFilter) availabilityFilter.addEventListener("change", filterDoctors);
    if (experienceFilter) experienceFilter.addEventListener("change", filterDoctors);

    if (clearFiltersBtn) {
        clearFiltersBtn.addEventListener("click", () => {
            if (searchInput) searchInput.value = "";
            if (deptFilter) deptFilter.value = "";
            if (locationFilter) locationFilter.value = "";
            if (availabilityFilter) availabilityFilter.value = "";
            if (experienceFilter) experienceFilter.value = "";
            filterDoctors();
        });
    }

    // Initial render all
    filterDoctors();
}

function renderDoctorCards(doctorsList) {
    const grid = document.getElementById("doctorResultsGrid");
    const countSpan = document.getElementById("resultsCount");
    if (!grid) return;

    grid.innerHTML = "";
    if (countSpan) countSpan.textContent = `${doctorsList.length} Doctors found`;

    if (doctorsList.length === 0) {
        grid.innerHTML = `
            <div class="no-results">
                <i class="fa-solid fa-user-slash"></i>
                <h3>No doctors matched your criteria</h3>
                <p>Try resetting filters or searching for alternative medical keywords.</p>
            </div>
        `;
        return;
    }

    doctorsList.forEach(doc => {
        const card = document.createElement("div");
        card.className = "doctor-result-card";
        
        let starsHTML = "";
        const fullStars = Math.floor(doc.rating);
        for (let i = 0; i < 5; i++) {
            if (i < fullStars) {
                starsHTML += `<i class="fa-solid fa-star"></i>`;
            } else {
                starsHTML += `<i class="fa-regular fa-star"></i>`;
            }
        }

        card.innerHTML = `
            <img src="${doc.image}" alt="${doc.name}">
            <div class="doc-badge-dept">${doc.department}</div>
            <div class="doctor-result-info">
                <h3>${doc.name}</h3>
                <p class="specialization">${doc.specialty}</p>
                <div class="rating-row">
                    <span class="stars">${starsHTML}</span>
                    <span class="rating-val">${doc.rating}</span>
                </div>
                <div class="doc-meta-details">
                    <p><i class="fa-solid fa-graduation-cap"></i> ${doc.qualification}</p>
                    <p><i class="fa-solid fa-briefcase"></i> ${doc.experience} Years Experience</p>
                    <p><i class="fa-solid fa-location-dot"></i> ${doc.location}</p>
                    <p class="availability-days"><i class="fa-solid fa-calendar-days"></i> ${doc.availability.days.join(", ")}</p>
                </div>
                <div class="doctor-result-buttons">
                    <button class="btn btn-secondary btn-sm" onclick="openProfileModal('${doc._id || doc.id}')">View Profile</button>
                    <button class="btn btn-sm book-doctor-btn" 
        data-doctor-name="${encodeURIComponent(doc.name)}"
        data-department="${encodeURIComponent(doc.department)}">
    Book Appointment
</button>
                </div>
            </div>
        `;
        grid.appendChild(card);
        const bookBtn = card.querySelector(".book-doctor-btn");

if (bookBtn) {
    bookBtn.addEventListener("click", () => {
        const doctorName = decodeURIComponent(
            bookBtn.dataset.doctorName
        );

        const department = decodeURIComponent(
            bookBtn.dataset.department
        );

        triggerDirectBooking(doctorName, department);
    });
}
    });
}

// Global functions for clicking elements in dynamic blocks
window.triggerDirectBooking = function(doctorName, department) {
    const deptSelect = document.getElementById("formDeptSelect");
    const docSelect = document.getElementById("formDoctorSelect");

    if (deptSelect) {
        deptSelect.value = department;
        deptSelect.dispatchEvent(new Event("change"));

        // Wait brief delay for doctor select to populate
        setTimeout(() => {
            if (docSelect) {
                docSelect.value = doctorName;
                docSelect.dispatchEvent(new Event("change"));
            }
        }, 100);
    }

    document.getElementById("appointment").scrollIntoView({ behavior: "smooth" });
    showToast(`Selected: ${doctorName}`);
};

// =========================================================================
// APPOINTMENT BOOKING FORM LOGIC
// =========================================================================
function setupAppointmentForm() {
    const form = document.getElementById("appointmentForm");
    const deptSelect = document.getElementById("formDeptSelect");
    const docSelect = document.getElementById("formDoctorSelect");
    const slotSelect = document.getElementById("formTimeSelect");
    const dateInput = document.getElementById("formDate");

    if (!form) return;
    // ==========================================
// AUTO-FILL LOGGED-IN PATIENT DETAILS (if any)
// ==========================================
// IMPORTANT: This runs on page load. We must NOT force login here — the
// homepage should open normally. Login is only required at submit time.
const loggedInUser = JSON.parse(
    localStorage.getItem("currentUser") || "null"
);

if (loggedInUser) {
    const patientNameInput = document.getElementById("formPatientName");
    const patientEmailInput = document.getElementById("formPatientEmail");
    const patientPhoneInput = document.getElementById("formPatientPhone");

    if (patientNameInput) patientNameInput.value = loggedInUser.name || "";
    if (patientEmailInput) patientEmailInput.value = loggedInUser.email || "";
    if (patientPhoneInput) patientPhoneInput.value = loggedInUser.phone || "";
}

    // Set minimum date to today
    const today = new Date().toISOString().split("T")[0];
    if (dateInput) dateInput.setAttribute("min", today);

    // Populate Departments dropdown
    if (deptSelect) {
        deptSelect.innerHTML = `<option value="">Select Department</option>`;
        window.DEPARTMENTS.forEach(dept => {
            deptSelect.innerHTML += `<option value="${dept.name}">${dept.name}</option>`;
        });
    }

    // Department Change event -> update doctors select
    if (deptSelect) {
        deptSelect.addEventListener("change", () => {
            const selectedDept = deptSelect.value;
            docSelect.innerHTML = `<option value="">Select Specialist</option>`;
            docSelect.disabled = true;
            slotSelect.innerHTML = `<option value="">Select Doctor to see slots</option>`;
            slotSelect.disabled = true;

            if (selectedDept !== "") {
                const filteredDoctors = allDoctorsCached.filter(d => d.department === selectedDept);
                if (filteredDoctors.length > 0) {
                    docSelect.innerHTML = `<option value="">Choose Doctor</option>`;
                    filteredDoctors.forEach(doc => {

    const doctorId = doc._id || doc.id;

    docSelect.innerHTML += `
        <option
            value="${doc.name}"
            data-id="${doctorId}">
            ${doc.name}
        </option>
    `;
});
                    docSelect.disabled = false;
                } else {
                    docSelect.innerHTML = `<option value="">No specialists in this department</option>`;
                }
            }
        });
    }

    // Doctor Change event -> update slots select
    if (docSelect) {
        docSelect.addEventListener("change", () => {
            const selectedDocName = docSelect.value;
            slotSelect.innerHTML = `<option value="">Select Available Slot</option>`;
            slotSelect.disabled = true;

            if (selectedDocName !== "") {
                const selectedOption = docSelect.options[docSelect.selectedIndex];
                const docId = selectedOption.getAttribute("data-id");
                const doctor = allDoctorsCached.find(
    d => (d._id || d.id) === docId
);

                if (doctor && doctor.availability && doctor.availability.slots) {
                    slotSelect.innerHTML = `<option value="">Choose Time Slot</option>`;
                    doctor.availability.slots.forEach(slot => {
                        slotSelect.innerHTML += `<option value="${slot}">${slot}</option>`;
                    });
                    slotSelect.disabled = false;
                }
            }
        });
    }

    // Form Submission
    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        // Get the currently logged-in user
const currentUser = JSON.parse(localStorage.getItem("currentUser"));

if (!currentUser) {
    alert("Please login before booking an appointment.");
    window.location.href = "auth.html";
    return;
}

const name = currentUser.name;
const email = currentUser.email;
const phone = currentUser.phone || document.getElementById("formPatientPhone").value.trim();
        const date = document.getElementById("formDate").value;
        const department = deptSelect.value;
        const doctorName = docSelect.value;
        const timeSlot = slotSelect.value;
        const reason = document.getElementById("formReason").value;
        const message = document.getElementById("formMessage").value.trim();

        // Phone validation (10 digits starting with 6-9)
        const phonePattern = /^[6-9]\d{9}$/;
        if (!phonePattern.test(phone)) {
            alert("Please enter a valid 10-digit Indian mobile number.");
            return;
        }

        // Email validation
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(email)) {
            alert("Please enter a valid email address.");
            return;
        }

// Fetch Doctor ID
        const selectedOption = docSelect.options[docSelect.selectedIndex];
        let doctorId = selectedOption.getAttribute("data-id");
        const docObj = allDoctorsCached.find(d => d._id === doctorId);

        // Normalize the doctor id to the stable local "doc_X" id whenever the
        // selected doctor exists in the local directory. This guarantees the
        // doctor's dashboard (which queries by the local id) sees appointments
        // booked here, regardless of whether the directory was loaded from the
        // backend (Mongo _id) or the local dataset (doc_X).
        const localDoctor = ApiService.getDoctorsLocal().find(d =>
            d.name === doctorName || d.id === doctorId
        );
        if (localDoctor) {
            doctorId = localDoctor.id;
        }

        // Submit via Mock API wrapper
         const appointmentData = {
        id: "apt_" + Date.now(),

        patientName: currentUser.name,
        patientEmail: currentUser.email,
        patientPhone: currentUser.phone || phone,

        doctorId: doctorId,
        doctorName: doctorName,
        department: department,

        date: date,
        time: timeSlot,

        reason: reason,
        message: message,

        status: "Pending",
        type: "In-Person Consultation",

        location: docObj ? docObj.location : "",

        consultationFee: docObj ? docObj.fee : 1000
    };

    console.log("BOOKING APPOINTMENT:", appointmentData);

    // Submit via API service
    const response = await ApiService.bookAppointment(appointmentData);

    if (response.success) {

        openReceiptModal(response.appointment);

        form.reset();

        deptSelect.value = "";
        deptSelect.dispatchEvent(new Event("change"));

    } else {

        alert("Booking failed. " + response.message);

    }
});
}

// =========================================================================
// MODALS LOGIC
// =========================================================================
function setupModals() {
    const profileModal = document.getElementById("doctorProfileModal");
    const receiptModal = document.getElementById("bookingReceiptModal");
    
    const closeProfileBtn = document.getElementById("closeProfileModal");
    const closeReceiptBtn = document.getElementById("closeReceiptModal");
    const receiptDoneBtn = document.getElementById("receiptDoneBtn");

    if (closeProfileBtn && profileModal) {
        closeProfileBtn.addEventListener("click", () => {
            profileModal.classList.remove("active");
        });
    }

    if (closeReceiptBtn && receiptModal) {
        closeReceiptBtn.addEventListener("click", () => {
            receiptModal.classList.remove("active");
        });
    }

if (receiptDoneBtn && receiptModal) {
        receiptDoneBtn.addEventListener("click", () => {
            receiptModal.classList.remove("active");

            // If a patient is logged in, return them to their dashboard
            // after booking (matches the "book on index, manage in dashboard" flow).
            const currentUser = ApiService.getCurrentUser();
            if (currentUser && currentUser.role === "patient") {
                window.location.href = "dashboard.html";
            }
        });
    }

    // Close when overlay is clicked
    window.addEventListener("click", (e) => {
        if (e.target === profileModal) {
            profileModal.classList.remove("active");
        }
        if (e.target === receiptModal) {
            receiptModal.classList.remove("active");
        }
    });
}

window.openProfileModal = async function(doctorId) {
    const modal = document.getElementById("doctorProfileModal");
    const body = document.getElementById("profileModalBody");
    if (!modal || !body) return;

    const doctor = await ApiService.getDoctorById(doctorId);
    if (!doctor) return;

    const reviews = await ApiService.getDoctorReviews(doctorId);
    let reviewsHTML = "";
    if (reviews.length > 0) {
        reviews.forEach(r => {
            reviewsHTML += `
                <div class="modal-review-item">
                    <div class="review-meta"><strong>${r.patientName}</strong> <span class="stars">${"★".repeat(r.rating)}</span> <span class="date">${r.date}</span></div>
                    <p>"${r.comment}"</p>
                </div>
            `;
        });
    } else {
        reviewsHTML = `<p class="no-reviews">No patient reviews submitted yet for this specialist.</p>`;
    }

    body.innerHTML = `
        <div class="modal-doctor-profile">
            <div class="profile-header-row">
                <img src="${doctor.image}" alt="${doctor.name}" class="profile-avatar">
                <div class="profile-summary">
                    <span class="badge-dept">${doctor.department}</span>
                    <h2>${doctor.name}</h2>
                    <p class="specialization">${doctor.specialty}</p>
                    <p class="qualifications"><strong>Qualifications:</strong> ${doctor.qualification}</p>
                    <p><strong>Consultation Fee:</strong> <span class="fee-text">₹${doctor.fee}</span></p>
                    <div class="rating-row">
                        <span class="stars">${"★".repeat(Math.floor(doctor.rating))}</span>
                        <span class="rating-val">${doctor.rating}</span>
                    </div>
                </div>
            </div>

            <div class="profile-details-tabs">
                <div class="detail-section">
                    <h4>About Doctor</h4>
                    <p>${doctor.bio}</p>
                </div>

                <div class="detail-section">
                    <h4>Clinical Schedule & Availability</h4>
                    <p><strong>Locations:</strong> ${doctor.location}</p>
                    <p><strong>Available Days:</strong> ${doctor.availability.days.join(", ")}</p>
                    <p><strong>Consultation Hours:</strong></p>
                    <ul class="modal-slots-list">
                        ${doctor.availability.slots.map(s => `<li><i class="fa-solid fa-clock"></i> ${s}</li>`).join("")}
                    </ul>
                </div>

                <div class="detail-section">
                    <h4>Languages Spoken</h4>
                    <p>${doctor.languages.join(", ")}</p>
                </div>

                <div class="detail-section">
                    <h4>Patient Feedback & Reviews</h4>
                    <div class="modal-reviews-container">
                        ${reviewsHTML}
                    </div>
                </div>
            </div>
            
            <div class="modal-action-row">
                <button class="btn btn-full" onclick="closeProfileAndBook('${doctor.name}', '${doctor.department}')">Schedule Consult with ${doctor.name}</button>
            </div>
        </div>
    `;

    modal.classList.add("active");
};

window.closeProfileAndBook = function(name, department) {
    const modal = document.getElementById("doctorProfileModal");
    if (modal) modal.classList.remove("active");
    triggerDirectBooking(name, department);
};

function openReceiptModal(appointment) {
    const modal = document.getElementById("bookingReceiptModal");
    const body = document.getElementById("receiptModalBody");
    if (!modal || !body) return;

    body.innerHTML = `
        <div class="receipt-details">
            <div class="receipt-row">
                <span>Reference Slip ID:</span>
                <strong>${appointment.id}</strong>
            </div>
            <div class="receipt-row">
                <span>Patient Name:</span>
                <strong>${appointment.patientName}</strong>
            </div>
            <div class="receipt-row">
                <span>Assigned Doctor:</span>
                <strong>${appointment.doctorName}</strong>
            </div>
            <div class="receipt-row">
                <span>Specialty:</span>
                <strong>${appointment.department}</strong>
            </div>
            <div class="receipt-row">
                <span>Scheduled Date:</span>
                <strong>${appointment.date}</strong>
            </div>
            <div class="receipt-row">
                <span>Scheduled Hour:</span>
                <strong>${appointment.time}</strong>
            </div>
            <div class="receipt-row">
                <span>Consultation Fee:</span>
                <strong>₹${appointment.consultationFee}</strong>
            </div>
            <div class="receipt-row">
                <span>Assigned Room:</span>
                <strong>${appointment.location}</strong>
            </div>
        </div>
    `;

    modal.classList.add("active");
}

// =========================================================================
// FAQ ACCORDION
// =========================================================================
function setupFAQ() {
    const questions = document.querySelectorAll(".faq-question");

    questions.forEach(question => {
        question.addEventListener("click", () => {
            const item = question.parentElement;
            const isActive = item.classList.contains("active");

            // Close all
            document.querySelectorAll(".faq-item").forEach(el => el.classList.remove("active"));

            // Open clicked
            if (!isActive) {
                item.classList.add("active");
            }
        });
    });
}

// =========================================================================
// MOBILE NAVBAR MENU TOGGLE
// =========================================================================
function setupMobileMenu() {
    const menuToggle = document.querySelector(".menu-toggle");
    const navLinks = document.querySelector(".nav-links");

    if (menuToggle && navLinks) {
        menuToggle.addEventListener("click", () => {
            navLinks.classList.toggle("active");
        });

        // Close menu when clicking link
        navLinks.querySelectorAll("a").forEach(link => {
            link.addEventListener("click", () => {
                navLinks.classList.remove("active");
            });
        });
    }
}

// =========================================================================
// BACK TO TOP
// =========================================================================
function setupBackToTop() {
    const topBtn = document.getElementById("topBtn");
    if (!topBtn) return;

    window.addEventListener("scroll", () => {
        if (window.scrollY > 400) {
            topBtn.classList.add("active");
        } else {
            topBtn.classList.remove("active");
        }
    });

    topBtn.addEventListener("click", () => {
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    });
}

// =========================================================================
// SCROLL REVEAL ANIMATIONS
// =========================================================================
function setupScrollReveal() {
    const reveals = document.querySelectorAll(".reveal");

    function revealSections() {
        reveals.forEach(section => {
            const top = section.getBoundingClientRect().top;
            const height = window.innerHeight;

            if (top < height - 50) {
                section.classList.add("active");
            }
        });
    }

    revealSections();
    window.addEventListener("scroll", revealSections);
}

// =========================================================================
// FLOATING AI CHATBOT WIDGET
// =========================================================================
function setupChatbot() {
    const widget = document.getElementById("chatbotWidget");
    const trigger = document.getElementById("chatbotTrigger");
    const minimizeBtn = document.getElementById("chatbotMinimizeBtn");
    const inputForm = document.getElementById("chatbotInputForm");
    const inputField = document.getElementById("chatbotInput");
    const messagesContainer = document.getElementById("chatbotMessages");

    if (!widget || !trigger) return;

    // Toggle Chatbot Window Open/Close
    trigger.addEventListener("click", () => {
        widget.classList.toggle("active");
        trigger.classList.toggle("hidden");
    });

    if (minimizeBtn) {
        minimizeBtn.addEventListener("click", () => {
            widget.classList.remove("active");
            trigger.classList.remove("hidden");
        });
    }

    // Suggested queries clicks
    messagesContainer.addEventListener("click", (e) => {
        if (e.target.classList.contains("suggested-query-btn")) {
            const queryText = e.target.textContent;
            handleUserChatSubmit(queryText);
        }
    });

    // Chat Form Submit
    if (inputForm) {
        inputForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const message = inputField.value.trim();
            if (message === "") return;
            
            handleUserChatSubmit(message);
            inputField.value = "";
        });
    }

    async function handleUserChatSubmit(msgText) {
        // Remove suggested query buttons if present
        const suggestions = messagesContainer.querySelector(".suggested-queries");
        if (suggestions) suggestions.remove();

        // Append User Message
        appendChatMessage("user", msgText);

        // Append Typing Indicator
        const typingId = appendTypingIndicator();

        // Retrieve response from simulated API service
        const response = await ApiService.getSimulatedChatResponse(msgText);
        
        // Remove typing indicator
        const typingEl = document.getElementById(typingId);
        if (typingEl) typingEl.remove();

        if (response.success) {
            appendChatMessage("ai", response.message);
        } else {
            appendChatMessage("ai", "I'm having troubles linking to Medicare servers. Please try again.");
        }
    }

    function appendChatMessage(sender, text) {
        const msgDiv = document.createElement("div");
        msgDiv.className = `chat-message ${sender === "user" ? "user-message" : "ai-message"}`;
        msgDiv.innerHTML = `<p>${text}</p>`;
        messagesContainer.appendChild(msgDiv);
        
        // Scroll to bottom
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    function appendTypingIndicator() {
        const id = "typing_" + Date.now();
        const typingDiv = document.createElement("div");
        typingDiv.id = id;
        typingDiv.className = "chat-message ai-message typing-indicator-wrapper";
        typingDiv.innerHTML = `
            <div class="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
            </div>
        `;
        messagesContainer.appendChild(typingDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
        return id;
    }
}

// =========================================================================
// CUSTOM TOAST NOTIFICATION UTILITY
// =========================================================================
function showToast(message, duration = 3000) {
    let container = document.getElementById("toastContainer");
    if (!container) {
        container = document.createElement("div");
        container.id = "toastContainer";
        container.className = "toast-container";
        document.body.appendChild(container);
    }

    const toast = document.createElement("div");
    toast.className = "toast-card";
    toast.innerHTML = `<i class="fa-solid fa-circle-check"></i> <span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add("fade-out");
        toast.addEventListener("transitionend", () => {
            toast.remove();
        });
    }, duration);
}



window.showToast = showToast;