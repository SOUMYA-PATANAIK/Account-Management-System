
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import func

from app.db.database import get_db
from app.models.user import User
from app.models.account import Account
from app.models.audit_log import AuditLog
from app.models.transaction import Transaction

from app.core.dependencies import get_current_admin
from app.services.audit_service import create_audit_log

from app.schemas.admin import (
    AdminUserResponse,
    AdminAccountResponse,
    AdminActionResponse,
    AdminDashboardStats,
    AdminAuditLogResponse,
    AdminTransactionResponse
)

router = APIRouter(
    prefix="/admin",
    tags=["Admin"]
)


# 1. Get all registered users
@router.get(
    "/users",
    response_model=list[AdminUserResponse]
)
def get_all_users(
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    users = (
        db.query(User)
        .options(joinedload(User.account))
        .order_by(User.id.desc())
        .all()
    )

    return users


# 2. Get all accounts and balances
@router.get(
    "/accounts",
    response_model=list[AdminAccountResponse]
)
def get_all_accounts(
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    accounts = (
        db.query(Account)
        .options(joinedload(Account.user))
        .order_by(Account.id.desc())
        .all()
    )

    return accounts


# 3. Deactivate user
@router.patch(
    "/users/{user_id}/deactivate",
    response_model=AdminActionResponse
)
def deactivate_user(
    user_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    user = db.query(User).filter(User.id == user_id).first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    if user.id == admin.id:
        raise HTTPException(
            status_code=400,
            detail="Admin cannot deactivate their own account"
        )

    if not user.is_active:
        raise HTTPException(
            status_code=400,
            detail="User is already deactivated"
        )

    user.is_active = False

    create_audit_log(
        db=db,
        actor_user_id=admin.id,
        action="USER_DEACTIVATED",
        entity_type="User",
        entity_id=user.id,
        description=f"Admin deactivated user {user.email}"
    )

    db.commit()
    db.refresh(user)

    return {
        "message": "User deactivated successfully",
        "user_id": user.id,
        "is_active": user.is_active
    }


# 4. Activate user
@router.patch(
    "/users/{user_id}/activate",
    response_model=AdminActionResponse
)
def activate_user(
    user_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    user = db.query(User).filter(User.id == user_id).first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    if user.is_active:
        raise HTTPException(
            status_code=400,
            detail="User is already active"
        )

    user.is_active = True

    create_audit_log(
        db=db,
        actor_user_id=admin.id,
        action="USER_ACTIVATED",
        entity_type="User",
        entity_id=user.id,
        description=f"Admin activated user {user.email}"
    )

    db.commit()
    db.refresh(user)

    return {
        "message": "User activated successfully",
        "user_id": user.id,
        "is_active": user.is_active
    }


# 5. Admin Dashboard Statistics
@router.get(
    "/dashboard/stats",
    response_model=AdminDashboardStats
)
def get_dashboard_stats(
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    total_users = db.query(User).count()

    active_users = db.query(User).filter(
        User.is_active == True
    ).count()

    inactive_users = db.query(User).filter(
        User.is_active == False
    ).count()

    total_accounts = db.query(Account).count()

    total_balance = db.query(
        func.coalesce(func.sum(Account.balance), 0)
    ).scalar()

    return {
        "total_users": total_users,
        "active_users": active_users,
        "inactive_users": inactive_users,
        "total_accounts": total_accounts,
        "total_balance": float(total_balance)
    }


# 6. Get all audit logs
@router.get(
    "/audit-logs",
    response_model=list[AdminAuditLogResponse]
)
def get_all_audit_logs(
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    logs = (
        db.query(AuditLog)
        .order_by(AuditLog.id.desc())
        .all()
    )

    return logs


# 7. Get all transactions
@router.get(
    "/transactions",
    response_model=list[AdminTransactionResponse]
)
def get_all_transactions(
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    transactions = (
        db.query(Transaction)
        .order_by(Transaction.timestamp.desc())
        .all()
    )

    result = []

    for transaction in transactions:

        # Transfer ke case mein sender ko primary customer show karenge
        account_id = (
            transaction.sender_account_id
            or transaction.receiver_account_id
        )

        account = None
        user = None

        if account_id:
            account = db.query(Account).filter(
                Account.id == account_id
            ).first()

        if account:
            user = db.query(User).filter(
                User.id == account.user_id
            ).first()

        result.append({
            "id": transaction.id,
            "customer_name": user.full_name if user else "Unknown",
            "customer_email": user.email if user else "N/A",
            "transaction_type": transaction.transaction_type,
            "amount": transaction.amount,
            "sender_account_id": transaction.sender_account_id,
            "receiver_account_id": transaction.receiver_account_id,
            "status": transaction.status,
            "timestamp": transaction.timestamp
        })

    return result
