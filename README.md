# MedCloud Platform: AI-Powered Medical Assistant Cloud Platform

MedCloud is a full-stack, production-ready healthcare application designed to streamline triage, primary diagnostic assistance, medical consultations, and medication tracking. The platform operates within a securely virtualized environment.

---

## 1. Project Architecture Diagram

```
                       ┌──────────────────────────────────────────────┐
                       │          Client Web Browser Interface        │
                       │   (React 19, Tailwind CSS v4, Lucide Icons)  │
                       └──────────────────────┬───────────────────────┘
                                              │
                      HTTPS POST/GET JSON     │   Web Speech Synthesis API
                      (Authentication, S3)    │   & Recognition API (Tamil/Eng)
                                              ▼
                       ┌──────────────────────────────────────────────┐
                       │         Node.js Express full-stack App       │
                       │           (Typescript Compilation Hub)       │
                       └──────┬──────────────────────┬─────────┬──────┘
                              │                      │         │
                   Local File System Storage         │         │  Google GenAI SDK
                 (Reports S3 Virtual Containers)     │         │  (gemini-2.5-flash)
                              │                      │         │
                              ▼                      ▼         ▼
                       ┌──────────────┐         ┌──────────┐ ┌──────────┐
                       │  users.json  │         │ JWT Auth │ │  Gemini  │
                       ├──────────────┤         │  Shield  │ │ Symptom  │
                       │ doctors.json │         └──────────┘ │ Triage   │
                       ├──────────────┤                      └──────────┘
                       │ reports.json │
                       └──────────────┘
```

---

## 2. Database Schema (JSON Representation & Relational Mapping SQL)

### Users Collection Map (`users.json`)
```json
{
  "id": "varchar(64) PRIMARY KEY",
  "name": "varchar(128)",
  "email": "varchar(256) UNIQUE",
  "passwordHash": "varchar(64) [SHA256]",
  "role": "varchar(10) [patient | admin]",
  "createdAt": "timestamp",
  "profile": {
    "phone": "varchar(20)",
    "dob": "date",
    "gender": "varchar(16)",
    "bloodGroup": "varchar(8)",
    "address": "text",
    "allergies": "text",
    "medicalHistory": "text"
  }
}
```

### Doctors Collection Map (`doctors.json`)
```json
{
  "id": "varchar(64) PRIMARY KEY",
  "name": "varchar(128)",
  "specialization": "varchar(128)",
  "experience": "int",
  "rating": "decimal(2,1)",
  "availableDays": "varchar(64)[]",
  "availableSlots": "varchar(64)[]",
  "consultationFee": "varchar(32)",
  "email": "varchar(256)",
  "phone": "varchar(20)"
}
```

### Appointments Collection Map (`appointments.json`)
```json
{
  "id": "varchar(64) PRIMARY KEY",
  "userId": "varchar(64) REFERENCES users(id)",
  "patientName": "varchar(128)",
  "doctorId": "varchar(64) REFERENCES doctors(id)",
  "doctorName": "varchar(128)",
  "specialization": "varchar(128)",
  "date": "date",
  "time": "varchar(32)",
  "symptoms": "text",
  "status": "varchar(16) [Scheduled | Completed | Cancelled]",
  "videoRoomId": "varchar(64)",
  "createdAt": "timestamp",
  "prescriptionNotes": "text"
}
```

### Medical Reports S3 Map (`reports.json`)
```json
{
  "id": "varchar(64) PRIMARY KEY",
  "userId": "varchar(64) REFERENCES users(id)",
  "name": "varchar(128)",
  "type": "varchar(32) [Prescription | Lab Report | Medical Record]",
  "fileName": "varchar(256)",
  "fileSize": "varchar(16)",
  "fileType": "varchar(64)",
  "fileData": "longtext [Base64 representation]",
  "uploadedAt": "timestamp"
}
```

---

## 3. Implemented API Endpoints

### 🔐 Authentication Operations
* `POST /api/auth/register` : Registrates patient or admin accounts, returning a signed stateless session token.
* `POST /api/auth/login` : Login user credentials, validating passwords with dynamic SHA256 matches.
* `GET /api/auth/me` : Profile fetching endpoint, utilizing JWT token headers.
* `POST /api/auth/profile/update` : HIPAA compliant record updater.

### 🧠 Symptoms Evaluator (Google Gemini AI)
* `POST /api/ai/analyze-symptoms` : Parses patient complaints using Gemini models. Outputs confidential confidences percentages, homecare checklists, and suggested specialities.

### 🩺 Online Doctors Consultation
* `GET /api/doctors/search` : Filters available specialists.
* `POST /api/appointments/book` : Books telehealth consultations.
* `GET /api/appointments` : Lists active consultations.
* `POST /api/appointments/cancel/:id` : Cancels virtual visits.
* `POST /api/appointments/complete/:id` : Finalizes scheduled visits with written prescriptions.

### 📂 Medical Document Repository (AWS S3 Virtual Gateway)
* `POST /api/reports/upload` : Secure file stream uploader.
* `GET /api/reports` : Summaries medical document directories.
* `GET /api/reports/:id` : Downloads base64 blobs locally.
* `DELETE /api/reports/:id` : Purges documents.

### ⚙ Administration Management
* `GET /api/admin/stats` : Compiles statistics for the management panel.
* `POST /api/admin/doctors` : Registers medical specialists.
* `DELETE /api/admin/doctors/:id` : De-registers physicians.

---

## 4. Production Cloud Deployment Guide

### Deployment Component 1: AWS EC2 Instance Execution

1.  **Launch Instance:**
    *   Initialize an AWS EC2 `t3.medium` or `t2.medium` with Ubuntu Server AMI.
    *   Expose ingress security ports: `22` (SSH), `80` (HTTP), `443` (HTTPS) and custom `3000` test.

2.  **Server System Setup:**
    ```bash
    # Update repository catalogs
    sudo apt update && sudo apt upgrade -y

    # Install environment nodes
    curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
    sudo apt-get install -y nodejs gcc g++ make git
    ```

3.  **Clone and Compile Workspace Bundles:**
    ```bash
    git clone https://github.com/your-username/medcloud-platform.git /var/www/medcloud
    cd /var/www/medcloud

    # Configure production secrets
    cp .env.example .env
    nano .env # Set GEMINI_API_KEY and other parameters

    # Install modules and run standard CJS production compile
    npm install
    npm run build
    ```

4.  **Process Daemon Monitoring (PM2):**
    ```bash
    sudo npm install -y -g pm2
    pm2 start dist/server.cjs --name "medcloud-system"
    pm2 startup
    pm2 save
    ```

### Deployment Component 2: Secure S3 Bucket Gateways

1.  **Provision S3 Bucket:**
    *   Create an S3 bucket named `medcloud-clinical-vaults` on AWS Console.
    *   Enable **Bucket Versioning** and check **Block Public Access**.

2.  **IAM Access Policies Creation:**
    Create an AWS IAM user with programmatic credentials and append this policy:
    ```json
    {
      "Version": "2012-10-17",
      "Statement": [
        {
          "Effect": "Allow",
          "Action": [
            "s3:PutObject",
            "s3:GetObject",
            "s3:DeleteObject"
          ],
          "Resource": "arn:aws:s3:::medcloud-clinical-vaults/*"
        }
      ]
    }
    ```

---

## 5. Comprehensive Testing Procedures

### Phase 1: Unit & API Endpoint Checks
Examine route handlers inside terminal nodes:
```bash
# Verify Health Authentication registration
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Tester","email":"test@test.com","password":"password123","role":"patient"}'

# Verify diagnostic fallback
curl -X POST http://localhost:3000/api/ai/analyze-symptoms \
  -H "Content-Type: application/json" \
  -d '{"symptoms":"chest pain and pressure when walking"}'
```

### Phase 2: Frontend E2E Usability Flows
1.  **Auto Quick-Logins:**
    *   Tap `Practice Patient login` button. The applet automatically populates standard Patient credentials and logs onto the dashboard.
    *   Tap profile tags, updates address detail lines, and save. Verify the state changes instantly.

2.  **AI Voice Triage:**
    *   Navigate onto `Smart Symptoms Analyzer`.
    *   Verify tamil/english toggles, tap the pulsating micro icon, and speak: "I suffer from sudden fever and high temperatures".
    *   Tap the "Listen" playback action button. Web Speech synthesis narrates the instructions in Tamil or English on demand!

3.  **Simulated Telehealth Video consults:**
    *   Navigate onto `Doctor Consultation ER`. Register dates and times, type "fever", and click booking.
    *   In the list drawer, verify the appointment displays. Tap `Join Video Consult`.
    *   Authorize webcam access in-browser. Verify both doctors' profiles and your active live webcam are displayed!
    *   Type message lines inside the chat. The doctor replies automatically with helpful details!

4.  **Admin dashboard monitoring:**
    *   Logout, click `Ops Administrator login`.
    *   Navigate onto `Admin Systems Dashboard`. Verify the statistics widgets, check the weekly consult logs line chart (custom SVG), and inspect patient directories.
    *   Onboard a mock doctor and verify their entry is listed immediately.
