from collections.abc import Iterable

from langchain_core.documents import Document

from app.schemas.security import AuthContext


def can_access_knowledge_document(
    auth_context: AuthContext, document: Document
) -> bool:
    """Authorize one classified knowledge document for a trusted identity.

    Role metadata is compiled during ingestion. Missing or malformed metadata
    fails closed.
    """
    if "knowledge.read" not in auth_context.permissions:
        return False

    allowed_roles = document.metadata.get("allowed_roles")
    if not isinstance(allowed_roles, (list, tuple, set, frozenset)):
        return False
    if not all(isinstance(role, str) for role in allowed_roles):
        return False
    return not auth_context.roles.isdisjoint(allowed_roles)


def filter_authorized_documents(
    auth_context: AuthContext, documents: Iterable[Document]
) -> list[Document]:
    """Return the documents safe to index or place in the caller's context."""
    return [
        document
        for document in documents
        if can_access_knowledge_document(auth_context, document)
    ]
