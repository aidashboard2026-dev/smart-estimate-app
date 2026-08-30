from importlib import import_module

from src.modules.documents.models import Document, DocumentTable, DocumentColumn, DocumentRow

__all__ = ["Document", "DocumentTable", "DocumentColumn", "DocumentRow", "documents_router"]


def __getattr__(name: str):
    if name == "documents_router":
        return import_module("src.modules.documents.router").router
    raise AttributeError(f"module {__name__!r} has no attribute {name!r}")
