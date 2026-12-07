<div align="center">

<img src="assets/hero-3d.svg" alt="Document-Based Chatbot (AeroRAG) 3D UI Hero" width="100%" />

<br/><br/>

[![Frontend](https://img.shields.io/badge/Frontend-React_18_%7C_Vite-0ea5e9?style=for-the-badge&logo=react&logoColor=white)](frontend/)
[![Backend](https://img.shields.io/badge/Backend-Spring_Boot_3.2-10b981?style=for-the-badge&logo=springboot&logoColor=white)](backend/)
[![Database](https://img.shields.io/badge/Database-MySQL_8.0_%2B_ChromaDB-f97316?style=for-the-badge&logo=mysql&logoColor=white)](backend/)
[![AI Services](https://img.shields.io/badge/AI_Services-Flask_%7C_LangChain-8b5cf6?style=for-the-badge&logo=python&logoColor=white)](ai-engine/)
[![Docker](https://img.shields.io/badge/Docker-Compose_Ready-2496ED?style=for-the-badge&logo=docker&logoColor=white)](docker-compose.yml)
[![License](https://img.shields.io/badge/License-MIT-64748b?style=for-the-badge)](LICENSE)

<h3>
  Chat with your PDFs, contracts, images &amp; circuit schematics — wrapped in a 3D Celestial UI.
</h3>

[Quick Start](#-how-to-run-step-by-step) · [3D Architecture](#-3d-system-architecture) · [Docker One-Click](#-option-b-run-everything-with-docker) · [Demo Logins](#-demo-login-accounts)

</div>

---

## ✨ What This Project Does

| Feature | Description |
| :--- | :--- |
| 💬 **RAG Document Chat** | Ask questions across uploaded PDFs & docs with vector search (`ChromaDB` + `Groq Llama 3.3`) |
| 📝 **AI Summarizer** | Generate instant key takeaways and executive summaries |
| ⏰ **Contract Deadlines** | Extract expiration dates & milestones + send email alerts (`Resend`) |
| 🖼️ **Image & Circuit AI** | Analyze images (`Gemini 2.5 Flash`) and electronic schematics (`Qwen2.5-VL` / OCR fallback) |
| 🌙 **3D Celestial UI** | Interactive 3D rotating lunar sphere, starlight particles, and glassmorphism cards (`React + MUI v5`) |
| 🔐 **JWT + Google Auth** | Role-based access (`ADMIN`, `MANAGER`, `EMPLOYEE`), Google Sign-In, and audit logs |

---

## 🧊 3D System Architecture

<div align="center">
  <img src="assets/architecture-3d.svg" alt="3D Isometric Architecture" width="100%" />
</div>

---

## 📋 Prerequisites

Install these 4 tools before running locally (or skip them if using [Docker](#-option-b-run-everything-with-docker)):

| Component | Required Version | Check Command |
| :--- | :--- | :--- |
| **MySQL Server** | `8.0+` (running on port `3306`) | `mysql --version` |
| **Python** | `3.10+` | `python --version` |
| **Java JDK** | `17+` | `java -version` |
| **Node.js** | `18+` (with `npm`) | `node -v` |

---

## 🚀 How to Run (Step-by-Step)

<div align="center">
  <img src="assets/run-pipeline-3d.svg" alt="4-Step Startup Sequence 3D Cards" width="100%" />
</div>

First, clone the repository:

```bash
git clone https://github.com/ajayk-19/Document-Based-Chatbot.git
cd Document-Based-Chatbot
```

---

### 1️⃣ Database (`MySQL 8.0` + `ChromaDB`)

1. Make sure **MySQL Server** is installed and running on `localhost:3306`.
2. You do **not** need to create tables manually — the Backend automatically creates the `rag_db` database, tables, and default users on first startup.
3. **ChromaDB** (the vector database) runs embedded inside `ai-engine/vectordb/` with zero extra setup.

*(Optional)* Verify MySQL is reachable:
```bash
mysql -u root -p -e "SELECT 1;"
```

---

### 2️⃣ AI Services (`ai-engine/` · Port `5000`)

Open **Terminal 1**:

```bash
cd ai-engine
```

Create and activate a Python virtual environment, then install packages:

```powershell
# Windows PowerShell
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

```bash
# macOS / Linux
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

Create `ai-engine/.env` from the example file and add your API keys:

```bash
cp .env.example .env
```

Edit `ai-engine/.env`:
```env
GROQ_API_KEY=your_groq_api_key_here
GOOGLE_API_KEY=your_google_gemini_api_key_here
```

Start the AI Engine:

```bash
python app.py
```

✅ AI Engine is ready at **`http://localhost:5000`**

---

### 3️⃣ Backend (`backend/` · Port `8080`)

Open **Terminal 2**:

```bash
cd backend
cp .env.example .env
```

Set your MySQL password in `backend/.env` (and export `SPRING_DATASOURCE_PASSWORD` in your terminal before running):

```powershell
# Windows PowerShell
$env:SPRING_DATASOURCE_PASSWORD="your_mysql_password"
.\mvnw.cmd spring-boot:run
```

```bash
# macOS / Linux
export SPRING_DATASOURCE_PASSWORD="your_mysql_password"
./mvnw spring-boot:run
```

✅ Backend API is ready at **`http://localhost:8080`** *(automatically creates `rag_db` & seeds demo users)*.

---

### 4️⃣ Frontend (`frontend/` · Port `5173`)

Open **Terminal 3**:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

✅ Open **`http://localhost:5173`** in your browser!

---

## 🐳 Option B: Run Everything with Docker

Prefer one command? Make sure **Docker Desktop** is running, then:

```bash
git clone https://github.com/ajayk-19/Document-Based-Chatbot.git
cd Document-Based-Chatbot
cp .env.example .env
# Add your GROQ_API_KEY and GOOGLE_API_KEY inside .env
docker compose up --build
```

This starts **MySQL (`3306`)**, **AI Engine (`5000`)**, **Backend (`8080`)**, and **Frontend (`5173` / `80`)** together.

---

## 🔑 Demo Login Accounts

Seeded automatically by `backend` on first run:

| Role | Username | Password |
| :--- | :--- | :--- |
| **Admin** | `admin` | `Admin@123` |
| **Engineering Manager** | `manager_eng` | `Manager@123` |
| **Legal Manager** | `manager_legal` | `Manager@123` |
| **Employee** | `employee_eng1` | `Employee@123` |

---

## 🌐 Service Ports Summary

| Layer | Folder | URL / Port | Purpose |
| :--- | :--- | :--- | :--- |
| **Frontend** | `frontend/` | `http://localhost:5173` | React 18 + Vite 3D UI |
| **Backend** | `backend/` | `http://localhost:8080` | Spring Boot REST API + JWT |
| **AI Services** | `ai-engine/` | `http://localhost:5000` | Flask RAG, Vision & Circuit AI |
| **Database** | `MySQL` + `ChromaDB` | `localhost:3306` | Relational metadata & Vector DB |

---

<details>
<summary><b>⚙️ Environment Variables Reference (Click to expand)</b></summary>

#### `ai-engine/.env`
```env
HOST=0.0.0.0
PORT=5000
GROQ_API_KEY=your_groq_api_key_here
GOOGLE_API_KEY=your_google_gemini_api_key_here
TEXT_LLM_MODEL=llama-3.3-70b-versatile
IMAGE_LLM_MODEL=gemini-2.5-flash
CIRCUIT_LLM_MODEL=Qwen/Qwen2.5-VL-3B-Instruct
EMBEDDING_MODEL_NAME=sentence-transformers/all-MiniLM-L6-v2
```

#### `backend/.env`
```env
PORT=8080
SPRING_DATASOURCE_URL=jdbc:mysql://localhost:3306/rag_db?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
SPRING_DATASOURCE_USERNAME=root
SPRING_DATASOURCE_PASSWORD=your_mysql_password
JWT_SECRET=your_base64_encoded_jwt_secret_here
AI_ENGINE_BASE_URL=http://localhost:5000
GOOGLE_CLIENT_ID=your_google_oauth_client_id_optional
RESEND_API_KEY=your_resend_api_key_optional
```

#### `frontend/.env`
```env
VITE_API_BASE_URL=http://localhost:8080
```

</details>

---

## 📜 License

Licensed under the [MIT License](LICENSE).
