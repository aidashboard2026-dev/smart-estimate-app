from importlib import import_module

__all__ = ["search_router"]


def __getattr__(name: str):
    if name == "search_router":
        return import_module("src.modules.search.router").router
    raise AttributeError(f"module {__name__!r} has no attribute {name!r}")
