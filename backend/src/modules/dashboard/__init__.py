from importlib import import_module

__all__ = ["dashboard_router"]


def __getattr__(name: str):
    if name == "dashboard_router":
        return import_module("src.modules.dashboard.router").router
    raise AttributeError(f"module {__name__!r} has no attribute {name!r}")
