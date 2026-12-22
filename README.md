# Expense Tracker

A personal, single-user-per-account **Expense Tracker** for **Android and iOS**, built with React Native (Expo SDK 58, TypeScript), Spring Boot 4.2, and PostgreSQL 17.

## Repository Structure
```text
expense-tracker/
  mobile/           # Expo React Native TypeScript app (Expo Router, Paper, TanStack Query, Zustand, Axios, RHF, Zod)
  backend/          # Spring Boot 4.2 modular monolith (Maven, Java 21 bytecode on JDK 25 LTS)
  infrastructure/   # Local PostgreSQL initialization scripts
  docs/             # Architecture, ER diagram, API spec, roadmap, ADRs, and project status
  docker-compose.yml
  .env.example
  AGENTS.md
```

## Prerequisites (Windows 11, PowerShell 5.1)
- **JDK 25 LTS** (installed at `C:\Program Files\Java\jdk-25`)
- **Apache Maven 3.9+**
- **Node.js 22 LTS** & npm
- **Docker Desktop** (running with WSL 2 backend)
- **Expo Go** (or an Expo development build) on your physical **iOS** device, on the same Wi-Fi network as your PC

### Recommended Environment Variables (One-Time Setup)
If `JAVA_HOME` is not yet set in Windows:
```powershell
[Environment]::SetEnvironmentVariable("JAVA_HOME", "C:\Program Files\Java\jdk-25", "User")
```
Open a new PowerShell window and verify:
```powershell
java -version
mvn -version
node -v
docker --version
docker compose version
```
*(If `java` hangs or points to Oracle's `javapath`, move `C:\Program Files\Java\jdk-25\bin` above `C:\Program Files\Common Files\Oracle\Java\javapath` in your User/System `Path`.)*

## Local Setup & Startup

### 1. Configure Environment Variables
```powershell
Copy-Item .env.example .env
Copy-Item mobile\.env.example mobile\.env
```
Edit `.env` and set a local `POSTGRES_PASSWORD`.  
Edit `mobile\.env` and set `EXPO_PUBLIC_API_URL` to your PC's Wi-Fi IPv4 address (find it with `ipconfig`):
```text
EXPO_PUBLIC_API_URL=http://<YOUR_PC_WIFI_IP>:8080/api/v1
```
*(Do not use `localhost` when testing from a physical iPhone — `localhost` refers to the phone itself.)*

### 2. Start PostgreSQL (Docker Compose)
```powershell
docker compose up -d
docker compose ps
```
Expected status: `expense-tracker-postgres` is `healthy`.

### 3. Build, Test, and Run the Spring Boot Backend
In a PowerShell window:
```powershell
cd backend
$env:JAVA_HOME = "C:\Program Files\Java\jdk-25"
$env:DB_PASSWORD = "<YOUR_LOCAL_POSTGRES_PASSWORD>"
mvn test
mvn spring-boot:run
```
Verify in another terminal or browser:
- Health API: `http://localhost:8080/api/v1/health`
- Swagger UI (dev profile): `http://localhost:8080/swagger-ui.html`

> **Physical iOS device note:** If your iPhone cannot reach port `8080`, allow inbound TCP `8080` on your **Private** Wi-Fi profile in Windows Defender Firewall (run PowerShell as Administrator):
> ```powershell
> New-NetFirewallRule -DisplayName "Expense Tracker API (Dev 8080)" -Direction Inbound -Protocol TCP -LocalPort 8080 -Action Allow -Profile Private
> ```

### 4. Install and Run the Expo Mobile App
```powershell
cd mobile
npm install
npx tsc --noEmit
npx expo start
```
Scan the QR code in Expo Go (or your dev client) on your physical iPhone. The landing screen will query `GET <EXPO_PUBLIC_API_URL>/health` and show the live API & PostgreSQL status.

## Documentation
- [Project Overview](docs/PROJECT_OVERVIEW.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Database Design](docs/DATABASE_DESIGN.md)
- [API Specification](docs/API_SPECIFICATION.md)
- [Development Roadmap](docs/DEVELOPMENT_ROADMAP.md)
- [Project Status](docs/PROJECT_STATUS.md)
- [Decisions (ADRs)](docs/DECISIONS.md)
