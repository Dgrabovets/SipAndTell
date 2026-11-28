"""Settings of the developer tools, read from the environment"""
import os

# Token the local server is started with. It is not a real bot token.
DEFAULT_BOT_TOKEN = "123456:local-development-token"
# Address of the local server.
DEFAULT_URL = "http://127.0.0.1:5199"


# region Settings
def bot_token() -> str:
    """Token used to sign the launch data

    Returns:
        Value of `SIPANDTELL_BOT_TOKEN` or the local default
    """
    return os.environ.get("SIPANDTELL_BOT_TOKEN", DEFAULT_BOT_TOKEN)


def server_url() -> str:
    """Address of the server to check

    Returns:
        Value of `SIPANDTELL_URL` or the local default
    """
    return os.environ.get("SIPANDTELL_URL", DEFAULT_URL).rstrip("/")
# endregion Settings


# region Deployment
def webhook_secret() -> str:
    """Secret Telegram sends with every update

    Returns:
        Value of `SIPANDTELL_WEBHOOK_SECRET` or an empty string
    """
    return os.environ.get("SIPANDTELL_WEBHOOK_SECRET", "")


def public_url() -> str:
    """Public HTTPS address of the deployed app

    Returns:
        Value of `SIPANDTELL_PUBLIC_URL` or an empty string
    """
    return os.environ.get("SIPANDTELL_PUBLIC_URL", "").rstrip("/")
# endregion Deployment
