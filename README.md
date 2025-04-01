# DhyaFarmsAPI

A robust, containerized backend API for Dhya Farms – enabling smart aquaculture through secure onboarding, device registration, real-time sensor data management, and support ticketing.

🔗 Live API & Docs
 • ✅ API Base: <https://dhya-farms-api-latest.onrender.com>
 • 📚 Swagger Docs: /docs

⸻

📁 Folder Structure

dhya-farms-api/
├── prisma/                 # Prisma ORM schema & seed
│   └── schema.prisma
├── routes/                # REST API route modules
│   ├── auth.js
│   ├── device.js
│   ├── farm.js
│   ├── pond.js
│   ├── sensor.js
│   ├── support.js
│   └── user.js
├── plugins/               # Fastify plugins
│   ├── jwt.js
│   └── swagger.js
├── services/              # Business logic (optional utils/helpers)
├── .env                   # Environment variables
├── Dockerfile             # Docker container build
├── docker-compose.yml     # Local dev docker orchestration
├── prisma.js              # Prisma DB connector
├── server.js              # Main entrypoint
├── package.json
└── README.md

⸻

🚀 Tech Stack

Layer Technology
Server Fastify (with Plugins)
Auth JWT via @fastify/jwt
ORM Prisma
DB PostgreSQL (Render Hosted)
API Docs Swagger (@fastify/swagger + UI)
Deployment Docker + Render
Logging Fastify built-in logger

⸻

🧪 Features
 • ✅ Farmer Onboarding: /auth/register
 • ✅ JWT Login: /auth/login
 • ✅ Farm/Pond/Device CRUD
 • ✅ Device Availability & Mapping
 • ✅ Sensor Data Uploading & Retrieval
 • ✅ Support Ticket System
 • ✅ Swagger Documentation: /docs

⸻

⚙️ Environment Setup

1. Install Dependencies

npm install

2. .env Template

Create a .env file with:

DATABASE_URL=postgresql://postgres:<password>@localhost:5432/dhya_clean
JWT_SECRET=supersecret
PORT=3000

For Render deployment, use the Render-provided DATABASE_URL:

postgresql://postgres:<render-password>@<render-host>:5432/dhya_farms_db

⸻

🧪 Local Development

Using Docker Compose

docker-compose up --build

This spins up:
 • Fastify API (on <http://localhost:3000>)
 • PostgreSQL DB (localhost:5432)

Initialize DB (Local Only)

npx prisma db push

⸻

🐳 Dockerized Build (For Render)

docker buildx build \
  --platform linux/amd64 \
  -t dharsan99/dhya-farms-api:latest \
  --push .

Make sure your Dockerfile includes:

# Dockerfile

FROM node:18
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npx prisma generate
EXPOSE 3000
CMD ["node", "server.js"]

⸻

🌐 Deployment on Render

 1. Render Web Service → use image: docker.io/dharsan99/dhya-farms-api:latest
 2. Environment Variables:
 • DATABASE_URL: Render Postgres URI
 • JWT_SECRET: Any secure string
 3. Port: Ensure the Fastify app listens on 0.0.0.0

await fastify.listen({ port: process.env.PORT || 3000, host: '0.0.0.0' })

⸻

🔒 Auth & Usage

🔐 Register

POST /auth/register
{
  "email": "<admin@dhya.in>",
  "password": "admin@123",
  "name": "Dharsan",
  "farmName": "DhyaFarm"
}

🔐 Login

POST /auth/login
{
  "email": "<admin@dhya.in>",
  "password": "admin@123"
}

Use the returned token as Bearer Auth for all protected routes.

⸻

🧪 Swagger
 • Access at /docs
 • Uses bearerAuth globally

⸻

📦 API Modules

Module File Endpoints
Auth routes/auth.js /auth/register, /auth/login
Users routes/user.js /users (admin-only)
Farm routes/farm.js /farms
Pond routes/pond.js /ponds
Device routes/device.js /devices, /devices/available
Sensor routes/sensor.js /sensor-data/latest
Support routes/support.js /support-tickets
⸻

✅ Contribution

Dev Commands

# Start server

node server.js

# Generate Prisma Client

npx prisma generate

# Push schema to DB

npx prisma db push

⸻

📄 License

This project is licensed under the MIT License.

⸻

Let me know if you want a seed.ts doc, DB schema breakdown, or frontend integration flow next!
