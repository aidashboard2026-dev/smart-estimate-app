from importlib import import_module

from src.modules.payments.models import Payment

__all__ = ["Payment", "payments_router"]


def __getattr__(name: str):
    if name == "payments_router":
        return import_module("src.modules.payments.router").router
    raise AttributeError(f"module {__name__!r} has no attribute {name!r}")
