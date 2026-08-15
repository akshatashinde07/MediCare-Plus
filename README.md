MediCare Plus is a web-based Electronic Health Record (EHR) system designed to provide secure and organized management of patient medical information.

The system provides separate interfaces for patients and doctors, allowing patients to manage their medical records and appointments while registered doctors can access authorized patient information.

Features

Patient Module

Patient registration and login
Secure JWT-based authentication
Patient dashboard
Upload medical records and documents
View uploaded medical records
Book appointments with registered doctors
View appointment details
Grant or revoke doctor access to medical records
AI Assistant for patient assistance
Organized patient medical information

Doctor Module

Doctor registration
Doctor login
Secure JWT-based authentication
Separate doctor dashboard
View patient appointments
View authorized patient medical records
Access patient information according to granted permissions
Manage doctor profile

Technology Stack

Frontend

HTML5
CSS3
JavaScript

Backend

Node.js
Express.js

Database

MongoDB
MongoDB Atlas
Authentication & Security
JSON Web Tokens (JWT)
bcrypt password hashing
Environment variables
Role-based access control

Other Technologies

REST APIs
AI Assistant
Git
GitHub

Patient–Doctor Access

MediVault allows patients to control access to their medical records.

A patient can grant access to a registered doctor. The doctor can then view the patient's permitted records.

Patient
   ↓
Grant Doctor Access
   ↓
Access Permission Stored
   ↓
Doctor Dashboard
   ↓
View Authorized Patient Records

If the patient revokes access, the doctor should no longer be able to access the protected records.

Appointment System

Patients can book appointments with registered doctors available in the system.

Appointments are stored in the database and are associated with both the patient and doctor.

Patient
   ↓
Select Registered Doctor
   ↓
Book Appointment
   ↓
Appointment Saved in MongoDB
   ↓
Doctor Dashboard
   ↓
Doctor Views Appointment
Medical Records

Patients can upload their medical records through the patient dashboard.

The records are associated with the respective patient and can be accessed by an authorized doctor according to the access permissions.

AI Assistant

MediVault includes an AI Assistant designed to provide basic assistance related to the application and patient information.

The AI Assistant is intended as a supportive feature and is not a replacement for professional medical advice.

Authentication

MediVault uses JWT-based authentication for secure user sessions.

Patient Authentication
Patient Registration
        ↓
Patient Login
        ↓
JWT Authentication
        ↓
Patient Dashboard
Doctor Authentication
Doctor Registration
        ↓
Doctor Login
        ↓
JWT Authentication
        ↓
Doctor Dashboard

Patients and doctors have separate roles and dashboards.

Database

MongoDB is used to store application data such as:

Patient information
Doctor information
Appointments
Medical records
Access permissions
Authentication-related information

Sensitive environment variables such as the MongoDB connection string and JWT secret are stored in the .env file.

The .env file is excluded from GitHub using .gitignore.

Environment Variables

Create a .env file in the project directory:

MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret

Installation

1. Clone the Repository
git clone https://github.com/akshatashinde07/MediCare-Plus
2. Navigate to the Project
cd MediVault
3. Install Dependencies
npm install
4. Configure Environment Variables

Create a .env file and add:

MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
5. Start the Application
npm run dev

Future Scope
Digital Prescription Management

A future version of MediVault will allow doctors to create digital prescriptions for individual patients.

The prescription will be linked to the specific patient and doctor and stored securely in the database.

The patient will then be able to view the prescription from their dashboard.

Doctor
   ↓
Select Patient
   ↓
Create Prescription
   ↓
Save Prescription
   ↓
Patient Dashboard
   ↓
View Prescription
Other Future Enhancements
QR-based medical record sharing
AI-based medical report summarization
Appointment notifications and reminders
Email notifications
Medication reminders
Advanced AI healthcare assistant
Admin dashboard
Advanced medical analytics
Cloud-based medical document storage
Project Objective

The objective of MediVault is to provide a secure, centralized and user-friendly platform for managing electronic health records and improving communication between patients and doctors.

The system allows patients to maintain their medical information digitally while giving authorized doctors access to relevant patient information.

Sustainable Development Goals
SDG 3 – Good Health and Well-Being

MediVault supports better management and accessibility of healthcare information through digital technology.

SDG 9 – Industry, Innovation and Infrastructure

The project uses digital technologies to improve healthcare information management and infrastructure.

SDG 10 – Reduced Inequalities

The platform aims to make organized healthcare information more accessible through a digital system.

Disclaimer

MediVault is an academic project developed for educational purposes.

It is not intended to replace professional medical diagnosis, treatment, or consultation.

Author

Akshata Shinde

B.Tech Computer Engineering
Shah & Anchor Kutchhi Engineering College
