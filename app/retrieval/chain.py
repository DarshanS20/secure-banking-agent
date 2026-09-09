from langchain_core.documents import Document
from langchain_core.runnables import Runnable, RunnableLambda

from app.latency import latency_span
from app.retrieval.service import KnowledgeRetrievalService
from app.schemas.retrieval import (
    AuthorizedKnowledgeSearch,
    KnowledgeReference,
    RetrievedKnowledge,
)


def format_retrieved_chunks(documents: list[Document]) -> RetrievedKnowledge:
    """Turn retrieved chunks into model context and source-level citations."""
    with latency_span(
        "rag.acl_and_format", phase="format", retrieved_chunk_count=len(documents)
    ):
        context: list[str] = []
        sources: dict[str, KnowledgeReference] = {}
        for document in documents:
            source_id = document.metadata["document_id"]
            title = document.metadata["title"]
            context.append(f"[source:{source_id}] {document.page_content}")
            sources.setdefault(
                source_id,
                KnowledgeReference(document_id=source_id, title=title),
            )
        return RetrievedKnowledge(
            content="\n\n".join(context),
            sources=tuple(sources.values()),
        )


def build_authorized_retrieval_chain(
    knowledge_service: KnowledgeRetrievalService,
) -> Runnable[AuthorizedKnowledgeSearch, RetrievedKnowledge]:
    """Retrieve authorized chunks, then format them with LCEL."""
    return (
        knowledge_service.as_runnable() | RunnableLambda(format_retrieved_chunks)
    ).with_config(run_name="authorized_knowledge_search")
