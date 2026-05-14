# Vespalogix API Backend

This is the production-ready Node.js/Express backend for the Vespalogix IoT Warehouse Robotics platform.

It handles:
- Real-time ESP32 robot data ingestion
- AWS DynamoDB storage
- Socket.IO live updates for the frontend dashboard
- MQTT integration
- REST APIs for robot control, telemetry, and analytics
- JWT authentication

## Features

- **TypeScript** codebase for enterprise reliability.
- **Winston** for daily rotating structured logs.
- **Socket.IO** for real-time frontend updates.
- **MQTT** for robot bi-directional messaging.
- **AWS DynamoDB v3 SDK** for scalable NoSQL storage.
- **Swagger / OpenAPI** for API documentation.
- **Docker & Docker Compose** for production deployment.

---

## 1. Local Development

### Prerequisites
- Node.js v20+
- AWS Account (for DynamoDB) OR DynamoDB Local
- Docker Desktop (optional)

### Setup
1. Install dependencies:
   ```bash
   npm install
   ```

2. Setup Environment Variables:
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and add your `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY`.

3. Run in Development Mode:
   ```bash
   npm run dev
   ```
   The API will be available at: `http://localhost:8080/api`
   Swagger UI will be at: `http://localhost:8080/api-docs`

4. Build for Production:
   ```bash
   npm run build
   npm run start
   ```

---

## 2. Docker Deployment

The backend is fully containerized and ready to deploy.

1. Build the image and start the container:
   ```bash
   docker-compose up --build -d
   ```
2. Check logs:
   ```bash
   docker-compose logs -f
   ```
3. Stop the container:
   ```bash
   docker-compose down
   ```

---

## 3. Postman API Testing Guide

### 1. Login (Get JWT Token)
- **Method:** POST
- **URL:** `http://localhost:8080/api/auth/login`
- **Body (JSON):**
  ```json
  {
    "email": "admin@vespalogix.com",
    "password": "Vespa@2026"
  }
  ```
*Copy the `token` from the response to use as a Bearer Token in other requests.*

### 2. ESP32 Sensor Ingestion
- **Method:** POST
- **URL:** `http://localhost:8080/api/sensors/update`
- **Headers:** 
  - `x-api-key`: `vsp-esp32-key-abc123`
- **Body (JSON):**
  ```json
  {
    "robotId": "VESPA-MAIN",
    "distance": 18,
    "rfid": "A1B2C3",
    "leftIR": 1,
    "rightIR": 0,
    "motorStatus": "MOVING",
    "forklift": "DOWN",
    "zone": "B",
    "battery": 82,
    "direction": "FORWARD",
    "speed": 15
  }
  ```

### 3. Get All Robots
- **Method:** GET
- **URL:** `http://localhost:8080/api/robots`
- **Auth:** Bearer Token (paste the JWT token here)

### 4. Stop Robot
- **Method:** POST
- **URL:** `http://localhost:8080/api/control/stop`
- **Auth:** Bearer Token
- **Body (JSON):**
  ```json
  {
    "robotId": "VESPA-MAIN"
  }
  ```

### 5. Get Battery Analytics
- **Method:** GET
- **URL:** `http://localhost:8080/api/analytics/battery`
- **Auth:** Bearer Token

---

## Project Structure

```
vespalogix-api/
├── src/
│   ├── config/        # Environment, DynamoDB, Swagger configs
│   ├── controllers/   # Route handlers
│   ├── middleware/    # Auth, Error handling, Rate limiting
│   ├── models/        # TypeScript interfaces
│   ├── mqtt/          # MQTT client setup
│   ├── routes/        # Express route definitions
│   ├── services/      # Business logic and DynamoDB operations
│   ├── sockets/       # Socket.IO configuration
│   ├── utils/         # Logger, Response formatters
│   ├── app.ts         # Express app initialization
│   └── server.ts      # HTTP server, port binding
├── Dockerfile         # Docker build file
├── docker-compose.yml # Docker compose configuration
├── package.json       # Dependencies and scripts
└── tsconfig.json      # TypeScript configuration
```
