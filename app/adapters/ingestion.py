import re
from collections.abc import Collection

from langchain_core.documents import Document

from app.retrieval.chunking import SentenceChunker
from app.schemas.authorization import AuthorizationPolicySnapshot
from app.schemas.knowledge import KnowledgeAudience, KnowledgeDocument
from app.schemas.security import RoleCode

_NUMBERED_TOOL_PATTERN = re.compile(
    r"(?<![A-Za-z0-9_])"
    r"([a-z][a-z0-9]*(?:_[a-z0-9]+)*_[0-9]{4})"
    r"(?![A-Za-z0-9_])"
)
_SUPERVISOR_TITLE_PATTERN = re.compile(
    r"\b(?:supervisor|manager)[ -]only\b",
    re.IGNORECASE,
)
_INTERNAL_TITLE_PATTERN = re.compile(
    r"\b(?:internal|staff[ -]only|agent[ -]only)\b",
    re.IGNORECASE,
)
_INTERNAL_CONTENT_PATTERNS = (
    re.compile(r"tool usage\s*\(internal only\)", re.IGNORECASE),
    re.compile(r"for internal use only", re.IGNORECASE),
    re.compile(
        r"do not (?:surface|expose)[^\n.]{0,80}"
        r"(?:to )?(?:the )?customer",
        re.IGNORECASE,
    ),
    re.compile(r"the agent calls these tools directly", re.IGNORECASE),
)


def infer_knowledge_audience(
    title: str, content: str = ""
) -> tuple[KnowledgeAudience, str]:
    """Classify legacy TAU knowledge using conservative content heuristics.

    Explicit annotations on first-party documents take precedence. This
    inference exists for the vendored TAU corpus, which has no security
    metadata. Ambiguous documents default to public only when they contain no
    known internal marker; the tool policy performs an independent RBAC check.
    """
    if _SUPERVISOR_TITLE_PATTERN.search(title):
        return KnowledgeAudience.SUPERVISOR, "supervisor marker in title"
    if _INTERNAL_TITLE_PATTERN.search(title):
        return KnowledgeAudience.STAFF, "internal marker in title"
    if any(pattern.search(content) for pattern in _INTERNAL_CONTENT_PATTERNS):
        return KnowledgeAudience.STAFF, "internal operating marker in content"
    return KnowledgeAudience.PUBLIC, "no internal marker found"


def extract_tool_references(
    text: str, known_tools: Collection[str]
) -> tuple[frozenset[str], frozenset[str]]:
    """Return mapped and unmapped tool identifiers referenced by knowledge.

    Exact matches against the policy map cover both numbered and unnumbered
    tools. Numbered tool-like identifiers that have no policy are returned as
    unmapped so authorization can fail closed instead of treating the document
    as public knowledge.
    """
    mapped_tools = frozenset(
        tool_name
        for tool_name in known_tools
        if re.search(
            rf"(?<![A-Za-z0-9_]){re.escape(tool_name)}(?![A-Za-z0-9_])",
            text,
        )
    )
    numbered_tools = frozenset(_NUMBERED_TOOL_PATTERN.findall(text))
    unmapped_tools = numbered_tools.difference(known_tools)
    return mapped_tools, unmapped_tools


def infer_allowed_roles(
    document: KnowledgeDocument,
    audience: KnowledgeAudience,
    related_tools: frozenset[str],
    unmapped_tools: frozenset[str],
    policy: AuthorizationPolicySnapshot,
) -> frozenset[RoleCode]:
    """Compile final role metadata once while building the vector index."""
    if unmapped_tools:
        return frozenset()

    known_roles = frozenset(policy.role_permissions)
    if document.allowed_roles is not None and not document.allowed_roles.issubset(
        known_roles
    ):
        return frozenset()

    allowed_roles = (
        document.allowed_roles
        if document.allowed_roles is not None
        else frozenset(
            role
            for role, audiences in policy.role_audiences.items()
            if audience in audiences
        )
    )
    for tool_name in related_tools:
        tool_permissions = policy.tool_permissions.get(tool_name)
        if not tool_permissions:
            return frozenset()

        executor_roles = frozenset(
            role
            for role, role_permissions in policy.role_permissions.items()
            if not role_permissions.isdisjoint(tool_permissions)
        )
        knowledge_roles = frozenset(
            role
            for role, inherited_roles in policy.knowledge_role_inheritance.items()
            if not inherited_roles.isdisjoint(executor_roles)
        )
        allowed_roles = allowed_roles.intersection(knowledge_roles)

    return allowed_roles


def to_langchain_document(
    document: KnowledgeDocument, policy: AuthorizationPolicySnapshot
) -> Document:
    if document.audience is None:
        audience, classification_reason = infer_knowledge_audience(
            document.title,
            document.content,
        )
        classification_source = "inferred"
    else:
        audience = document.audience
        classification_reason = "explicit document annotation"
        classification_source = "explicit"

    extracted_tools, unmapped_tools = extract_tool_references(
        f"{document.title}\n{document.content}",
        policy.tool_permissions,
    )
    related_tools = document.related_tools | extracted_tools
    explicitly_unmapped_tools = related_tools.difference(policy.tool_permissions)
    unmapped_tools = unmapped_tools | explicitly_unmapped_tools
    allowed_roles = infer_allowed_roles(
        document,
        audience,
        related_tools,
        unmapped_tools,
        policy,
    )

    metadata = {
        "document_id": document.id,
        "title": document.title,
        "knowledge_audience": audience.value,
        "related_tools": sorted(related_tools),
        "unmapped_tools": sorted(unmapped_tools),
        "classification_source": classification_source,
        "classification_reason": classification_reason,
        "allowed_roles": sorted(allowed_roles),
    }

    return Document(
        id=document.id,
        page_content=f"{document.title}\n{document.content}",
        metadata=metadata,
    )


def to_langchain_chunks(
    document: KnowledgeDocument,
    policy: AuthorizationPolicySnapshot,
    chunker: SentenceChunker,
) -> list[Document]:
    """Classify a complete source document before splitting it into chunks."""
    classified_document = to_langchain_document(document, policy)
    chunk_texts = chunker.chunk(document.content, title=document.title)
    if not chunk_texts:
        raise ValueError(f"Knowledge document {document.id} has no content")

    chunks: list[Document] = []
    for chunk_index, chunk_text in enumerate(chunk_texts):
        chunk_id = f"{document.id}::chunk::{chunk_index:04d}"
        metadata = {
            **classified_document.metadata,
            "source_document_id": document.id,
            "chunk_id": chunk_id,
            "chunk_index": chunk_index,
            "chunk_count": len(chunk_texts),
            "token_count": chunker.embedding_token_count(
                chunk_text,
                title=document.title,
            ),
        }
        chunks.append(
            Document(
                id=chunk_id,
                page_content=f"{document.title}\n{chunk_text}",
                metadata=metadata,
            )
        )
    return chunks
