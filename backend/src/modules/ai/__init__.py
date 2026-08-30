from importlib import import_module

__all__ = ["ai_router"]


def __getattr__(name: str):
    if name == "ai_router":
        return import_module("src.modules.ai.router").router
    raise AttributeError(f"module {__name__!r} has no attribute {name!r}")
