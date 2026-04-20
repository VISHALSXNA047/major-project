# College ERP - Backend API

This is the backend server for the College ERP system, built with Node.js, Express, and MongoDB.

## 🚀 Features

- **Multi-tenant Architecture**: Support for multiple colleges/tenants.
- **Robust Authentication**: JWT-based auth with Access & Refresh tokens.
- **Role-Based Access Control (RBAC)**: Supports roles like ADMIN, HOD, FACULTY, and STUDENT.
- **Email Flows**: Integrated support for Password Reset and Email Verification.
- **Security**: Helmet, CORS, Rate limiting, and Bcrypt password hashing.
- **Documentation**: Swagger UI integrated at `/api-docs`.

## 🛠 Tech Stack

- **Node.js & Express**: Core framework.
- **MongoDB & Mongoose**: Database and ODM.
- **Redis**: Used for token blacklisting and caching.
- **Nodemailer**: For sending automated emails.
- **Zod**: Schema-based request validation.

## 🏁 Getting Started

### Prerequisites
- Node.js (v16+)
- MongoDB
- Redis Server

### Installation
1. Clone the repository.
2. Navigate to the backend directory:
   ```bash
   cd backend
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Configure environment variables (see `.env.example`).
5. Start the development server:
   ```bash
   npm run dev
   ```

## 🔑 Authentication Endpoints

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| POST | `/api/v1/auth/login` | Login and get JWT tokens | Public |
| POST | `/api/v1/auth/register` | Register a new user | ADMIN |
| POST | `/api/v1/auth/forgot-password` | Request password reset email | Public |
| POST | `/api/v1/auth/reset-password` | Reset password using token | Public |
| POST | `/api/v1/auth/verify-email` | Verify email using token | Public |
| POST | `/api/v1/auth/logout` | Logout and blacklist refresh token | Public (Tokens) |
| POST | `/api/v1/auth/refresh-tokens` | Get new access token using refresh token | Public (Tokens) |
