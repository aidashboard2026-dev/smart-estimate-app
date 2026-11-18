
from copy import deepcopy


STAFF_DEFAULT_PERMISSIONS = {
    "dashboard": {
        "view": False,
    },
    "documents": {
        "view": False,
        "create": False,
        "edit": False,
        "delete": False,
    },
    "clients": {
        "view": False,
        "create": False,
        "edit": False,
        "delete": False,
    },
    "items": {
        "view": False,
        "create": False,
        "edit": False,
        "delete": False,
    },
    "sections": {
        "view": False,
        "create": False,
        "edit": False,
        "delete": False,
    },
    "categories": {
        "view": False,
        "create": False,
        "edit": False,
        "delete": False,
    },
    "payments": {
        "view": False,
        "record": False,
    },
    "whatsapp": {
        "view": False,
        "send": False,
    },
    "ai": {
        "use": False,
    },
}


def get_default_staff_permissions() -> dict:
    """Return a fresh copy of default-deny staff permissions."""
    return deepcopy(STAFF_DEFAULT_PERMISSIONS)


def get_owner_permissions() -> dict:
    """Owner permissions are unrestricted; API checks bypass this mapping."""
    return {"all": True}
