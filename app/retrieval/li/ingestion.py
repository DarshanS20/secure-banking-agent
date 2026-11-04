"""Build LlamaIndex nodes from TAU knowledge documents.

Node parsing (Markdown headings, then a sentence splitter for oversized
sections) comes from LlamaIndex. Audience classification and role compilation
stay in ``app.adapters.ingestion``: they are authorization logic, not parsing.
"""

from llama_index.core.node_parser import MarkdownNodeParser, SentenceSplitter
from llama_index.core.schema import Document, MetadataMode, TextNode
from llama_index.core.utils import get_tokenizer

from app.adapters.ingestion import to_langchain_document
from app.retrieval.labeling import load_labels
from app.schemas.authorization import AuthorizationPolicySnapshot
from app.schemas.knowledge import KnowledgeDocument, KnowledgeMetadata

# Metadata that is rendered into the text a node is embedded with. Everything
# else (roles, hashes, offsets, ...) is stored for filtering but never embedded.
EMBED_METADATA_KEYS = ("title", "heading", "product", "domain")
# Filterable labels from app.retrieval.labeling (inferred, never embedded by default).
LABEL_KEYS = ("entity", "entity_kind", "process", "group", "aspect", "audience", "scope", "label_status")
# Size-bucket chunking. The corpus is made of short documents (median ~190 tokens, 80% under
# 300), so splitting at every heading made 36-token fragments. Here a document's length picks
# how many chunks it gets: (upper bound in tokens, chunks). The last bucket has no upper bound.
# Chunks are balanced groups of whole sections; a section over the splitter limit is still
# split by sentence, and a document with fewer sections than chunks gets one chunk per section.
SIZE_BUCKETS = ((300, 1), (600, 2), (1000, 4), (None, 6))
CHUNK_POLICIES = ("default", "size_buckets")
EMPTY_POLICY = AuthorizationPolicySnapshot(
    role_permissions={}, tool_permissions={}, role_audiences={}, knowledge_role_inheritance={}
)


def build_nodes(
    documents: list[KnowledgeDocument],
    catalog: dict[str, KnowledgeMetadata],
    policy: AuthorizationPolicySnapshot | None = None,
    *,
    chunk_size: int = 512,
    chunk_overlap: int = 0,
    labels: dict[str, dict] | None = None,
    embed_keys: tuple[str, ...] = EMBED_METADATA_KEYS,
    chunk_policy: str = "size_buckets",
) -> list[TextNode]:
    """Split every document into section nodes carrying authorization and label metadata."""
    policy = policy or EMPTY_POLICY
    labels = load_labels() if labels is None else labels
    # The source Document carries no metadata, so the only metadata the parsers
    # see is the short ``header_path`` the Markdown parser adds.
    markdown = MarkdownNodeParser()
    splitter = SentenceSplitter(chunk_size=chunk_size, chunk_overlap=chunk_overlap)
    nodes: list[TextNode] = []
    for document in documents:
        base = to_langchain_document(document, policy, catalog[document.id]).metadata
        document_labels = {key: labels[document.id][key]
                           for key in LABEL_KEYS if key in labels[document.id]}
        source = Document(text=document.content, id_=document.id)
        if chunk_policy == "size_buckets":
            sections = _size_bucket_sections(document.content, source, markdown, splitter)
        else:
            sections = splitter(markdown.get_nodes_from_documents([source]))
        cursor = 0
        for position, section in enumerate(sections):
            text = section.get_content()
            if not text.strip():
                continue
            start = document.content.find(text, cursor)
            if start < 0:  # parser normalised whitespace; fall back to a loose anchor
                start = cursor
            end = start + len(text)
            cursor = max(cursor, start)
            heading = _heading(section)
            chunk_id = f"{document.id}::section::{position:04d}"
            metadata = {
                **base,
                **document_labels,
                "chunk_id": chunk_id,
                "section_id": chunk_id,
                "source_document_id": document.id,
                "heading": heading,
                "heading_path": [part for part in heading.split(" > ") if part],
                "part_number": position,
                "source_start": start,
                "source_end": end,
            }
            node = TextNode(id_=chunk_id, text=text, metadata=metadata)
            node.excluded_embed_metadata_keys = [
                key for key in metadata
                if key not in embed_keys or not metadata[key]
            ]
            node.excluded_llm_metadata_keys = list(metadata)
            nodes.append(node)
    return nodes


def _chunks_for(tokens: int) -> int:
    for upper, chunks in SIZE_BUCKETS:
        if upper is None or tokens <= upper:
            return chunks
    return 1


def _size_bucket_sections(content, source, markdown, splitter) -> list[TextNode]:
    """Group a document's sections into the number of chunks its size bucket calls for."""
    count = lambda text: len(get_tokenizer()(text))
    wanted = _chunks_for(count(content))
    if wanted == 1:
        return [TextNode(text=content, metadata={})]
    spans, cursor = [], 0
    for piece in splitter(markdown.get_nodes_from_documents([source])):  # sections; big ones split
        text = piece.get_content()
        if not text.strip():
            continue
        start = content.find(text, cursor)
        start = cursor if start < 0 else start
        spans.append((start, start + len(text), piece, count(text)))
        cursor = start + len(text)
    wanted = min(wanted, len(spans))
    # Cut points: the section edge nearest each k/wanted share of the document's tokens.
    total, running, edges = sum(t for *_, t in spans), 0, []
    for index, (*_, tokens) in enumerate(spans[:-1]):
        running += tokens
        edges.append((index + 1, running))
    cuts: list[int] = []
    for k in range(1, wanted):
        target = total * k / wanted
        best = min((e for e in edges if not cuts or e[0] > cuts[-1]), key=lambda e: abs(e[1] - target), default=None)
        if best is not None:
            cuts.append(best[0])
    groups, lo = [], 0
    for hi in [*cuts, len(spans)]:
        group = spans[lo:hi]
        if group:
            groups.append(TextNode(text=content[group[0][0]:group[-1][1]], metadata=dict(group[0][2].metadata or {})))
        lo = hi
    return groups


def embedding_text(node: TextNode) -> str:
    """The exact string LlamaIndex embeds for this node."""
    return node.get_content(metadata_mode=MetadataMode.EMBED)


def _heading(section: TextNode) -> str:
    """Ancestor headings (``header_path``) plus the section's own leading heading."""
    ancestors = [
        part for part in (section.metadata or {}).get("header_path", "").split("/") if part
    ]
    first_line = section.get_content().lstrip().split("\n", 1)[0].strip()
    if first_line.startswith("#"):
        own = first_line.lstrip("#").strip()
        if own:
            ancestors.append(own)
    return " > ".join(ancestors)
