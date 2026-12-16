import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent.parent
load_dotenv(BASE_DIR / ".env")


def send_transaction_otp(receiver_email: str, otp: str):
    mode = os.getenv("OTP_MODE", "local")

    if mode == "local":
        print("\n========== TRANSACTION OTP ==========")
        print("Email:", receiver_email)
        print("OTP:", otp)
        print("=====================================\n")
        return

    import smtplib
    from email.message import EmailMessage

    smtp_email = os.getenv("SMTP_EMAIL")
    smtp_password = os.getenv("SMTP_PASSWORD")

    if not smtp_email or not smtp_password:
        raise RuntimeError("SMTP credentials missing")

    message = EmailMessage()
    message["Subject"] = "Transaction OTP"
    message["From"] = smtp_email
    message["To"] = receiver_email
    message.set_content(
        f"Your transaction OTP is {otp}. It expires in 5 minutes."
    )

    with smtplib.SMTP(
        os.getenv("SMTP_HOST", "smtp.gmail.com"),
        int(os.getenv("SMTP_PORT", "587")),
        timeout=20
    ) as server:
        server.starttls()
        server.login(smtp_email, smtp_password)
        server.send_message(message)