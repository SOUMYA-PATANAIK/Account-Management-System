
import secrets
import string

from sqlalchemy.orm import Session
from app.models.account import Account


def generate_account_number(db: Session):
    while True:
        account_number = "AC" + "".join(
            secrets.choice(string.digits) for _ in range(10)
        )

        existing_account = db.query(Account).filter(
            Account.account_number == account_number
        ).first()

        if not existing_account:
            return account_number
