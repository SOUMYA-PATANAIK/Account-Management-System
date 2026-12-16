
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from sqlalchemy import text
from app.db.database import engine, Base

from app.routes.auth import router as auth_router
from app.routes.accounts import router as accounts_router
from app.routes.transactions import router as transactions_router
from app.routes import admin
from app.routes import user

# Import models before create_all
from app.models.user import User
from app.models.account import Account
from app.models.transaction import Transaction
from app.models.transaction_challenge import TransactionChallenge


app = FastAPI(
    title="Account Management System",
    description="REST API for user accounts, authentication and financial transactions",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://account-management-system-lovat.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create missing tables
Base.metadata.create_all(bind=engine)

app.include_router(auth_router)
app.include_router(accounts_router)
app.include_router(transactions_router)
app.include_router(admin.router)
app.include_router(user.router)


@app.get("/")
def home():
    return {
        "message": "Account Management System API is running!"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }


@app.get("/test-db")
def test_db():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        return {"database": "Connected successfully!"}

    except Exception as e:
        return {
            "database": "Connection failed",
            "error": str(e)
        }
