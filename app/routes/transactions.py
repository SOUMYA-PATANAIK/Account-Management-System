
from datetime import datetime, timedelta, timezone
from decimal import Decimal
import secrets

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.account import Account
from app.models.transaction import Transaction
from app.models.user import User
from app.models.transaction_challenge import TransactionChallenge

from app.schemas.transaction import TransactionResponse
from app.schemas.transaction_security import (
    SetPinRequest,
    TransactionChallengeRequest,
    VerifyTransactionOTP
)

from app.core.dependencies import get_current_user
from app.core.security import hash_password, verify_password
from app.services.email_service import send_transaction_otp


router = APIRouter(prefix="/transactions", tags=["Transactions"])


@router.post("/pin/set")
def set_transaction_pin(
    data: SetPinRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.hashed_transaction_pin:
        raise HTTPException(400, "Transaction PIN already exists")

    current_user.hashed_transaction_pin = hash_password(data.pin)
    db.commit()

    return {"message": "Transaction PIN set successfully"}


@router.post("/challenge")
def create_transaction_challenge(
    data: TransactionChallengeRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if not current_user.hashed_transaction_pin:
        raise HTTPException(400, "Please set your transaction PIN first")

    if not verify_password(data.pin, current_user.hashed_transaction_pin):
        raise HTTPException(401, "Incorrect transaction PIN")

    receiver_number = data.receiver_account_number

    if data.transaction_type == "transfer":
        if not receiver_number:
            raise HTTPException(400, "Receiver account number required")

        receiver = db.query(Account).filter(
            Account.account_number == receiver_number
        ).first()

        if not receiver:
            raise HTTPException(404, "Receiver account not found")

        if receiver.user_id == current_user.id:
            raise HTTPException(400, "Cannot transfer to your own account")

    elif receiver_number:
        raise HTTPException(400, "Receiver account is only used for transfers")

    if data.transaction_type in ("withdrawal", "transfer"):
        account = db.query(Account).filter(
            Account.user_id == current_user.id
        ).first()

        if not account:
            raise HTTPException(404, "Account not found")

        if Decimal(account.balance) < data.amount:
            raise HTTPException(400, "Insufficient balance")

    # Invalidate earlier unused challenges.
    db.query(TransactionChallenge).filter(
        TransactionChallenge.user_id == current_user.id,
        TransactionChallenge.consumed.is_(False)
    ).update({"consumed": True}, synchronize_session=False)

    otp = str(secrets.randbelow(900000) + 100000)

    challenge = TransactionChallenge(
        user_id=current_user.id,
        transaction_type=data.transaction_type,
        amount=data.amount,
        receiver_account_number=receiver_number,
        hashed_otp=hash_password(otp),
        expires_at=datetime.now(timezone.utc) + timedelta(minutes=5),
        attempts=0,
        consumed=False
    )

    db.add(challenge)
    db.commit()
    db.refresh(challenge)

    try:
        send_transaction_otp(current_user.email, otp)
    except Exception:
        challenge.consumed = True
        db.commit()
        raise HTTPException(
            503,
            "Could not send OTP. Check your email configuration."
        )

    return {
        "message": "OTP sent to your registered email",
        "challenge_id": challenge.id
    }


@router.post("/verify-otp", response_model=TransactionResponse)
def verify_transaction_otp(
    data: VerifyTransactionOTP,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    challenge = db.query(TransactionChallenge).filter(
        TransactionChallenge.id == data.challenge_id,
        TransactionChallenge.user_id == current_user.id
    ).with_for_update().first()

    if not challenge or challenge.consumed:
        raise HTTPException(400, "Invalid or already used challenge")

    now = datetime.now(timezone.utc)
    expiry = challenge.expires_at

    if expiry.tzinfo is None:
        expiry = expiry.replace(tzinfo=timezone.utc)

    if now > expiry:
        challenge.consumed = True
        db.commit()
        raise HTTPException(400, "OTP expired. Start again.")

    if challenge.attempts >= 5:
        challenge.consumed = True
        db.commit()
        raise HTTPException(429, "Too many incorrect OTP attempts")

    if not verify_password(data.otp, challenge.hashed_otp):
        challenge.attempts += 1
        if challenge.attempts >= 5:
            challenge.consumed = True
        db.commit()
        raise HTTPException(400, "Incorrect OTP")

    try:
        account = db.query(Account).filter(
            Account.user_id == current_user.id
        ).with_for_update().first()

        if not account:
            raise HTTPException(404, "Account not found")

        amount = Decimal(challenge.amount)
        transaction_type = challenge.transaction_type

        if transaction_type == "deposit":
            account.balance = Decimal(account.balance) + amount

            transaction = Transaction(
                amount=amount,
                transaction_type="deposit",
                receiver_account_id=account.id,
                status="success"
            )

        elif transaction_type == "withdrawal":
            if Decimal(account.balance) < amount:
                raise HTTPException(400, "Insufficient balance")

            account.balance = Decimal(account.balance) - amount

            transaction = Transaction(
                amount=amount,
                transaction_type="withdrawal",
                sender_account_id=account.id,
                status="success"
            )

        else:
            receiver = db.query(Account).filter(
                Account.account_number == challenge.receiver_account_number
            ).with_for_update().first()

            if not receiver:
                raise HTTPException(404, "Receiver account not found")

            if receiver.id == account.id:
                raise HTTPException(400, "Cannot transfer to your own account")

            if Decimal(account.balance) < amount:
                raise HTTPException(400, "Insufficient balance")

            account.balance = Decimal(account.balance) - amount
            receiver.balance = Decimal(receiver.balance) + amount

            transaction = Transaction(
                amount=amount,
                transaction_type="transfer",
                sender_account_id=account.id,
                receiver_account_id=receiver.id,
                status="success"
            )

        challenge.consumed = True
        db.add(transaction)
        db.commit()
        db.refresh(transaction)

        return transaction

    except Exception:
        db.rollback()
        raise


@router.get("/history", response_model=list[TransactionResponse])
def transaction_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    account = db.query(Account).filter(
        Account.user_id == current_user.id
    ).first()

    if not account:
        raise HTTPException(404, "Account not found")

    return db.query(Transaction).filter(
        (Transaction.sender_account_id == account.id) |
        (Transaction.receiver_account_id == account.id)
    ).order_by(Transaction.timestamp.desc()).all()
