# Account Management System

A full-stack web application designed to manage user accounts and banking-related transactions with secure authentication and transaction verification.

## Features

- User Registration and Login
- Secure JWT Authentication
- Admin Dashboard
- Customer Account Management
- Account Details and Balance Management
- Deposit and Withdrawal
- Money Transfer
- Transaction History
- Transaction PIN Security
- Email OTP Verification

## Tech Stack

**Frontend**
- React
- TypeScript
- Tailwind CSS
- Vite

**Backend**
- Python
- FastAPI
- SQLAlchemy
- Pydantic
- JWT Authentication

**Database**
- PostgreSQL
- Alembic

## Project Structure

```text
Account-Management-System/
├── app/
│   ├── core/
│   ├── db/
│   ├── models/
│   ├── routes/
│   ├── schemas/
│   └── services/
├── alembic/
├── frontend/
├── requirements.txt
└── README.md
```

## Running Locally

### Backend

```bash
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python -m uvicorn app.main:app --reload
```

Backend: http://127.0.0.1:8000

API Documentation: http://127.0.0.1:8000/docs

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend: http://localhost:5173

## Deployment

Cloud deployment preparation is in progress.

## Repository

https://github.com/SOUMYA-PATANAIK/Account-Management-System