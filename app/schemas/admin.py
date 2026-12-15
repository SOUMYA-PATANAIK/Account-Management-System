
from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict


class AdminAccountSummary(BaseModel):
    account_number: str
    balance: Decimal

    model_config = ConfigDict(from_attributes=True)


class AdminUserResponse(BaseModel):
    id: int
    full_name: str
    email: str
    role: str
    is_active: bool
    created_at: datetime
    account: AdminAccountSummary | None = None

    model_config = ConfigDict(from_attributes=True)


class AdminUserSummary(BaseModel):
    id: int
    full_name: str
    email: str

    model_config = ConfigDict(from_attributes=True)


class AdminAccountResponse(BaseModel):
    id: int
    user_id: int
    account_number: str
    balance: Decimal
    created_at: datetime
    user: AdminUserSummary

    model_config = ConfigDict(from_attributes=True)


class AdminActionResponse(BaseModel):
    message: str
    user_id: int
    is_active: bool


class AdminDashboardStats(BaseModel):
    total_users: int
    active_users: int
    inactive_users: int
    total_accounts: int
    total_balance: float


class AdminAuditLogResponse(BaseModel):
    id: int
    actor_user_id: int
    action: str
    entity_type: str
    entity_id: int
    description: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class AdminTransactionResponse(BaseModel):
    id: int
    customer_name: str
    customer_email: str
    transaction_type: str
    amount: Decimal
    sender_account_id: int | None
    receiver_account_id: int | None
    status: str
    timestamp: datetime

    model_config = ConfigDict(from_attributes=True)
