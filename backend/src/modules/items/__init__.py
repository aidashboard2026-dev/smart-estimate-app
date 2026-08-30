from importlib import import_module

from src.modules.items.models import Item

__all__ = ["Item", "items_router"]


def __getattr__(name: str):
    if name == "items_router":
        return import_module("src.modules.items.router").router
    raise AttributeError(f"module {__name__!r} has no attribute {name!r}")
