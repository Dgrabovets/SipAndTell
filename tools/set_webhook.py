"""Tells Telegram where to send the bot's updates. Run once after deployment.

Usage: set SIPANDTELL_BOT_TOKEN, SIPANDTELL_WEBHOOK_SECRET and SIPANDTELL_PUBLIC_URL, then `python tools/set_webhook.py`.
"""
import json
import sys
import urllib.error
import urllib.parse
import urllib.request

import settings

# Seconds to wait for Telegram.
TIMEOUT_SECONDS = 20


# region Webhook
def main() -> None:
    """Registers the webhook and prints Telegram's answer without the token"""
    public_url = settings.public_url()
    if not public_url.startswith("https://") or not settings.webhook_secret() or settings.bot_token() == settings.DEFAULT_BOT_TOKEN:
        sys.exit("Set SIPANDTELL_BOT_TOKEN, SIPANDTELL_WEBHOOK_SECRET and an https SIPANDTELL_PUBLIC_URL")

    body = urllib.parse.urlencode({"url": f"{public_url}/bot/update", "secret_token": settings.webhook_secret(),
                                   "allowed_updates": json.dumps(["message"])}).encode()
    try:
        with urllib.request.urlopen(f"https://api.telegram.org/bot{settings.bot_token()}/setWebhook", body, TIMEOUT_SECONDS) as response:
            print(response.read().decode())

    except urllib.error.HTTPError as exception:
        # The exception text contains the address with the token, so only the status and the answer are shown.
        sys.exit(f"Telegram answered {exception.code}: {exception.read().decode()}")
# endregion Webhook


if __name__ == "__main__":
    main()
