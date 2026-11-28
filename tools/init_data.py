"""Signs Mini App launch data for local development, the same way Telegram does

Usage: python tools/init_data.py [user_id] [first_name]
"""
import hashlib
import hmac
import json
import sys
import time
from urllib.parse import urlencode

import settings

# User used when no arguments are given.
DEFAULT_USER_ID = 100
DEFAULT_FIRST_NAME = "Dev"


# region Signing
def sign(user_id: int, first_name: str, token: str) -> str:
    """Builds a signed `initData` string

    Args:
        user_id: Telegram identifier
        first_name: First name
        token: Bot token the server checks the signature with

    Returns:
        Query string with the user, the date and the hash
    """
    fields = {"auth_date": str(int(time.time())), "user": json.dumps({"id": user_id, "first_name": first_name}, ensure_ascii=False)}
    check = "\n".join(f"{name}={fields[name]}" for name in sorted(fields))
    secret = hmac.new(b"WebAppData", token.encode(), hashlib.sha256).digest()

    return urlencode({**fields, "hash": hmac.new(secret, check.encode(), hashlib.sha256).hexdigest()})
# endregion Signing


if __name__ == "__main__":
    print(sign(int(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_USER_ID,
               sys.argv[2] if len(sys.argv) > 2 else DEFAULT_FIRST_NAME,
               settings.bot_token()))
