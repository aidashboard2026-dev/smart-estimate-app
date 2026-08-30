from importlib import import_module

from src.modules.clients.models import Client

__all__ = ["Client", "clients_router"]


def __getattr__(name: str):
    if name == "clients_router":
        return import_module("src.modules.clients.router").router
    raise AttributeError(f"module {__name__!r} has no attribute {name!r}")
