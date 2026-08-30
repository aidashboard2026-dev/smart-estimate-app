from importlib import import_module

from src.modules.users.models import User

__all__ = ["User", "users_router"]


def __getattr__(name: str):
    if name == "users_router":
        return import_module("src.modules.users.router").router
    raise AttributeError(f"module {__name__!r} has no attribute {name!r}")
