const mongoose = require("mongoose");
require("dotenv").config();

const Doctor = require("./models/Doctor");

const doctors = [
    {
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
        },
        available: true
    },

    {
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
        },
        available: true
    },

    {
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
        },
        available: true
    },

    {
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
        },
        available: true
    },

    {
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
        },
        available: true
    },

    {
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
        },
        available: true
    },

    {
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
        },
        available: true
    },

    {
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
        },
        available: true
    },

    {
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
        },
        available: true
    },

    {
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
            days: [
                "Monday",
                "Tuesday",
                "Wednesday",
                "Thursday",
                "Friday",
                "Saturday"
            ],
            slots: [
                "08:00 AM - 09:00 AM",
                "09:00 AM - 10:00 AM",
                "04:00 PM - 05:00 PM",
                "05:00 PM - 06:00 PM"
            ]
        },
        available: true
    },

    {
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
        },
        available: true
    },

    {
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
        },
        available: true
    }
];

async function seedDoctors() {
    try {

        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB connected.");

        // Remove the old doctor records
        await Doctor.deleteMany({});

        // Insert the 12 doctors
        await Doctor.insertMany(doctors);

        console.log(`${doctors.length} doctors added successfully!`);

        await mongoose.connection.close();

    } catch (error) {

        console.error("Error:", error);

    }
}

seedDoctors();