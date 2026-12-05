# DriveEA – Full-Stack Cloud Storage Platform

DriveEA is a modern, full-stack cloud storage platform inspired by Google Drive, built with the MERN stack (MongoDB, Express.js, React.js, Node.js) and equipped with automated testing suites using **Selenium WebDriver (Java + JUnit 5)**, **Cypress**, and **Apache JMeter**.

---

## 1. Features

- **User Authentication**: Secure registration, login, JWT-based session management, and password updates.
- **File Management**: Upload, download, search, share status toggle, soft delete (Trash), restore, and permanent deletion.
- **Folder Organization**: Create nested folders and navigate with breadcrumbs.
- **Storage Quota Tracking**: Real-time calculation of used and available storage.
- **Dual Storage Abstraction**: Switch seamlessly between local disk storage (development) and Cloudinary (production) via `STORAGE_PROVIDER`.
- **Automated Testing**: 5 Selenium WebDriver tests, 1 Cypress E2E search test, and 1 Apache JMeter performance test plan.

---

## 2. Technology Stack

- **Frontend**: React.js, Vite, Tailwind CSS, React Router, Axios, Lucide React
- **Backend**: Node.js, Express.js, JWT, bcryptjs, Multer, Cloudinary SDK
- **Database**: MongoDB, Mongoose
- **Testing**: Selenium WebDriver (Java 17+, Maven, JUnit 5), Cypress, Apache JMeter
- **Deployment**: Vercel (Frontend), Render (Backend), MongoDB Atlas (Database), Cloudinary (File Storage)

---

## 3. Folder Structure

```text
DriveEA/
├── frontend/               # React + Vite + Tailwind CSS
├── backend/                # Express + Mongoose + Multer + Cloudinary
├── testing/
│   ├── selenium/           # Java + Maven + JUnit 5 (TC_01 - TC_05)
│   ├── cypress/            # Cypress E2E (TC_06)
│   └── jmeter/             # DriveEA_Performance_Test.jmx
├── docs/
│   ├── TEST_CASES.md
│   └── PROJECT_ARCHITECTURE.md
└── README.md
```

---

## 4. Local Setup & Execution (macOS)

> **Note for macOS users**: macOS AirPlay Receiver uses port `5000` by default. DriveEA's backend is configured to run on port `5001` locally to avoid conflicts.

### 1. Start MongoDB
```bash
mkdir -p /tmp/driveea-mongodb
mongod --dbpath /tmp/driveea-mongodb --port 27017 --bind_ip 127.0.0.1
```

### 2. Backend Setup
```bash
cd backend
cp .env.example .env   # Already configured for local development
npm install
npm run seed           # Creates testuser@driveea.com / Password123! and sample files
npm run dev            # Starts backend on http://localhost:5001
```

### 3. Frontend Setup
```bash
cd frontend
cp .env.example .env   # VITE_API_URL=http://localhost:5001/api
npm install
npm run dev            # Starts frontend on http://localhost:5173
```

---

## 5. API Documentation

| Method | Endpoint | Description | Auth |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Health check | Public |
| `POST` | `/api/auth/register` | Register new user | Public |
| `POST` | `/api/auth/login` | Login & receive JWT | Public |
| `GET` | `/api/auth/me` | Get current user | Bearer |
| `PUT` | `/api/auth/change-password` | Change password | Bearer |
| `POST` | `/api/files/upload` | Upload a file | Bearer |
| `GET` | `/api/files` | List files (`?folderId=`, `?recent=true`) | Bearer |
| `GET` | `/api/files/search?q=` | Search files by filename | Bearer |
| `GET` | `/api/files/:id/download` | Download owned file | Bearer |
| `DELETE` | `/api/files/:id` | Move file to Trash | Bearer |
| `POST` | `/api/folders` | Create folder | Bearer |
| `GET` | `/api/folders` | List folders | Bearer |
| `GET` | `/api/storage/usage` | Get storage usage | Bearer |
| `GET` | `/api/trash` | List trashed files | Bearer |
| `POST` | `/api/trash/:id/restore` | Restore trashed file | Bearer |
| `DELETE` | `/api/trash/:id` | Permanently delete file | Bearer |

---

## 6. Automated Testing Execution

### Selenium WebDriver (TC_01 – TC_05)
```bash
cd testing/selenium
mvn test
```

### Cypress (TC_06)
```bash
cd testing/cypress
npm install
npm test
```

### Apache JMeter
1. Install JMeter (`brew install jmeter`) if not already installed.
2. Open `testing/jmeter/DriveEA_Performance_Test.jmx` in JMeter GUI or run in CLI:
   ```bash
   jmeter -n -t testing/jmeter/DriveEA_Performance_Test.jmx -l testing/jmeter/results.jtl
   ```
3. Record Average, Min, Max response times, Throughput, and Error % from the Summary/Aggregate Report.

---

## 7. Free-Tier Deployment Guide

- **MongoDB Atlas (Free M0)**: Create a cluster, whitelist `0.0.0.0/0`, and copy the connection string to `MONGODB_URI`.
- **Cloudinary (Free Tier)**: Create an account and set `STORAGE_PROVIDER=cloudinary`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`.
- **Render (Backend Web Service)**: Root directory `backend`, build command `npm install`, start command `npm start`. Set `CLIENT_URL` to your Vercel URL.
- **Vercel (Frontend)**: Root directory `frontend`, framework `Vite`, set `VITE_API_URL` to your Render backend URL + `/api`.

### Free-Tier Limitations
- **Render**: Free web services spin down after 15 minutes of inactivity (cold start ~30–50s on first request).
- **MongoDB Atlas M0**: 512 MB storage limit.
- **Cloudinary Free**: 25 credits/month (storage + bandwidth combined).

---

## 8. Screenshots Checklist for Practical Submission

1. Landing Page (`http://localhost:5173`)
2. Login & Registration Pages
3. Main Dashboard with Storage Usage Indicator
4. My Drive (Grid View & List View)
5. Trash Page (Restore & Permanent Delete)
6. Selenium `mvn test` Terminal Output (5/5 Passed)
7. Cypress `npm test` Terminal Output (TC_06 Passed)
8. JMeter Summary Report & Aggregate Report
