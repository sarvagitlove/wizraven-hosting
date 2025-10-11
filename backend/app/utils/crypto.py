import os
import hmac
import hashlib
from typing import Optional

try:
    from cryptography.fernet import Fernet
    _FERNET_AVAILABLE = True
except Exception:
    _FERNET_AVAILABLE = False


ENCRYPTION_KEY = os.getenv('ENCRYPTION_KEY')
HMAC_KEY = os.getenv('HMAC_KEY') or ENCRYPTION_KEY


def _get_fernet() -> Optional[Fernet]:
    if not _FERNET_AVAILABLE or not ENCRYPTION_KEY:
        return None
    try:
        return Fernet(ENCRYPTION_KEY.encode())
    except Exception:
        return None


def encrypt_key(plain: str) -> str:
    f = _get_fernet()
    if f:
        return f.encrypt(plain.encode()).decode()
    # fallback: raise so callers can decide; we prefer explicit failure instead of silent plaintext
    raise RuntimeError('ENCRYPTION_KEY not configured or cryptography not available')


def decrypt_key(cipher: str) -> str:
    f = _get_fernet()
    if f:
        return f.decrypt(cipher.encode()).decode()
    raise RuntimeError('ENCRYPTION_KEY not configured or cryptography not available')


def compute_key_hash(key: str) -> str:
    # Use HMAC-SHA256 with HMAC_KEY
    if not HMAC_KEY:
        # fallback to raw sha256 if no HMAC key available (not ideal)
        return hashlib.sha256(key.encode()).hexdigest()
    h = hmac.new(HMAC_KEY.encode(), key.encode(), hashlib.sha256)
    return h.hexdigest()


def encryption_available() -> bool:
    return _FERNET_AVAILABLE and bool(ENCRYPTION_KEY)
