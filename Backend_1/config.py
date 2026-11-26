import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent


def _load_env_file():
    """Read KEY=VALUE lines from Backend_1/.env into the environment (no extra package needed)."""
    env_file = BASE_DIR / ".env"
    if not env_file.exists():
        return
    for line in env_file.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip().strip('"').strip("'"))


_load_env_file()

DATABASE_URL = os.environ.get("DATABASE_URL", "postgresql://postgres:postgres@localhost:5432/yatrix")

# Used to sign login tokens. Change it in .env for anything beyond local use.
SECRET_KEY = os.environ.get("SECRET_KEY", "yatrix-dev-secret-change-me")
TOKEN_DAYS = int(os.environ.get("TOKEN_DAYS", "7"))

# Razorpay test keys (https://dashboard.razorpay.com -> Test mode -> API Keys).
# Leave them empty to use demo mode: the full flow works, but no real gateway is called.
RAZORPAY_KEY_ID = os.environ.get("RAZORPAY_KEY_ID", "").strip()
RAZORPAY_KEY_SECRET = os.environ.get("RAZORPAY_KEY_SECRET", "").strip()
RAZORPAY_WEBHOOK_SECRET = os.environ.get("RAZORPAY_WEBHOOK_SECRET", "").strip()
