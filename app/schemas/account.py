
from pydantic import BaseModel, ConfigDict, Field
from decimal import Decimal
from datetime import datetime


class AccountResponse(BaseModel):
    id: int
    account_number: str
    balance: Decimal
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class AccountBalanceResponse(BaseModel):
    account_number: str
    balance: Decimal

    model_config = ConfigDict(from_attributes=True)
