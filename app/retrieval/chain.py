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
            source_id = document.metadata.get(
                "source_document_id", document.metadata["document_id"]
            )
            section_id = str(
                document.metadata.get("section_id")
                or document.metadata.get("chunk_id")
                or source_id
            )
            heading_path = tuple(document.metadata.get("heading_path", ()))
            heading = " > ".join(heading_path)
            label = f" [section:{section_id}]" + (f" Heading: {heading}" if heading else "")
            context.append(f"[source:{source_id}]{label} {document.page_content}")
            sources.setdefault(section_id, KnowledgeReference(
                document_id=source_id,
                title=document.metadata["title"],
                section_id=section_id,
                heading_path=heading_path,
            ))
        return RetrievedKnowledge(
            content="\n\n".join(context),
            sources=tuple(sources.values()),
        )


def build_authorized_retrieval_chain(
    knowledge_service: KnowledgeRetrievalService,
) -> Runnable[AuthorizedKnowledgeSearch, RetrievedKnowledge]:
    """Retrieve authorized chunks, then format them with LCEL."""
    def retrieve_and_format(request: AuthorizedKnowledgeSearch) -> RetrievedKnowledge:
        return format_retrieved_chunks(knowledge_service.retrieve(request))

    return RunnableLambda(retrieve_and_format).with_config(run_name="authorized_knowledge_search")
