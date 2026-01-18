# ClearWork  
### A Privacy-First Workload Self-Management Dashboard

---

## 🎯 Project Overview

**ClearWork** is a privacy-first workload self-management dashboard designed to help individuals understand and balance their work habits. It enables employees to track meeting load, after-hours activity, and daily energy levels—**without exposing any personal data to managers or external services**.

The system provides visual insights, gentle AI-driven nudges, and weekly summaries to promote healthier work-life balance while keeping full control in the hands of the user.

---

## ✨ Key Features

- **Workload Balance Score (0–100)**  
  Visual indicator derived from meeting hours and after-hours activity.

- **Meeting Management**  
  Add, track, and analyze meetings with automatic after-hours detection.

- **Daily Energy Check-Ins**  
  Log energy levels (Low / OK / High) with optional notes.

- **Smart Nudges**  
  Context-aware suggestions to encourage healthier work habits.

- **Weekly Summary & Trends**  
  13-week historical trends with actionable insights.

- **Privacy Controls**  
  Pause tracking, export your data, or permanently delete everything.

---

## 🔐 Privacy Principles

ClearWork is built with **privacy as a core design principle**:

- All data is stored **locally** on the user’s device  
- No manager visibility  
- No external data sharing  
- Full user control (pause, export, delete)  
- GDPR-aligned with full data portability  

---

## 🛠 Technology Stack

### Backend
- Java 21  
- Spring Boot 3.3.4  
- Spring Data JPA  
- PostgreSQL 15 (Production)  
- H2 Database (Development)  
- Maven (with Maven Wrapper)

### Frontend
- React 19  
- TypeScript  
- Material-UI (MUI)  
- Recharts (Data Visualization)

### Deployment
- Docker  
- Docker Compose  
- Unified containerized setup (backend + frontend)

---

## 📦 Prerequisites

### Docker Deployment (Recommended)
- Docker Desktop  
  *(or Docker Engine + Docker Compose)*

### Local Development
- Java Development Kit (JDK) 21  
- Node.js 18+ and npm  
- Maven (optional — Maven Wrapper included)

---

## 🚀 How to Run the Application

### Option 1: Docker Compose (Recommended)

Run the entire application stack with a single command:
```bash
docker-compose up -d
```

**Access the application:**
```
- Application: http://localhost:8081
- API: http://localhost:8081/api
```

**View logs:**
```bash
docker-compose logs -f
```

**Stop the application:**
```bash
docker-compose down
```

### Option 2: Local Development

#### Start Backend

1. Navigate to backend directory:
   ```bash
   cd backend
   ```

2. Run using Maven Wrapper:
   ```bash
   # Windows
   .\mvnw.cmd spring-boot:run
   
   # Linux/Mac
   ./mvnw spring-boot:run
   ```

3. Backend runs on **http://localhost:8081**

#### Start Frontend

1. Navigate to frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start development server:
   ```bash
   npm start
   ```

4. Frontend opens at **http://localhost:3000**

#### ⚡ Quick Start (Windows Helper Scripts)
For convenience, Windows batch and PowerShell scripts are provided.

**Run everything at once (Recommended)**
```bash
run-all.bat
```

**Run services individually**
```bash
run-backend.bat
run-frontend.bat
```

---

## 📁 Project Structure

```
ClearWork/
├── backend/                 # Spring Boot backend service
│   ├── src/main/java/
│   ├── src/main/resources/
│   └── pom.xml
├── frontend/                # React frontend application
│   ├── src/components/
│   ├── src/services/
│   └── package.json
├── Dockerfile               # Unified Docker build
├── docker-compose.yml       # Multi-service orchestration
├── run-all.bat              # Run backend + frontend (Windows)
├── run-all.ps1
├── run-backend.bat
├── run-backend.ps1
├── run-frontend.bat
├── run-frontend.ps1
└── README.md
```

---

## ⚙️ Configuration

### Docker Environment Variables

- `POSTGRES_DB`: Database name (default: clearwork)
- `POSTGRES_USER`: Database user (default: clearwork)
- `POSTGRES_PASSWORD`: Database password (default: clearwork123)

### Backend Configuration

**File**:
```
backend/src/main/resources/application.properties
```
- Port: `8081`
- Database: 
  - H2 (local development)
  - PostgreSQL (Docker / production)

---

## 📝 License

Copyright © 2026 **Muhammad Ali Musawir**

This project is licensed under the **MIT License**.  
See the [LICENSE](LICENSE) file for full license details.

---

## 🤝 Contribution & Feedback

This project is designed as a privacy-focused productivity tool.  
Feedback, ideas, and improvements are welcome.