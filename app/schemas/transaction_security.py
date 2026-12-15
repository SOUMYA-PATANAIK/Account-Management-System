
from decimal import Decimal
from typing import Literal
from pydantic import BaseModel, Field


class SetPinRequest(BaseModel):
    pin: str = Field(pattern=r"^\d{6}$")


class TransactionChallengeRequest(BaseModel):
    transaction_type: Literal["deposit", "withdrawal", "transfer"]
    amount: Decimal = Field(gt=0, max_digits=15, decimal_places=2)
    pin: str = Field(pattern=r"^\d{6}$")
    receiver_account_number: str | None = None


class VerifyTransactionOTP(BaseModel):
    challenge_id: int
    otp: str = Field(pattern=r"^\d{6}$")
