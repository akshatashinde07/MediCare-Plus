// ==========================================
// MEDICARE+ DEMO DATASET SEED
// ==========================================

const DEPARTMENTS = [
    {
        id: "dept_1",
        name: "Cardiology",
        icon: "fa-solid fa-heart-pulse",
        description: "Advanced heart care, diagnostics, and prevention with experienced cardiologists."
    },
    {
        id: "dept_2",
        name: "Neurology",
        icon: "fa-solid fa-brain",
        description: "Expert diagnosis and treatments for brain, spinal cord, and nerve disorders."
    },
    {
        id: "dept_3",
        name: "Orthopedics",
        icon: "fa-solid fa-bone",
        description: "Bone, muscle, joint care, and corrective surgeries for better mobility."
    },
    {
        id: "dept_4",
        name: "Pediatrics",
        icon: "fa-solid fa-child",
        description: "Comprehensive healthcare and developmental support for infants and children."
    },
    {
        id: "dept_5",
        name: "Dermatology",
        icon: "fa-solid fa-hand-holding-hand",
        description: "Advanced skincare, skin allergy diagnostics, and hair treatments."
    },
    {
        id: "dept_6",
        name: "Dentistry",
        icon: "fa-solid fa-tooth",
        description: "Modern orthodontics, cleanings, cosmetic dentistry, and dental surgery."
    },
    {
        id: "dept_7",
        name: "Gynecology",
        icon: "fa-solid fa-venus",
        description: "Women's health, maternity care, prenatal consulting, and reproductive wellness."
    },
    {
        id: "dept_8",
        name: "Ophthalmology",
        icon: "fa-solid fa-eye",
        description: "Eye care, refractive surgeries, vision tests, and treatment of eye disorders."
    },
    {
        id: "dept_9",
        name: "ENT",
        icon: "fa-solid fa-ear-deaf",
        description: "Ear, nose, throat diagnostics, audiology support, and sinus therapies."
    },
    {
        id: "dept_10",
        name: "Psychiatry",
        icon: "fa-solid fa-head-side-virus",
        description: "Mental health guidance, clinical counseling, therapy, and psychiatric care."
    },
    {
        id: "dept_11",
        name: "Gastroenterology",
        icon: "fa-solid fa-stomach",
        description: "Diagnosis of digestive tract disorders, stomach, and liver disease care."
    },
    {
        id: "dept_12",
        name: "Pulmonology",
        icon: "fa-solid fa-lungs",
        description: "Treatment for asthma, COPD, pneumonia, and respiratory illnesses."
    },
    {
        id: "dept_13",
        name: "Urology",
        icon: "fa-solid fa-person-half-dress",
        description: "Urinary tract diagnostics and kidney/bladder medical treatments."
    },
    {
        id: "dept_14",
        name: "Oncology",
        icon: "fa-solid fa-ribbon",
        description: "Comprehensive cancer screenings, chemotherapy, and tumor management."
    },
    {
        id: "dept_15",
        name: "General Medicine",
        icon: "fa-solid fa-stethoscope",
        description: "Primary care, standard checks, lifestyle guidance, and viral treatments."
    },
    {
        id: "dept_16",
        name: "Endocrinology",
        icon: "fa-solid fa-dna",
        description: "Management of hormone imbalances, thyroid disorders, and diabetes."
    },
    {
        id: "dept_17",
        name: "Nephrology",
        icon: "fa-solid fa-kidney",
        description: "Kidney health management, dialysis support, and chronic disease care."
    },
    {
        id: "dept_18",
        name: "Emergency Medicine",
        icon: "fa-solid fa-truck-medical",
        description: "24/7 rapid response, critical life-support, and trauma care teams."
    }
];


// ==========================================
// DOCTORS
// ==========================================

const DOCTORS = [
    {
        id: "doc_1",
        name: "Dr. Rahul Mehta",
        department: "Cardiology",
        specialty: "Interventional Cardiologist",
        qualification: "MD, DM (Cardiology), FACC",
        experience: 15,
        location: "MediCare+ Main Branch, Mumbai",
        rating: 4.9,
        fee: 1500,
        languages: ["English", "Hindi", "Marathi"],
        image: "images/doctor1.jpg",
        bio: "Dr. Rahul Mehta is a leading cardiologist specializing in angiographies, angioplasties, and critical cardiac care. He has successfully performed over 3,000 procedures.",
        availability: {
            days: ["Monday", "Wednesday", "Friday"],
            slots: [
                "09:00 AM - 10:00 AM",
                "10:30 AM - 11:30 AM",
                "02:00 PM - 03:00 PM",
                "03:30 PM - 04:30 PM"
            ]
        }
    },

    {
        id: "doc_2",
        name: "Dr. James Wilson",
        department: "Neurology",
        specialty: "Clinical Neurologist",
        qualification: "MD, Ph.D. (Neurology)",
        experience: 18,
        location: "MediCare+ Annex, Mumbai",
        rating: 4.8,
        fee: 1800,
        languages: ["English", "Spanish"],
        image: "images/doctor2.jpg",
        bio: "Dr. James Wilson has academic and clinical excellence in managing epilepsy, strokes, and neuromuscular conditions. He participates extensively in brain health research.",
        availability: {
            days: ["Tuesday", "Thursday", "Saturday"],
            slots: [
                "10:00 AM - 11:00 AM",
                "11:30 AM - 12:30 PM",
                "04:00 PM - 05:00 PM"
            ]
        }
    },

    {
        id: "doc_3",
        name: "Dr. Ananya Kulkarni",
        department: "Pediatrics",
        specialty: "Neonatologist & Pediatrician",
        qualification: "MBBS, DCH, DNB (Pediatrics)",
        experience: 10,
        location: "MediCare+ Main Branch, Mumbai",
        rating: 4.7,
        fee: 1000,
        languages: ["English", "Marathi", "Hindi"],
        image: "images/doctor3.jpg",
        bio: "Dr. Ananya Kulkarni is known for her compassionate care towards newborns and young children. She is an expert in childhood nutrition and developmental tracking.",
        availability: {
            days: ["Monday", "Tuesday", "Thursday", "Friday"],
            slots: [
                "09:30 AM - 10:30 AM",
                "11:00 AM - 12:00 PM",
                "03:00 PM - 04:00 PM"
            ]
        }
    },

    {
        id: "doc_4",
        name: "Dr. Arjun Deshmukh",
        department: "Orthopedics",
        specialty: "Joint Replacement Surgeon",
        qualification: "MS (Orthopedics), M.Ch (Orthopedics)",
        experience: 12,
        location: "MediCare+ Clinic, Mumbai",
        rating: 4.8,
        fee: 1300,
        languages: ["English", "Hindi", "Marathi", "Gujarati"],
        image: "images/doctor4.jpg",
        bio: "Dr. Arjun Deshmukh is a renowned orthopedic surgeon with expertise in complex knee & hip replacements, arthroscopy, and sports trauma management.",
        availability: {
            days: ["Wednesday", "Thursday", "Saturday"],
            slots: [
                "11:00 AM - 12:00 PM",
                "01:00 PM - 02:00 PM",
                "05:00 PM - 06:00 PM"
            ]
        }
    },

    {
        id: "doc_5",
        name: "Dr. Sarah D'souza",
        department: "Dermatology",
        specialty: "Cosmetic Dermatologist",
        qualification: "MD (Dermatology, Venereology & Leprosy)",
        experience: 9,
        location: "MediCare+ Main Branch, Mumbai",
        rating: 4.6,
        fee: 1200,
        languages: ["English", "Konkani", "Hindi"],
        image: "images/doctor3.jpg",
        bio: "Dr. Sarah specializes in skin rejuvenation, allergy treatments, clinical acne therapies, and laser surgery procedures.",
        availability: {
            days: ["Monday", "Wednesday", "Friday"],
            slots: [
                "02:00 PM - 03:00 PM",
                "03:00 PM - 04:00 PM",
                "04:00 PM - 05:00 PM"
            ]
        }
    },

    {
        id: "doc_6",
        name: "Dr. Vivek Saxena",
        department: "Dentistry",
        specialty: "Orthodontist & Implantologist",
        qualification: "BDS, MDS (Orthodontics)",
        experience: 11,
        location: "MediCare+ Dental Wing, Mumbai",
        rating: 4.9,
        fee: 800,
        languages: ["English", "Hindi"],
        image: "images/doctor1.jpg",
        bio: "Dr. Vivek Saxena provides state-of-the-art dental care including clear aligners, root canals, and titanium dental implants.",
        availability: {
            days: ["Tuesday", "Wednesday", "Friday", "Saturday"],
            slots: [
                "09:00 AM - 10:00 AM",
                "12:00 PM - 01:00 PM",
                "03:00 PM - 04:00 PM"
            ]
        }
    },

    {
        id: "doc_7",
        name: "Dr. Meera Nair",
        department: "Gynecology",
        specialty: "Obstetrician & Gynecologist",
        qualification: "MS (OBG), Fellowship in Reproductive Medicine",
        experience: 14,
        location: "MediCare+ Women's Health, Mumbai",
        rating: 4.9,
        fee: 1400,
        languages: ["English", "Malayalam", "Hindi", "Tamil"],
        image: "images/doctor3.jpg",
        bio: "Dr. Meera Nair has supported thousands of safe deliveries and offers clinical expertise in high-risk pregnancies and IVF treatments.",
        availability: {
            days: ["Monday", "Tuesday", "Thursday"],
            slots: [
                "10:30 AM - 11:30 AM",
                "01:30 PM - 02:30 PM",
                "03:30 PM - 04:30 PM"
            ]
        }
    },

    {
        id: "doc_8",
        name: "Dr. Rajesh Gupta",
        department: "Ophthalmology",
        specialty: "Cataract & LASIK Surgeon",
        qualification: "MS (Ophthalmology), FICO",
        experience: 16,
        location: "MediCare+ Eye Care Center, Mumbai",
        rating: 4.8,
        fee: 1100,
        languages: ["English", "Hindi", "Punjabi"],
        image: "images/doctor2.jpg",
        bio: "Dr. Rajesh Gupta specializes in sutureless cataract surgery, blade-free LASIK, and medical management of glaucoma and diabetic retinopathy.",
        availability: {
            days: ["Wednesday", "Friday"],
            slots: [
                "10:00 AM - 11:00 AM",
                "12:00 PM - 01:00 PM",
                "04:00 PM - 05:00 PM"
            ]
        }
    },

    {
        id: "doc_9",
        name: "Dr. Preeti Sharma",
        department: "Psychiatry",
        specialty: "Neuropsychiatrist",
        qualification: "MD (Psychiatry), DPM",
        experience: 8,
        location: "MediCare+ Annex, Mumbai",
        rating: 4.7,
        fee: 1600,
        languages: ["English", "Hindi", "Urdu"],
        image: "images/doctor3.jpg",
        bio: "Dr. Preeti Sharma offers expert guidance in depression, anxiety disorders, child psychiatry, behavioral therapy, and addiction counseling.",
        availability: {
            days: ["Tuesday", "Thursday"],
            slots: [
                "02:00 PM - 03:00 PM",
                "03:30 PM - 04:30 PM",
                "05:00 PM - 06:00 PM"
            ]
        }
    },

    {
        id: "doc_10",
        name: "Dr. Amit Verma",
        department: "General Medicine",
        specialty: "General Physician",
        qualification: "MD (Internal Medicine)",
        experience: 20,
        location: "MediCare+ Main Branch, Mumbai",
        rating: 4.9,
        fee: 900,
        languages: ["English", "Hindi", "Marathi", "Bhojpuri"],
        image: "images/doctor4.jpg",
        bio: "Dr. Amit Verma has over two decades of experience treating infectious diseases, hypertension, asthma, and conducting health checks.",
        availability: {
            days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
            slots: [
                "08:00 AM - 09:00 AM",
                "09:00 AM - 10:00 AM",
                "04:00 PM - 05:00 PM",
                "05:00 PM - 06:00 PM"
            ]
        }
    },

    {
        id: "doc_11",
        name: "Dr. Sanjay Dutt",
        department: "Oncology",
        specialty: "Surgical Oncologist",
        qualification: "MS, M.Ch (Surgical Oncology)",
        experience: 17,
        location: "MediCare+ Cancer Wing, Mumbai",
        rating: 4.9,
        fee: 2000,
        languages: ["English", "Hindi", "Marathi"],
        image: "images/doctor1.jpg",
        bio: "Dr. Sanjay Dutt is a prominent oncology surgeon performing minimally invasive cancer excisions, breast conserving surgeries, and gastrointestinal tumor removals.",
        availability: {
            days: ["Monday", "Thursday"],
            slots: [
                "11:00 AM - 12:00 PM",
                "02:00 PM - 03:00 PM"
            ]
        }
    },

    {
        id: "doc_12",
        name: "Dr. Shalini Rai",
        department: "Endocrinology",
        specialty: "Diabetologist & Endocrinologist",
        qualification: "MD, DM (Endocrinology)",
        experience: 11,
        location: "MediCare+ Main Branch, Mumbai",
        rating: 4.8,
        fee: 1500,
        languages: ["English", "Hindi", "Marathi"],
        image: "images/doctor3.jpg",
        bio: "Dr. Shalini Rai provides expert consultations for hormonal disorders, gestational diabetes, thyroid nodules, obesity management, and osteoporosis.",
        availability: {
            days: ["Wednesday", "Friday", "Saturday"],
            slots: [
                "10:30 AM - 11:30 AM",
                "01:00 PM - 02:00 PM",
                "03:00 PM - 04:00 PM"
            ]
        }
    }
];


// ==========================================
// HEALTH PACKAGES
// ==========================================

const HEALTH_PACKAGES = [
    {
        id: "pkg_1",
        name: "Basic Health Checkup",
        price: 1999,
        tests: [
            "General Physician Consultation",
            "Blood Sugar Test (Fasting & PP)",
            "Blood Pressure Check",
            "Complete Blood Count (CBC)",
            "Basic Health Report & BMI Assessment"
        ],
        benefits: "Perfect for routine yearly checkups to track overall wellness and detect early health signs."
    },

    {
        id: "pkg_2",
        name: "Cardiac Care Package",
        price: 3999,
        tests: [
            "Cardiologist Consultation",
            "Electrocardiogram (ECG)",
            "Lipid Profile (Cholesterol Panel)",
            "Blood Pressure Analysis",
            "Heart Health Report & Fitness Counselling"
        ],
        benefits: "Highly recommended for individuals over 35, those with high stress, or a family history of heart disease."
    },

    {
        id: "pkg_3",
        name: "Comprehensive Checkup",
        price: 4999,
        featured: true,
        tests: [
            "Full Body Health Screening",
            "ECG & Chest X-Ray",
            "Liver Function (LFT) & Kidney Function (KFT) Profiles",
            "Thyroid Profile (T3, T4, TSH)",
            "Diabetes Screening & HBA1c Test",
            "Priority Doctor Consultation & Diet Plan"
        ],
        benefits: "Our most popular full-body checkup offering an extensive laboratory screening of all major organ systems."
    },

    {
        id: "pkg_4",
        name: "Family Health Package",
        price: 8999,
        tests: [
            "Comprehensive Checkups for 4 Family Members",
            "Specialist consultations for elders/kids",
            "Nutrition, Lifestyle & Diet Guidance",
            "Annual Health report storage on dashboard",
            "2 Free Follow-up Consultations within 30 days"
        ],
        benefits: "A complete protective cover for your family including general physician and child specialist support."
    }
];


// ==========================================
// INITIAL APPOINTMENTS
// ==========================================
// IMPORTANT:
// These are DEMO records only.
// Real new appointments should be created by
// the appointment-booking code using the
// currently logged-in user.
//
// This demo appointment belongs to Heena so
// you can test the patient dashboard.
//
// Change the email if you want to use another account.

const INITIAL_APPOINTMENTS = [
    {
        id: "apt_1",

        patientName: "heena",
        patientEmail: "heena@gmail.com",
        patientPhone: "",

        doctorId: "doc_1",
        doctorName: "Dr. Rahul Mehta",
        department: "Cardiology",

        date: "2026-08-10",
        time: "10:30 AM - 11:30 AM",

        reason: "Regular cardiac review and minor breathlessness",
        message: "No history of chest pains. Checked blood pressure, it was 135/85.",

        status: "Confirmed",
        type: "In-Person Consultation",
        location: "Room 102, Main Wing"
    }
];


// ==========================================
// INITIAL MEDICAL RECORDS
// ==========================================

const INITIAL_RECORDS = {
    bloodGroup: "O+ Pos",
    allergies: "Penicillin, Peanuts",
    conditions: "Mild Hypertension",
    history: "Appendectomy (2022), Sprained ankle (2024)",

    medications: [
        {
            name: "Amlodipine 5mg",
            dosage: "1 tablet daily",
            instructions: "Take in morning after food",
            active: true
        },
        {
            name: "Multivitamin",
            dosage: "1 capsule daily",
            instructions: "Take after dinner",
            active: true
        }
    ],

    vaccinations: [
        {
            name: "Hepatitis B",
            date: "2018-05-12",
            status: "Completed"
        },
        {
            name: "Influenza (Flu Shot)",
            date: "2025-10-15",
            status: "Completed"
        },
        {
            name: "Tetanus Booster",
            date: "2024-03-20",
            status: "Completed"
        }
    ],

    sharedWith: ["doc_1", "doc_3"]
};


// ==========================================
// INITIAL REPORTS
// ==========================================

const INITIAL_REPORTS = [
    {
        id: "rep_1",
        name: "Blood_Test_Report_May_2026.pdf",
        type: "Complete Blood Count",
        uploadDate: "2026-05-24",
        status: "Verified",
        size: "1.2 MB",
        contentSummary: "Complete blood count and basic biochemistry panels. Hemoglobin: 14.2 g/dL (Normal), WBC: 6,800/mcL (Normal), Fasting Blood Glucose: 98 mg/dL (Normal). Kidney functions normal (Serum Creatinine 0.9 mg/dL). Mild lipid elevations noted."
    },

    {
        id: "rep_2",
        name: "ECG_Scan_July_2026.jpg",
        type: "Cardiovascular Scan",
        uploadDate: "2026-07-15",
        status: "Reviewed",
        size: "3.4 MB",
        contentSummary: "12-lead ECG reading showing normal sinus rhythm with a heart rate of 72 bpm. PR interval, QRS duration, and QTc interval all lie within standard physiological limits. No ST-segment elevations or T-wave inversions observed."
    }
];


// ==========================================
// INITIAL PRESCRIPTIONS
// ==========================================

const INITIAL_PRESCRIPTIONS = [
    {
        id: "pr_1",
        doctor: "Dr. Rahul Mehta",
        department: "Cardiology",
        date: "2026-07-20",
        diagnoses: "Primary Hypertension management",

        medicines: [
            {
                name: "Amlodipine 5mg",
                dosage: "5mg",
                frequency: "Once Daily (Morning)",
                duration: "3 Months",
                instructions: "Take after breakfast. Avoid grapefruit juice."
            }
        ]
    }
];


// ==========================================
// INITIAL LAB REPORTS
// ==========================================

const INITIAL_LAB_REPORTS = [
    {
        id: "lab_1",
        testName: "Lipid Profile Panel",
        date: "2026-05-24",
        status: "Completed",

        results: [
            {
                name: "Total Cholesterol",
                result: "210 mg/dL",
                referenceRange: "< 200 mg/dL",
                status: "High"
            },
            {
                name: "Triglycerides",
                result: "145 mg/dL",
                referenceRange: "< 150 mg/dL",
                status: "Normal"
            },
            {
                name: "HDL (Good) Cholesterol",
                result: "48 mg/dL",
                referenceRange: "> 40 mg/dL",
                status: "Normal"
            },
            {
                name: "LDL (Bad) Cholesterol",
                result: "133 mg/dL",
                referenceRange: "< 100 mg/dL",
                status: "Borderline"
            }
        ]
    },

    {
        id: "lab_2",
        testName: "Fasting Blood Sugar (FBS)",
        date: "2026-05-24",
        status: "Completed",

        results: [
            {
                name: "Fasting Glucose",
                result: "98 mg/dL",
                referenceRange: "70 - 100 mg/dL",
                status: "Normal"
            }
        ]
    }
];


// ==========================================
// INITIAL NOTIFICATIONS
// ==========================================

const INITIAL_NOTIFICATIONS = [
    {
        id: "not_1",
        message: "Your appointment with Dr. Rahul Mehta is confirmed for 2026-08-10.",
        date: "2026-08-05",
        read: false
    },

    {
        id: "not_2",
        message: "Your recent consultation has been completed.",
        date: "2026-07-28",
        read: true
    },

    {
        id: "not_3",
        message: "New Lab Report available: Lipid Profile Panel.",
        date: "2026-05-25",
        read: true
    }
];


// ==========================================
// INITIAL REVIEWS
// ==========================================

const INITIAL_REVIEWS = [
    {
        id: "rev_1",
        doctorId: "doc_1",
        patientName: "Priya M.",
        rating: 5,
        comment: "Dr. Mehta is exceptional. He answered all my questions patiently and revised my medications properly.",
        date: "2026-07-22"
    },

    {
        id: "rev_2",
        doctorId: "doc_3",
        patientName: "Aarav S.",
        rating: 4,
        comment: "Very good pediatric expert. Highly recommended for infants.",
        date: "2026-07-29"
    }
];


// ==========================================
// EXPORT TO GLOBAL SCOPE
// ==========================================

window.DEPARTMENTS = DEPARTMENTS;
window.DOCTORS = DOCTORS;
window.HEALTH_PACKAGES = HEALTH_PACKAGES;

window.INITIAL_APPOINTMENTS = INITIAL_APPOINTMENTS;
window.INITIAL_RECORDS = INITIAL_RECORDS;
window.INITIAL_REPORTS = INITIAL_REPORTS;
window.INITIAL_PRESCRIPTIONS = INITIAL_PRESCRIPTIONS;
window.INITIAL_LAB_REPORTS = INITIAL_LAB_REPORTS;
window.INITIAL_NOTIFICATIONS = INITIAL_NOTIFICATIONS;
window.INITIAL_REVIEWS = INITIAL_REVIEWS;