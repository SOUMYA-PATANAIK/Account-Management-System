
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.account import Account
from app.models.user import User
from app.schemas.account import (
    AccountResponse,
    AccountBalanceResponse
)
from app.services.account_service import generate_account_number
from app.routes.auth import get_current_user

router = APIRouter(
    prefix="/accounts",
    tags=["Accounts"]
)


@router.post("/", response_model=AccountResponse,
             status_code=status.HTTP_201_CREATED)
def create_account(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    existing_account = db.query(Account).filter(
        Account.user_id == current_user.id
    ).first()

    if existing_account:
        raise HTTPException(
            status_code=400,
            detail="Account already exists for this user"
        )

    new_account = Account(
        user_id=current_user.id,
        account_number=generate_account_number(db),
        balance=0
    )

    db.add(new_account)
    db.commit()
    db.refresh(new_account)

    return new_account


@router.get("/me", response_model=AccountResponse)
def get_my_account(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    account = db.query(Account).filter(
        Account.user_id == current_user.id
    ).first()

    if not account:
        raise HTTPException(
            status_code=404,
            detail="Account not found"
        )

    return account


@router.get("/balance", response_model=AccountBalanceResponse)
def check_balance(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    account = db.query(Account).filter(
        Account.user_id == current_user.id
    ).first()

    if not account:
        raise HTTPException(
            status_code=404,
            detail="Account not found"
        )

    return account
