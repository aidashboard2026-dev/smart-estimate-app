from cryptography.fernet import Fernet, InvalidToken
from fastapi import HTTPException

from src.config import settings


class WhatsAppTokenEncryption:
    """Encrypt and decrypt WhatsApp Cloud API access tokens."""

    def __init__(self) -> None:
        key = settings.WHATSAPP_ENCRYPTION_KEY

        if not key:
            raise RuntimeError(
                "WHATSAPP_ENCRYPTION_KEY is not configured."
            )

        try:
            self._fernet = Fernet(key.encode())
        except Exception as exc:
            raise RuntimeError(
                "WHATSAPP_ENCRYPTION_KEY is invalid."
            ) from exc

    def encrypt(self, token: str) -> str:
        """Encrypt a raw WhatsApp access token."""
        if not token:
            raise ValueError("WhatsApp access token cannot be empty.")

        return self._fernet.encrypt(token.encode()).decode()

    def decrypt(self, encrypted_token: str) -> str:
        """Decrypt an encrypted WhatsApp access token."""
        if not encrypted_token:
            raise ValueError("Encrypted WhatsApp access token cannot be empty.")

        try:
            return self._fernet.decrypt(
                encrypted_token.encode()
            ).decode()
        except InvalidToken as exc:
            raise HTTPException(
                status_code=500,
                detail="Stored WhatsApp access token could not be decrypted.",
            ) from exc


whatsapp_token_encryption = WhatsAppTokenEncryption()