
from pydantic import BaseModel, ConfigDict, Field
from decimal import Decimal
from datetime import datetime


class AmountRequest(BaseModel):
    amount: Decimal = Field(
        gt=0,
        max_digits=15,
        decimal_places=2
    )


class TransferRequest(BaseModel):
    receiver_account_number: str
    amount: Decimal = Field(
        gt=0,
        max_digits=15,
        decimal_places=2
    )


class TransactionResponse(BaseModel):
    id: int
    amount: Decimal
    transaction_type: str
    sender_account_id: int | None
    receiver_account_id: int | None
    status: str
    timestamp: datetime

    model_config = ConfigDict(from_attributes=True)
