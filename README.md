# FlowForge 🚀

A modern, high-performance, and feature-rich project management application built with **React/Vite** for the frontend, **Node.js/Express** for the backend, and **MySQL** for persistent database storage. The entire project is dockerized for seamless setup and local development.

---

## 🛠️ Technology Stack

- **Frontend:** React, Vite, Lucide Icons, Canvas Confetti
- **Backend:** Node.js, Express, JSON Web Tokens (JWT), `mysql2`
- **Database:** MySQL 8.0
- **Containerization:** Docker & Docker Compose

---

## ✨ Features

- **Project Management:** Create, delete, and view projects with unique keys (e.g. `SCRUM`, `JIRA`).
- **Kanban Board:** Manage tasks using a dynamic drag-and-drop Kanban board (To Do, In Progress, In Review, Done).
- **Sprint Management:** Group issues into Sprints, schedule durations, start/complete active Sprints.
- **Issue Tracking:** Detail issues with priority (Low, Medium, High, Urgent), assignees, and detailed descriptions.
- **Interactive Authentications:** Simple token-based onboarding and mock session profiles.

---

## 📂 Project Structure

```text
flowforge/
├── .github/
│   └── workflows/ci.yml # Automated CI pipeline (lint, test, build, docker)
├── backend/
│   ├── config/          # Database connection pool configuration
│   ├── controllers/     # Express HTTP controllers coordinating services & responses
│   ├── middleware/      # Auth (JWT & RBAC), request validation, and centralized error handling
│   ├── models/          # Data access layer and MySQL query repositories
│   ├── routes/          # Lean API route definitions
│   ├── services/        # Core business logic, room broadcasts, and notification dispatch
│   ├── test/            # Automated test suites (security, validation, error handling, issues, notifications)
│   ├── utils/           # Password hashing, AppError operational class, asyncHandler
│   ├── Dockerfile       # Backend container configuration
│   ├── schema.sql       # Database schema initialization script
│   └── server.js        # Server entry point, CORS & WebSocket orchestration
├── frontend/
│   ├── src/
│   │   ├── components/  # Modular reusable UI (board, dashboard, modals, layout, common)
│   │   ├── context/     # Shared React context (AuthContext, ToastContext)
│   │   ├── pages/       # Route-level pages (Auth, Dashboard, Board, Profile)
│   │   ├── services/    # Frontend API client & domain services
│   │   ├── App.jsx      # High-level orchestrator & socket manager
│   │   └── App.css      # FlowForge styles and responsive design system
│   ├── test/            # Frontend automated test suites (validation, overdue calculation)
│   ├── public/          # Static assets & brand SVG favicon
│   ├── Dockerfile       # Frontend container configuration
│   ├── index.html       # Entry HTML document
│   └── vite.config.js   # Vite configurations & API reverse-proxy setup
├── docker-compose.yml   # Multi-container orchestrator
└── README.md            # Project documentation
```

---

## 🚀 Quick Start (Using Docker Compose)

The easiest way to run the entire stack locally is by utilizing Docker Compose. 

### Prerequisites
Make sure you have **Docker** and **Docker Compose** installed on your system.

### Running the Application
1. Clone the repository and navigate to the project root:
   ```bash
   git clone https://github.com/Anusha-2005/Arbeit-Task-Manager.git
   cd Arbeit-Task-Manager
   ```
2. Spin up the containers:
   ```bash
   docker-compose up --build
   ```
3. Once running, access the services:
   - **Frontend:** `http://localhost:3000`
   - **Backend API:** `http://localhost:5000`
   - **MySQL Database:** `localhost:3306` (Root Password: `password`)

---

## 💻 Manual Setup (Local Development)

If you prefer running the application without Docker, you can set it up manually.

### 1. Database Setup
Ensure you have MySQL installed and running locally. Run the queries inside `backend/schema.sql` to initialize the database tables and insert the default user.

### 2. Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `backend/` directory:
   ```env
   PORT=5000
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=neondb
   JWT_SECRET=your_jwt_secret
   ```
4. Start the server in development mode:
   ```bash
   npm run dev
   ```

### 3. Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd ../frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open your browser and navigate to `http://localhost:3000`.

---

## 🧪 Automated Testing & CI Pipeline

FlowForge includes comprehensive automated unit test suites for both backend and frontend using Node's native test runner (`node:test`).

### Running Backend Tests
```bash
cd backend
npm test
# Or syntax validation:
npm run lint
```

### Running Frontend Tests
```bash
cd frontend
npm test
```

### GitHub Actions CI
The CI workflow defined in `.github/workflows/ci.yml` runs automatically on pushes and pull requests to `main`:
- **Backend Job:** Installs dependencies, runs `npm run lint`, and executes backend test suites.
- **Frontend Job:** Runs linting, automated frontend tests, and executes production bundle build (`npm run build`).
- **Docker Validation Job:** Validates Docker Compose file configuration and verifies image builds.

---

## 🔒 Security & Role-Based Access Control

- **Cryptographic Password Storage:** Uses a hybrid password manager supporting native cryptographic `scrypt` (OWASP memory-hard KDF, 16-byte random salt, constant-time `timingSafeEqual`) and `bcryptjs`.
- **Role-Based Access Control (RBAC):** Supports `ADMIN` and `MEMBER` roles. Sensitive destructive actions (e.g. project deletion, role promotion) require administrative authorization.
- **Token Handling:** JWT authorization tokens with configurable expiration (`JWT_EXPIRES_IN=7d`), automatic expiration detection, and secure client-side session eviction.
- **Strict CORS & Input Sanitization:** Cross-origin policies restrict access to authorized origins via `CORS_ORIGIN`. All endpoints enforce strict payload validation (types, enums, regex email checks, min/max length boundaries).

---

## ⚙️ Environment Variables Reference

| Variable | Description | Default (Docker) |
| :--- | :--- | :--- |
| `PORT` | Backend server port | `5000` |
| `DB_HOST` | MySQL hostname | `db` |
| `DB_USER` | MySQL database user | `root` |
| `DB_PASSWORD` | MySQL database password | `password` |
| `DB_NAME` | Database schema name | `neondb` |
| `JWT_SECRET` | Secret key for signing authorization tokens | `flowforge_jwt_super_secret_key_change_in_production` |
| `JWT_EXPIRES_IN` | Token expiration duration | `7d` |
| `CORS_ORIGIN` | Allowed cross-origin domains (comma-separated) | `http://localhost:3000,http://127.0.0.1:3000` |
