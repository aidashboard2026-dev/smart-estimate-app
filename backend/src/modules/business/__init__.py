from importlib import import_module

from src.modules.business.models import BusinessProfile

__all__ = ["BusinessProfile", "business_router"]


def __getattr__(name: str):
    if name == "business_router":
        return import_module("src.modules.business.router").router
    raise AttributeError(f"module {__name__!r} has no attribute {name!r}")
