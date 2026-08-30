from importlib import import_module

__all__ = ["pdf_router"]


def __getattr__(name: str):
    if name == "pdf_router":
        return import_module("src.modules.pdf.router").router
    raise AttributeError(f"module {__name__!r} has no attribute {name!r}")
