window.ARCHITECTURE_DATA = {
  "generatedAt": "2026-10-14T07:31:57.382015+00:00",
  "summary": {
    "functions": 299,
    "connections": 359,
    "modules": 59,
    "signals": 63
  },
  "modules": [
    "app.adapters.ingestion",
    "app.agent.approval",
    "app.agent.graph",
    "app.agent.guardrail",
    "app.agent.model_node",
    "app.agent.model_routing",
    "app.agent.payment_response",
    "app.agent.payment_runs",
    "app.agent.routing",
    "app.agent.selection",
    "app.agent.service",
    "app.agent.state",
    "app.agent.tool_node",
    "app.authentication",
    "app.bootstrap",
    "app.config",
    "app.embeddings.factory",
    "app.embeddings.openai",
    "app.evaluation.assets",
    "app.evaluation.customer",
    "app.evaluation.judge",
    "app.evaluation.prompts",
    "app.evaluation.reporting",
    "app.evaluation.runner",
    "app.evaluation.runtime",
    "app.evaluation.scoring",
    "app.evaluation.simulator",
    "app.http_errors",
    "app.latency",
    "app.llm.base",
    "app.llm.errors",
    "app.llm.factory",
    "app.llm.langchain",
    "app.llm.openai",
    "app.llm.routing",
    "app.main",
    "app.repositories.authorization",
    "app.retrieval.access",
    "app.retrieval.budget",
    "app.retrieval.chain",
    "app.retrieval.chunking",
    "app.retrieval.dense",
    "app.retrieval.hierarchy",
    "app.retrieval.hierarchy_store",
    "app.retrieval.hybrid",
    "app.retrieval.loaders",
    "app.retrieval.pgvector_store",
    "app.retrieval.ranking",
    "app.retrieval.rerank",
    "app.retrieval.runtime",
    "app.retrieval.service",
    "app.schemas.authentication",
    "app.schemas.chat",
    "app.schemas.guardrail",
    "app.schemas.knowledge",
    "app.schemas.retrieval",
    "app.schemas.security",
    "app.tools.gateway",
    "app.tools.tau"
  ],
  "functions": [
    {
      "id": "app.adapters.ingestion:infer_knowledge_audience",
      "name": "infer_knowledge_audience",
      "qualname": "infer_knowledge_audience",
      "module": "app.adapters.ingestion",
      "file": "app/adapters/ingestion.py",
      "line": 45,
      "endLine": 61,
      "async": false,
      "params": [
        {
          "name": "title",
          "kind": "positional",
          "annotation": "str",
          "default": null
        },
        {
          "name": "content",
          "kind": "positional",
          "annotation": "str",
          "default": "\"\""
        }
      ],
      "returns": "tuple[KnowledgeAudience, str]",
      "doc": "Classify legacy TAU knowledge using conservative content heuristics.\n\nExplicit annotations on first-party documents take precedence. This\ninference exists for the vendored TAU corpus, which has no security\nmetadata. Ambiguous documents default to public only when they contain no\nknown internal marker; the tool policy performs an independent RBAC check.",
      "decorators": [],
      "callCount": 4,
      "costHints": [],
      "fingerprint": "e69d09de9521",
      "incoming": 1,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.adapters.ingestion:extract_tool_references",
      "name": "extract_tool_references",
      "qualname": "extract_tool_references",
      "module": "app.adapters.ingestion",
      "file": "app/adapters/ingestion.py",
      "line": 64,
      "endLine": 84,
      "async": false,
      "params": [
        {
          "name": "text",
          "kind": "positional",
          "annotation": "str",
          "default": null
        },
        {
          "name": "known_tools",
          "kind": "positional",
          "annotation": "Collection[str]",
          "default": null
        }
      ],
      "returns": "tuple[frozenset[str], frozenset[str]]",
      "doc": "Return mapped and unmapped tool identifiers referenced by knowledge.\n\nExact matches against the policy map cover both numbered and unnumbered\ntools. Numbered tool-like identifiers that have no policy are returned as\nunmapped so authorization can fail closed instead of treating the document\nas public knowledge.",
      "decorators": [],
      "callCount": 6,
      "costHints": [],
      "fingerprint": "638cc1bdace7",
      "incoming": 1,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.adapters.ingestion:infer_allowed_roles",
      "name": "infer_allowed_roles",
      "qualname": "infer_allowed_roles",
      "module": "app.adapters.ingestion",
      "file": "app/adapters/ingestion.py",
      "line": 87,
      "endLine": 130,
      "async": false,
      "params": [
        {
          "name": "document",
          "kind": "positional",
          "annotation": "KnowledgeDocument",
          "default": null
        },
        {
          "name": "audience",
          "kind": "positional",
          "annotation": "KnowledgeAudience",
          "default": null
        },
        {
          "name": "related_tools",
          "kind": "positional",
          "annotation": "frozenset[str]",
          "default": null
        },
        {
          "name": "unmapped_tools",
          "kind": "positional",
          "annotation": "frozenset[str]",
          "default": null
        },
        {
          "name": "policy",
          "kind": "positional",
          "annotation": "AuthorizationPolicySnapshot",
          "default": null
        }
      ],
      "returns": "frozenset[RoleCode]",
      "doc": "Compile final role metadata once while building the vector index.",
      "decorators": [],
      "callCount": 15,
      "costHints": [
        "network"
      ],
      "fingerprint": "cc1fc5f654b2",
      "incoming": 1,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.adapters.ingestion:to_langchain_document",
      "name": "to_langchain_document",
      "qualname": "to_langchain_document",
      "module": "app.adapters.ingestion",
      "file": "app/adapters/ingestion.py",
      "line": 133,
      "endLine": 182,
      "async": false,
      "params": [
        {
          "name": "document",
          "kind": "positional",
          "annotation": "KnowledgeDocument",
          "default": null
        },
        {
          "name": "policy",
          "kind": "positional",
          "annotation": "AuthorizationPolicySnapshot",
          "default": null
        },
        {
          "name": "semantic_metadata",
          "kind": "positional",
          "annotation": "KnowledgeMetadata | None",
          "default": "None"
        }
      ],
      "returns": "Document",
      "doc": "",
      "decorators": [],
      "callCount": 10,
      "costHints": [
        "model"
      ],
      "fingerprint": "2160cdbd0052",
      "incoming": 2,
      "outgoing": 3,
      "fanOutUnique": 3
    },
    {
      "id": "app.adapters.ingestion:to_langchain_chunks",
      "name": "to_langchain_chunks",
      "qualname": "to_langchain_chunks",
      "module": "app.adapters.ingestion",
      "file": "app/adapters/ingestion.py",
      "line": 185,
      "endLine": 227,
      "async": false,
      "params": [
        {
          "name": "document",
          "kind": "positional",
          "annotation": "KnowledgeDocument",
          "default": null
        },
        {
          "name": "policy",
          "kind": "positional",
          "annotation": "AuthorizationPolicySnapshot",
          "default": null
        },
        {
          "name": "chunker",
          "kind": "positional",
          "annotation": "SentenceChunker",
          "default": null
        },
        {
          "name": "semantic_metadata",
          "kind": "positional",
          "annotation": "KnowledgeMetadata | None",
          "default": "None"
        }
      ],
      "returns": "list[Document]",
      "doc": "Classify a complete source document before splitting it into chunks.",
      "decorators": [],
      "callCount": 10,
      "costHints": [
        "model"
      ],
      "fingerprint": "d87bdc9deccc",
      "incoming": 1,
      "outgoing": 4,
      "fanOutUnique": 4
    },
    {
      "id": "app.adapters.ingestion:_section_semantics",
      "name": "_section_semantics",
      "qualname": "_section_semantics",
      "module": "app.adapters.ingestion",
      "file": "app/adapters/ingestion.py",
      "line": 248,
      "endLine": 257,
      "async": false,
      "params": [
        {
          "name": "heading_path",
          "kind": "positional",
          "annotation": "tuple[str, ...]",
          "default": null
        },
        {
          "name": "document",
          "kind": "positional",
          "annotation": "KnowledgeDocument",
          "default": null
        }
      ],
      "returns": "tuple[str, tuple[str, ...]]",
      "doc": "",
      "decorators": [],
      "callCount": 7,
      "costHints": [],
      "fingerprint": "3a4a4632952c",
      "incoming": 1,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.adapters.ingestion:_suggest_hierarchy",
      "name": "_suggest_hierarchy",
      "qualname": "_suggest_hierarchy",
      "module": "app.adapters.ingestion",
      "file": "app/adapters/ingestion.py",
      "line": 260,
      "endLine": 311,
      "async": false,
      "params": [
        {
          "name": "document",
          "kind": "positional",
          "annotation": "KnowledgeDocument",
          "default": null
        },
        {
          "name": "metadata",
          "kind": "positional",
          "annotation": "KnowledgeMetadata | None",
          "default": null
        }
      ],
      "returns": "dict",
      "doc": "",
      "decorators": [],
      "callCount": 8,
      "costHints": [],
      "fingerprint": "0ec923b5eb29",
      "incoming": 2,
      "outgoing": 5,
      "fanOutUnique": 1
    },
    {
      "id": "app.adapters.ingestion:_normalized_slug",
      "name": "_normalized_slug",
      "qualname": "_normalized_slug",
      "module": "app.adapters.ingestion",
      "file": "app/adapters/ingestion.py",
      "line": 314,
      "endLine": 316,
      "async": false,
      "params": [
        {
          "name": "value",
          "kind": "positional",
          "annotation": "str",
          "default": null
        }
      ],
      "returns": "str",
      "doc": "",
      "decorators": [],
      "callCount": 3,
      "costHints": [],
      "fingerprint": "06b77f22c8e2",
      "incoming": 5,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.adapters.ingestion:_embedding_prefix",
      "name": "_embedding_prefix",
      "qualname": "_embedding_prefix",
      "module": "app.adapters.ingestion",
      "file": "app/adapters/ingestion.py",
      "line": 319,
      "endLine": 340,
      "async": false,
      "params": [
        {
          "name": "metadata",
          "kind": "positional",
          "annotation": "dict",
          "default": null
        },
        {
          "name": "title",
          "kind": "positional",
          "annotation": "str",
          "default": null
        },
        {
          "name": "heading_path",
          "kind": "positional",
          "annotation": "tuple[str, ...]",
          "default": null
        }
      ],
      "returns": "str",
      "doc": "",
      "decorators": [],
      "callCount": 22,
      "costHints": [
        "network"
      ],
      "fingerprint": "ab3a30ac74cb",
      "incoming": 1,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.adapters.ingestion:_to_structured_chunks",
      "name": "_to_structured_chunks",
      "qualname": "_to_structured_chunks",
      "module": "app.adapters.ingestion",
      "file": "app/adapters/ingestion.py",
      "line": 343,
      "endLine": 406,
      "async": false,
      "params": [
        {
          "name": "document",
          "kind": "positional",
          "annotation": "KnowledgeDocument",
          "default": null
        },
        {
          "name": "classified_document",
          "kind": "positional",
          "annotation": "Document",
          "default": null
        },
        {
          "name": "chunker",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "semantic_metadata",
          "kind": "positional",
          "annotation": "KnowledgeMetadata | None",
          "default": null
        }
      ],
      "returns": "list[Document]",
      "doc": "",
      "decorators": [],
      "callCount": 23,
      "costHints": [
        "model",
        "network"
      ],
      "fingerprint": "7609c40f29b2",
      "incoming": 1,
      "outgoing": 5,
      "fanOutUnique": 5
    },
    {
      "id": "app.agent.approval:PaymentApprovalNode.__init__",
      "name": "__init__",
      "qualname": "PaymentApprovalNode.__init__",
      "module": "app.agent.approval",
      "file": "app/agent/approval.py",
      "line": 22,
      "endLine": 26,
      "async": false,
      "params": [
        {
          "name": "gateway",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "threshold",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 4,
      "costHints": [],
      "fingerprint": "ea65e20dcd8e",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.agent.approval:PaymentApprovalNode.__call__",
      "name": "__call__",
      "qualname": "PaymentApprovalNode.__call__",
      "module": "app.agent.approval",
      "file": "app/agent/approval.py",
      "line": 28,
      "endLine": 108,
      "async": false,
      "params": [
        {
          "name": "state",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "runtime",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 22,
      "costHints": [
        "network"
      ],
      "fingerprint": "a170c8015a40",
      "incoming": 0,
      "outgoing": 2,
      "fanOutUnique": 2
    },
    {
      "id": "app.agent.graph:build_agent_graph",
      "name": "build_agent_graph",
      "qualname": "build_agent_graph",
      "module": "app.agent.graph",
      "file": "app/agent/graph.py",
      "line": 14,
      "endLine": 62,
      "async": false,
      "params": [
        {
          "name": "model",
          "kind": "keyword-only",
          "annotation": "ChatModelAdapter",
          "default": null
        },
        {
          "name": "gateway",
          "kind": "keyword-only",
          "annotation": "ToolExecutionGateway",
          "default": null
        },
        {
          "name": "max_model_calls",
          "kind": "keyword-only",
          "annotation": "int",
          "default": null
        },
        {
          "name": "max_tool_calls",
          "kind": "keyword-only",
          "annotation": "int",
          "default": null
        },
        {
          "name": "system_prompt",
          "kind": "keyword-only",
          "annotation": "str",
          "default": "DEFAULT_SYSTEM_PROMPT"
        },
        {
          "name": "checkpointer",
          "kind": "keyword-only",
          "annotation": "Any",
          "default": "None"
        },
        {
          "name": "payment_review_threshold",
          "kind": "keyword-only",
          "annotation": "str",
          "default": "\"1000\""
        }
      ],
      "returns": "Any",
      "doc": "Wire and compile the model/tool loop.",
      "decorators": [],
      "callCount": 18,
      "costHints": [
        "database",
        "model"
      ],
      "fingerprint": "e11a31575158",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.agent.guardrail:guard_allows",
      "name": "guard_allows",
      "qualname": "guard_allows",
      "module": "app.agent.guardrail",
      "file": "app/agent/guardrail.py",
      "line": 138,
      "endLine": 143,
      "async": false,
      "params": [
        {
          "name": "decision",
          "kind": "positional",
          "annotation": "DomainDecision",
          "default": null
        }
      ],
      "returns": "bool",
      "doc": "",
      "decorators": [],
      "callCount": 0,
      "costHints": [],
      "fingerprint": "33c653754eba",
      "incoming": 1,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.agent.guardrail:_uncertain_decision",
      "name": "_uncertain_decision",
      "qualname": "_uncertain_decision",
      "module": "app.agent.guardrail",
      "file": "app/agent/guardrail.py",
      "line": 146,
      "endLine": 151,
      "async": false,
      "params": [],
      "returns": "DomainDecision",
      "doc": "",
      "decorators": [],
      "callCount": 1,
      "costHints": [],
      "fingerprint": "090c58da0749",
      "incoming": 1,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.agent.guardrail:_guard_payload",
      "name": "_guard_payload",
      "qualname": "_guard_payload",
      "module": "app.agent.guardrail",
      "file": "app/agent/guardrail.py",
      "line": 154,
      "endLine": 170,
      "async": false,
      "params": [
        {
          "name": "request",
          "kind": "positional",
          "annotation": "ChatRequest",
          "default": null
        }
      ],
      "returns": "str",
      "doc": "",
      "decorators": [],
      "callCount": 5,
      "costHints": [],
      "fingerprint": "4213e63e4568",
      "incoming": 1,
      "outgoing": 2,
      "fanOutUnique": 1
    },
    {
      "id": "app.agent.guardrail:_bounded",
      "name": "_bounded",
      "qualname": "_bounded",
      "module": "app.agent.guardrail",
      "file": "app/agent/guardrail.py",
      "line": 173,
      "endLine": 177,
      "async": false,
      "params": [
        {
          "name": "value",
          "kind": "positional",
          "annotation": "str",
          "default": null
        },
        {
          "name": "limit",
          "kind": "positional",
          "annotation": "int",
          "default": null
        }
      ],
      "returns": "str",
      "doc": "",
      "decorators": [],
      "callCount": 1,
      "costHints": [],
      "fingerprint": "81da1bf1bfa2",
      "incoming": 2,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.agent.guardrail:ScopeGuard.evaluate",
      "name": "evaluate",
      "qualname": "ScopeGuard.evaluate",
      "module": "app.agent.guardrail",
      "file": "app/agent/guardrail.py",
      "line": 89,
      "endLine": 89,
      "async": false,
      "params": [
        {
          "name": "request",
          "kind": "positional",
          "annotation": "ChatRequest",
          "default": null
        }
      ],
      "returns": "GuardRun",
      "doc": "",
      "decorators": [],
      "callCount": 0,
      "costHints": [],
      "fingerprint": "18266155724e",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.agent.guardrail:ModelScopeGuard.__init__",
      "name": "__init__",
      "qualname": "ModelScopeGuard.__init__",
      "module": "app.agent.guardrail",
      "file": "app/agent/guardrail.py",
      "line": 95,
      "endLine": 96,
      "async": false,
      "params": [
        {
          "name": "model",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "None",
      "doc": "",
      "decorators": [],
      "callCount": 1,
      "costHints": [
        "model"
      ],
      "fingerprint": "3e6a560bae7d",
      "incoming": 0,
      "outgoing": 1,
      "fanOutUnique": 1
    },
    {
      "id": "app.agent.guardrail:ModelScopeGuard.evaluate",
      "name": "evaluate",
      "qualname": "ModelScopeGuard.evaluate",
      "module": "app.agent.guardrail",
      "file": "app/agent/guardrail.py",
      "line": 98,
      "endLine": 135,
      "async": false,
      "params": [
        {
          "name": "request",
          "kind": "positional",
          "annotation": "ChatRequest",
          "default": null
        }
      ],
      "returns": "GuardRun",
      "doc": "",
      "decorators": [],
      "callCount": 20,
      "costHints": [
        "model"
      ],
      "fingerprint": "37802b5d51fd",
      "incoming": 0,
      "outgoing": 8,
      "fanOutUnique": 5
    },
    {
      "id": "app.agent.guardrail:AllowAllScopeGuard.evaluate",
      "name": "evaluate",
      "qualname": "AllowAllScopeGuard.evaluate",
      "module": "app.agent.guardrail",
      "file": "app/agent/guardrail.py",
      "line": 183,
      "endLine": 192,
      "async": false,
      "params": [
        {
          "name": "request",
          "kind": "positional",
          "annotation": "ChatRequest",
          "default": null
        }
      ],
      "returns": "GuardRun",
      "doc": "",
      "decorators": [],
      "callCount": 2,
      "costHints": [],
      "fingerprint": "ec27bc96ec1e",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.agent.model_node:_model_tool_schema",
      "name": "_model_tool_schema",
      "qualname": "_model_tool_schema",
      "module": "app.agent.model_node",
      "file": "app/agent/model_node.py",
      "line": 204,
      "endLine": 226,
      "async": false,
      "params": [
        {
          "name": "name",
          "kind": "positional",
          "annotation": "str",
          "default": null
        },
        {
          "name": "registration",
          "kind": "positional",
          "annotation": "RegisteredTool",
          "default": null
        },
        {
          "name": "hide_user_id",
          "kind": "keyword-only",
          "annotation": "bool",
          "default": null
        }
      ],
      "returns": "dict[str, Any]",
      "doc": "Convert one registered Python tool into a portable function schema.",
      "decorators": [],
      "callCount": 5,
      "costHints": [
        "model",
        "network"
      ],
      "fingerprint": "6d44699e4dbe",
      "incoming": 2,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.agent.model_node:CallModelNode.__init__",
      "name": "__init__",
      "qualname": "CallModelNode.__init__",
      "module": "app.agent.model_node",
      "file": "app/agent/model_node.py",
      "line": 27,
      "endLine": 38,
      "async": false,
      "params": [
        {
          "name": "model",
          "kind": "keyword-only",
          "annotation": "ChatModelAdapter",
          "default": null
        },
        {
          "name": "gateway",
          "kind": "keyword-only",
          "annotation": "ToolExecutionGateway",
          "default": null
        },
        {
          "name": "max_calls",
          "kind": "keyword-only",
          "annotation": "int",
          "default": null
        },
        {
          "name": "system_prompt",
          "kind": "keyword-only",
          "annotation": "str",
          "default": null
        }
      ],
      "returns": "None",
      "doc": "",
      "decorators": [],
      "callCount": 1,
      "costHints": [
        "model"
      ],
      "fingerprint": "82a319ea18c3",
      "incoming": 0,
      "outgoing": 1,
      "fanOutUnique": 1
    },
    {
      "id": "app.agent.model_node:CallModelNode.__call__",
      "name": "__call__",
      "qualname": "CallModelNode.__call__",
      "module": "app.agent.model_node",
      "file": "app/agent/model_node.py",
      "line": 40,
      "endLine": 179,
      "async": false,
      "params": [
        {
          "name": "state",
          "kind": "positional",
          "annotation": "AgentGraphState",
          "default": null
        },
        {
          "name": "runtime",
          "kind": "positional",
          "annotation": "Runtime[AgentInvocationContext]",
          "default": null
        }
      ],
      "returns": "dict[str, Any]",
      "doc": "Return one model response, or an `unable` response at the call limit.",
      "decorators": [],
      "callCount": 39,
      "costHints": [
        "model",
        "network"
      ],
      "fingerprint": "1b28ecb332a5",
      "incoming": 0,
      "outgoing": 14,
      "fanOutUnique": 7
    },
    {
      "id": "app.agent.model_node:CallModelNode._authorized_tool_schemas",
      "name": "_authorized_tool_schemas",
      "qualname": "CallModelNode._authorized_tool_schemas",
      "module": "app.agent.model_node",
      "file": "app/agent/model_node.py",
      "line": 181,
      "endLine": 201,
      "async": false,
      "params": [
        {
          "name": "context",
          "kind": "positional",
          "annotation": "AgentInvocationContext",
          "default": null
        },
        {
          "name": "state",
          "kind": "positional",
          "annotation": "AgentGraphState",
          "default": null
        }
      ],
      "returns": "list[dict[str, Any]]",
      "doc": "",
      "decorators": [],
      "callCount": 4,
      "costHints": [
        "model"
      ],
      "fingerprint": "2004f3a4c6d5",
      "incoming": 1,
      "outgoing": 3,
      "fanOutUnique": 3
    },
    {
      "id": "app.agent.model_routing:selected_model",
      "name": "selected_model",
      "qualname": "selected_model",
      "module": "app.agent.model_routing",
      "file": "app/agent/model_routing.py",
      "line": 60,
      "endLine": 67,
      "async": false,
      "params": [
        {
          "name": "model",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "state",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 3,
      "costHints": [
        "network"
      ],
      "fingerprint": "aec988ebb6c5",
      "incoming": 1,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.agent.model_routing:escalate_route",
      "name": "escalate_route",
      "qualname": "escalate_route",
      "module": "app.agent.model_routing",
      "file": "app/agent/model_routing.py",
      "line": 70,
      "endLine": 82,
      "async": false,
      "params": [
        {
          "name": "model",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "state",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "reason",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 3,
      "costHints": [
        "network"
      ],
      "fingerprint": "e1d97fa80b95",
      "incoming": 8,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.agent.model_routing:RoutingModels.provider",
      "name": "provider",
      "qualname": "RoutingModels.provider",
      "module": "app.agent.model_routing",
      "file": "app/agent/model_routing.py",
      "line": 46,
      "endLine": 47,
      "async": false,
      "params": [],
      "returns": "Any",
      "doc": "",
      "decorators": [
        "property"
      ],
      "callCount": 0,
      "costHints": [],
      "fingerprint": "2d1bcc62f7be",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.agent.model_routing:RoutingModels.model_name",
      "name": "model_name",
      "qualname": "RoutingModels.model_name",
      "module": "app.agent.model_routing",
      "file": "app/agent/model_routing.py",
      "line": 50,
      "endLine": 51,
      "async": false,
      "params": [],
      "returns": "Any",
      "doc": "",
      "decorators": [
        "property"
      ],
      "callCount": 0,
      "costHints": [],
      "fingerprint": "85607733bd28",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.agent.model_routing:RoutingModels.invoke",
      "name": "invoke",
      "qualname": "RoutingModels.invoke",
      "module": "app.agent.model_routing",
      "file": "app/agent/model_routing.py",
      "line": 53,
      "endLine": 54,
      "async": false,
      "params": [
        {
          "name": "messages",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "tools",
          "kind": "keyword-only",
          "annotation": "Any",
          "default": "None"
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 1,
      "costHints": [
        "model"
      ],
      "fingerprint": "a26dbd58f5d4",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.agent.model_routing:RoutingModels.invoke_structured",
      "name": "invoke_structured",
      "qualname": "RoutingModels.invoke_structured",
      "module": "app.agent.model_routing",
      "file": "app/agent/model_routing.py",
      "line": 56,
      "endLine": 57,
      "async": false,
      "params": [
        {
          "name": "messages",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "schema",
          "kind": "keyword-only",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 1,
      "costHints": [
        "model"
      ],
      "fingerprint": "4de2e0f16c7c",
      "incoming": 1,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.agent.model_routing:RouteTaskNode.__init__",
      "name": "__init__",
      "qualname": "RouteTaskNode.__init__",
      "module": "app.agent.model_routing",
      "file": "app/agent/model_routing.py",
      "line": 88,
      "endLine": 89,
      "async": false,
      "params": [
        {
          "name": "model",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "max_model_calls",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 0,
      "costHints": [],
      "fingerprint": "8dd51af3b426",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.agent.model_routing:RouteTaskNode.__call__",
      "name": "__call__",
      "qualname": "RouteTaskNode.__call__",
      "module": "app.agent.model_routing",
      "file": "app/agent/model_routing.py",
      "line": 91,
      "endLine": 169,
      "async": false,
      "params": [
        {
          "name": "state",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "runtime",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 35,
      "costHints": [
        "model",
        "network"
      ],
      "fingerprint": "0824be336eef",
      "incoming": 0,
      "outgoing": 12,
      "fanOutUnique": 6
    },
    {
      "id": "app.agent.model_routing:RouteTaskNode._decision",
      "name": "_decision",
      "qualname": "RouteTaskNode._decision",
      "module": "app.agent.model_routing",
      "file": "app/agent/model_routing.py",
      "line": 171,
      "endLine": 180,
      "async": false,
      "params": [
        {
          "name": "tier",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "reason",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "source",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "assessment",
          "kind": "positional",
          "annotation": "Any",
          "default": "None"
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 0,
      "costHints": [],
      "fingerprint": "56cb816b5065",
      "incoming": 5,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.agent.model_routing:RouteTaskNode._usage",
      "name": "_usage",
      "qualname": "RouteTaskNode._usage",
      "module": "app.agent.model_routing",
      "file": "app/agent/model_routing.py",
      "line": 183,
      "endLine": 191,
      "async": false,
      "params": [
        {
          "name": "result",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "started",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [
        "staticmethod"
      ],
      "callCount": 1,
      "costHints": [],
      "fingerprint": "71cb8dcf60a9",
      "incoming": 2,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.agent.payment_response:build_payment_response",
      "name": "build_payment_response",
      "qualname": "build_payment_response",
      "module": "app.agent.payment_response",
      "file": "app/agent/payment_response.py",
      "line": 10,
      "endLine": 66,
      "async": false,
      "params": [
        {
          "name": "result",
          "kind": "positional",
          "annotation": "dict[str, Any]",
          "default": null
        },
        {
          "name": "run_id",
          "kind": "positional",
          "annotation": "str",
          "default": null
        }
      ],
      "returns": "ChatResponse | None",
      "doc": "Translate an interrupted or finished payment graph into one API response.\n\nReturn None for ordinary chat runs that did not attempt a payment.",
      "decorators": [],
      "callCount": 18,
      "costHints": [
        "network"
      ],
      "fingerprint": "b48cb9d2cd25",
      "incoming": 2,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.agent.payment_runs:PaymentRun.owner",
      "name": "owner",
      "qualname": "PaymentRun.owner",
      "module": "app.agent.payment_runs",
      "file": "app/agent/payment_runs.py",
      "line": 27,
      "endLine": 28,
      "async": false,
      "params": [],
      "returns": "Any",
      "doc": "",
      "decorators": [
        "property"
      ],
      "callCount": 0,
      "costHints": [],
      "fingerprint": "34a44a87a2b5",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.agent.payment_runs:PaymentRuns.__init__",
      "name": "__init__",
      "qualname": "PaymentRuns.__init__",
      "module": "app.agent.payment_runs",
      "file": "app/agent/payment_runs.py",
      "line": 32,
      "endLine": 35,
      "async": false,
      "params": [
        {
          "name": "graph",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 1,
      "costHints": [],
      "fingerprint": "e097a296c67b",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.agent.payment_runs:PaymentRuns.prune",
      "name": "prune",
      "qualname": "PaymentRuns.prune",
      "module": "app.agent.payment_runs",
      "file": "app/agent/payment_runs.py",
      "line": 37,
      "endLine": 42,
      "async": false,
      "params": [],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 4,
      "costHints": [],
      "fingerprint": "b6778043d0eb",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.agent.payment_runs:PaymentRuns.save",
      "name": "save",
      "qualname": "PaymentRuns.save",
      "module": "app.agent.payment_runs",
      "file": "app/agent/payment_runs.py",
      "line": 44,
      "endLine": 53,
      "async": false,
      "params": [
        {
          "name": "run_id",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "context",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "config",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "response",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "result",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 3,
      "costHints": [],
      "fingerprint": "dd8e132bb727",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.agent.payment_runs:PaymentRuns._get",
      "name": "_get",
      "qualname": "PaymentRuns._get",
      "module": "app.agent.payment_runs",
      "file": "app/agent/payment_runs.py",
      "line": 55,
      "endLine": 63,
      "async": false,
      "params": [
        {
          "name": "run_id",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "actor",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 4,
      "costHints": [
        "network"
      ],
      "fingerprint": "72448cc2491e",
      "incoming": 2,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.agent.payment_runs:PaymentRuns.status",
      "name": "status",
      "qualname": "PaymentRuns.status",
      "module": "app.agent.payment_runs",
      "file": "app/agent/payment_runs.py",
      "line": 65,
      "endLine": 67,
      "async": false,
      "params": [
        {
          "name": "run_id",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "actor",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 1,
      "costHints": [
        "network"
      ],
      "fingerprint": "2f4d5e60af5c",
      "incoming": 1,
      "outgoing": 1,
      "fanOutUnique": 1
    },
    {
      "id": "app.agent.payment_runs:PaymentRuns.list_requests",
      "name": "list_requests",
      "qualname": "PaymentRuns.list_requests",
      "module": "app.agent.payment_runs",
      "file": "app/agent/payment_runs.py",
      "line": 69,
      "endLine": 84,
      "async": false,
      "params": [
        {
          "name": "actor",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "review",
          "kind": "keyword-only",
          "annotation": "Any",
          "default": "False"
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 4,
      "costHints": [
        "network"
      ],
      "fingerprint": "6496c25c961e",
      "incoming": 2,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.agent.payment_runs:PaymentRuns.decide",
      "name": "decide",
      "qualname": "PaymentRuns.decide",
      "module": "app.agent.payment_runs",
      "file": "app/agent/payment_runs.py",
      "line": 86,
      "endLine": 137,
      "async": false,
      "params": [
        {
          "name": "run_id",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "decision",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "actor",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "resolve_principal",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 15,
      "costHints": [
        "model",
        "network"
      ],
      "fingerprint": "09758ff4b028",
      "incoming": 0,
      "outgoing": 2,
      "fanOutUnique": 2
    },
    {
      "id": "app.agent.routing:ModelResponseRouter.__init__",
      "name": "__init__",
      "qualname": "ModelResponseRouter.__init__",
      "module": "app.agent.routing",
      "file": "app/agent/routing.py",
      "line": 16,
      "endLine": 17,
      "async": false,
      "params": [
        {
          "name": "max_tool_calls",
          "kind": "positional",
          "annotation": "int",
          "default": null
        }
      ],
      "returns": "None",
      "doc": "",
      "decorators": [],
      "callCount": 0,
      "costHints": [],
      "fingerprint": "c3f50455d0f3",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.agent.routing:ModelResponseRouter.__call__",
      "name": "__call__",
      "qualname": "ModelResponseRouter.__call__",
      "module": "app.agent.routing",
      "file": "app/agent/routing.py",
      "line": 19,
      "endLine": 35,
      "async": false,
      "params": [
        {
          "name": "state",
          "kind": "positional",
          "annotation": "AgentGraphState",
          "default": null
        }
      ],
      "returns": "Literal[\"execute_tools\", \"tool_limit\", \"call_model\", \"__end__\"]",
      "doc": "Inspect only the latest model response; this function executes nothing.",
      "decorators": [],
      "callCount": 5,
      "costHints": [
        "network"
      ],
      "fingerprint": "857374ec44c5",
      "incoming": 0,
      "outgoing": 2,
      "fanOutUnique": 1
    },
    {
      "id": "app.agent.selection:selection_schema",
      "name": "selection_schema",
      "qualname": "selection_schema",
      "module": "app.agent.selection",
      "file": "app/agent/selection.py",
      "line": 29,
      "endLine": 44,
      "async": false,
      "params": [
        {
          "name": "task_limit",
          "kind": "positional",
          "annotation": "int",
          "default": null
        }
      ],
      "returns": "dict[str, Any]",
      "doc": "",
      "decorators": [],
      "callCount": 3,
      "costHints": [
        "model"
      ],
      "fingerprint": "34a6df9d831a",
      "incoming": 1,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.agent.service:_to_langchain_messages",
      "name": "_to_langchain_messages",
      "qualname": "_to_langchain_messages",
      "module": "app.agent.service",
      "file": "app/agent/service.py",
      "line": 296,
      "endLine": 303,
      "async": false,
      "params": [
        {
          "name": "request",
          "kind": "positional",
          "annotation": "ChatRequest",
          "default": null
        }
      ],
      "returns": "list",
      "doc": "",
      "decorators": [],
      "callCount": 4,
      "costHints": [],
      "fingerprint": "8437c7dadd22",
      "incoming": 1,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.agent.service:_last_assistant_text",
      "name": "_last_assistant_text",
      "qualname": "_last_assistant_text",
      "module": "app.agent.service",
      "file": "app/agent/service.py",
      "line": 306,
      "endLine": 312,
      "async": false,
      "params": [
        {
          "name": "messages",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "str",
      "doc": "",
      "decorators": [],
      "callCount": 4,
      "costHints": [],
      "fingerprint": "14c696c851ce",
      "incoming": 1,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.agent.service:_sanitize_output",
      "name": "_sanitize_output",
      "qualname": "_sanitize_output",
      "module": "app.agent.service",
      "file": "app/agent/service.py",
      "line": 322,
      "endLine": 326,
      "async": false,
      "params": [
        {
          "name": "message",
          "kind": "positional",
          "annotation": "str",
          "default": null
        }
      ],
      "returns": "tuple[str, bool]",
      "doc": "Block code-formatted output and mask known internal resource references.",
      "decorators": [],
      "callCount": 1,
      "costHints": [],
      "fingerprint": "78a1d3cadd6c",
      "incoming": 1,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.agent.service:AgentService.__init__",
      "name": "__init__",
      "qualname": "AgentService.__init__",
      "module": "app.agent.service",
      "file": "app/agent/service.py",
      "line": 54,
      "endLine": 101,
      "async": false,
      "params": [
        {
          "name": "model",
          "kind": "keyword-only",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "gateway",
          "kind": "keyword-only",
          "annotation": "ToolExecutionGateway",
          "default": null
        },
        {
          "name": "scope_guard",
          "kind": "keyword-only",
          "annotation": "ScopeGuard",
          "default": null
        },
        {
          "name": "max_model_calls",
          "kind": "keyword-only",
          "annotation": "int",
          "default": "8"
        },
        {
          "name": "max_tool_calls",
          "kind": "keyword-only",
          "annotation": "int",
          "default": "12"
        },
        {
          "name": "max_bound_tools",
          "kind": "keyword-only",
          "annotation": "int",
          "default": "8"
        },
        {
          "name": "retrieval_search_budget",
          "kind": "keyword-only",
          "annotation": "int",
          "default": "12"
        },
        {
          "name": "system_prompt",
          "kind": "keyword-only",
          "annotation": "str | None",
          "default": "None"
        },
        {
          "name": "payment_review_threshold",
          "kind": "keyword-only",
          "annotation": "str",
          "default": "\"1000\""
        },
        {
          "name": "graph_builder",
          "kind": "keyword-only",
          "annotation": "Callable",
          "default": "build_agent_graph"
        }
      ],
      "returns": "None",
      "doc": "",
      "decorators": [],
      "callCount": 8,
      "costHints": [
        "model"
      ],
      "fingerprint": "bc33c2dc1000",
      "incoming": 0,
      "outgoing": 3,
      "fanOutUnique": 3
    },
    {
      "id": "app.agent.service:AgentService.run",
      "name": "run",
      "qualname": "AgentService.run",
      "module": "app.agent.service",
      "file": "app/agent/service.py",
      "line": 103,
      "endLine": 108,
      "async": false,
      "params": [
        {
          "name": "request",
          "kind": "positional",
          "annotation": "ChatRequest",
          "default": null
        },
        {
          "name": "auth_context",
          "kind": "positional",
          "annotation": "AuthContext",
          "default": null
        }
      ],
      "returns": "AgentRun",
      "doc": "",
      "decorators": [],
      "callCount": 3,
      "costHints": [],
      "fingerprint": "526aa598ed36",
      "incoming": 0,
      "outgoing": 3,
      "fanOutUnique": 3
    },
    {
      "id": "app.agent.service:AgentService._run",
      "name": "_run",
      "qualname": "AgentService._run",
      "module": "app.agent.service",
      "file": "app/agent/service.py",
      "line": 110,
      "endLine": 286,
      "async": false,
      "params": [
        {
          "name": "request",
          "kind": "positional",
          "annotation": "ChatRequest",
          "default": null
        },
        {
          "name": "auth_context",
          "kind": "positional",
          "annotation": "AuthContext",
          "default": null
        }
      ],
      "returns": "AgentRun",
      "doc": "",
      "decorators": [],
      "callCount": 63,
      "costHints": [
        "model",
        "network"
      ],
      "fingerprint": "8fcfeb8fcf5b",
      "incoming": 1,
      "outgoing": 14,
      "fanOutUnique": 10
    },
    {
      "id": "app.agent.service:AgentService._graph_input",
      "name": "_graph_input",
      "qualname": "AgentService._graph_input",
      "module": "app.agent.service",
      "file": "app/agent/service.py",
      "line": 288,
      "endLine": 290,
      "async": false,
      "params": [
        {
          "name": "request",
          "kind": "positional",
          "annotation": "ChatRequest",
          "default": null
        }
      ],
      "returns": "dict",
      "doc": "Allow a separate architecture to supply its own execution state.",
      "decorators": [],
      "callCount": 2,
      "costHints": [],
      "fingerprint": "4d2251a4578d",
      "incoming": 1,
      "outgoing": 2,
      "fanOutUnique": 2
    },
    {
      "id": "app.agent.service:AgentService._recursion_limit",
      "name": "_recursion_limit",
      "qualname": "AgentService._recursion_limit",
      "module": "app.agent.service",
      "file": "app/agent/service.py",
      "line": 292,
      "endLine": 293,
      "async": false,
      "params": [],
      "returns": "int",
      "doc": "",
      "decorators": [],
      "callCount": 0,
      "costHints": [],
      "fingerprint": "896168835efa",
      "incoming": 1,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.agent.state:_merge_sources",
      "name": "_merge_sources",
      "qualname": "_merge_sources",
      "module": "app.agent.state",
      "file": "app/agent/state.py",
      "line": 14,
      "endLine": 24,
      "async": false,
      "params": [
        {
          "name": "current",
          "kind": "positional",
          "annotation": "list[KnowledgeReference]",
          "default": null
        },
        {
          "name": "new",
          "kind": "positional",
          "annotation": "list[KnowledgeReference]",
          "default": null
        }
      ],
      "returns": "list[KnowledgeReference]",
      "doc": "",
      "decorators": [],
      "callCount": 3,
      "costHints": [],
      "fingerprint": "61e9c6977d6d",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.agent.state:_merge_evidence",
      "name": "_merge_evidence",
      "qualname": "_merge_evidence",
      "module": "app.agent.state",
      "file": "app/agent/state.py",
      "line": 27,
      "endLine": 36,
      "async": false,
      "params": [
        {
          "name": "current",
          "kind": "positional",
          "annotation": "list[KnowledgeEvidence]",
          "default": null
        },
        {
          "name": "new",
          "kind": "positional",
          "annotation": "list[KnowledgeEvidence]",
          "default": null
        }
      ],
      "returns": "list[KnowledgeEvidence]",
      "doc": "",
      "decorators": [],
      "callCount": 3,
      "costHints": [],
      "fingerprint": "7320db3040aa",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.agent.state:_merge_comparison_cells",
      "name": "_merge_comparison_cells",
      "qualname": "_merge_comparison_cells",
      "module": "app.agent.state",
      "file": "app/agent/state.py",
      "line": 39,
      "endLine": 50,
      "async": false,
      "params": [
        {
          "name": "current",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "new",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 6,
      "costHints": [
        "model",
        "network"
      ],
      "fingerprint": "53cb9c8f33e4",
      "incoming": 1,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.agent.state:create_graph_input",
      "name": "create_graph_input",
      "qualname": "create_graph_input",
      "module": "app.agent.state",
      "file": "app/agent/state.py",
      "line": 91,
      "endLine": 114,
      "async": false,
      "params": [
        {
          "name": "messages",
          "kind": "positional",
          "annotation": "list[BaseMessage]",
          "default": null
        }
      ],
      "returns": "AgentGraphState",
      "doc": "Create the initial state passed to the first graph node.",
      "decorators": [],
      "callCount": 0,
      "costHints": [],
      "fingerprint": "a155b6ae9174",
      "incoming": 1,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.agent.tool_node:requested_calls",
      "name": "requested_calls",
      "qualname": "requested_calls",
      "module": "app.agent.tool_node",
      "file": "app/agent/tool_node.py",
      "line": 28,
      "endLine": 41,
      "async": false,
      "params": [
        {
          "name": "response",
          "kind": "positional",
          "annotation": "AIMessage",
          "default": null
        }
      ],
      "returns": "list[dict[str, Any]]",
      "doc": "Include malformed calls so they receive feedback and consume budget.",
      "decorators": [],
      "callCount": 4,
      "costHints": [
        "network"
      ],
      "fingerprint": "86d6726fe36b",
      "incoming": 8,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.agent.tool_node:selection_event",
      "name": "selection_event",
      "qualname": "selection_event",
      "module": "app.agent.tool_node",
      "file": "app/agent/tool_node.py",
      "line": 44,
      "endLine": 57,
      "async": false,
      "params": [
        {
          "name": "call",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "state",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "active_names",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "error",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "latency",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "ToolSelectionEvent",
      "doc": "",
      "decorators": [],
      "callCount": 6,
      "costHints": [
        "network"
      ],
      "fingerprint": "95c8854e4fba",
      "incoming": 2,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.agent.tool_node:tool_limit_response",
      "name": "tool_limit_response",
      "qualname": "tool_limit_response",
      "module": "app.agent.tool_node",
      "file": "app/agent/tool_node.py",
      "line": 269,
      "endLine": 300,
      "async": false,
      "params": [
        {
          "name": "state",
          "kind": "positional",
          "annotation": "AgentGraphState",
          "default": null
        }
      ],
      "returns": "dict[str, Any]",
      "doc": "Skip an over-limit batch without executing it or changing selection.",
      "decorators": [],
      "callCount": 5,
      "costHints": [
        "network"
      ],
      "fingerprint": "427a408fa4d0",
      "incoming": 0,
      "outgoing": 2,
      "fanOutUnique": 2
    },
    {
      "id": "app.agent.tool_node:ExecuteToolsNode.__init__",
      "name": "__init__",
      "qualname": "ExecuteToolsNode.__init__",
      "module": "app.agent.tool_node",
      "file": "app/agent/tool_node.py",
      "line": 61,
      "endLine": 62,
      "async": false,
      "params": [
        {
          "name": "gateway",
          "kind": "positional",
          "annotation": "ToolExecutionGateway",
          "default": null
        }
      ],
      "returns": "None",
      "doc": "",
      "decorators": [],
      "callCount": 0,
      "costHints": [],
      "fingerprint": "b54dd90d77a3",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.agent.tool_node:ExecuteToolsNode.__call__",
      "name": "__call__",
      "qualname": "ExecuteToolsNode.__call__",
      "module": "app.agent.tool_node",
      "file": "app/agent/tool_node.py",
      "line": 64,
      "endLine": 190,
      "async": false,
      "params": [
        {
          "name": "state",
          "kind": "positional",
          "annotation": "AgentGraphState",
          "default": null
        },
        {
          "name": "runtime",
          "kind": "positional",
          "annotation": "Runtime[AgentInvocationContext]",
          "default": null
        }
      ],
      "returns": "dict[str, Any]",
      "doc": "",
      "decorators": [],
      "callCount": 48,
      "costHints": [
        "model",
        "network"
      ],
      "fingerprint": "6c4274e0e5cb",
      "incoming": 0,
      "outgoing": 12,
      "fanOutUnique": 9
    },
    {
      "id": "app.agent.tool_node:ExecuteToolsNode._select",
      "name": "_select",
      "qualname": "ExecuteToolsNode._select",
      "module": "app.agent.tool_node",
      "file": "app/agent/tool_node.py",
      "line": 192,
      "endLine": 219,
      "async": false,
      "params": [
        {
          "name": "call",
          "kind": "positional",
          "annotation": "dict[str, Any]",
          "default": null
        },
        {
          "name": "context",
          "kind": "positional",
          "annotation": "AgentInvocationContext",
          "default": null
        }
      ],
      "returns": "tuple[str, ...]",
      "doc": "",
      "decorators": [],
      "callCount": 12,
      "costHints": [
        "model"
      ],
      "fingerprint": "bb628c92156d",
      "incoming": 1,
      "outgoing": 2,
      "fanOutUnique": 2
    },
    {
      "id": "app.agent.tool_node:ExecuteToolsNode._run_one",
      "name": "_run_one",
      "qualname": "ExecuteToolsNode._run_one",
      "module": "app.agent.tool_node",
      "file": "app/agent/tool_node.py",
      "line": 221,
      "endLine": 239,
      "async": false,
      "params": [
        {
          "name": "call",
          "kind": "positional",
          "annotation": "dict[str, Any]",
          "default": null
        },
        {
          "name": "context",
          "kind": "positional",
          "annotation": "AgentInvocationContext",
          "default": null
        }
      ],
      "returns": "ToolResult",
      "doc": "",
      "decorators": [],
      "callCount": 8,
      "costHints": [
        "database",
        "network"
      ],
      "fingerprint": "f267d79d8a4c",
      "incoming": 1,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.agent.tool_node:ExecuteToolsNode._safe_error",
      "name": "_safe_error",
      "qualname": "ExecuteToolsNode._safe_error",
      "module": "app.agent.tool_node",
      "file": "app/agent/tool_node.py",
      "line": 242,
      "endLine": 254,
      "async": false,
      "params": [
        {
          "name": "tool_name",
          "kind": "positional",
          "annotation": "str",
          "default": null
        },
        {
          "name": "error",
          "kind": "positional",
          "annotation": "Exception",
          "default": null
        },
        {
          "name": "context",
          "kind": "positional",
          "annotation": "AgentInvocationContext",
          "default": null
        }
      ],
      "returns": "str",
      "doc": "",
      "decorators": [
        "staticmethod"
      ],
      "callCount": 2,
      "costHints": [],
      "fingerprint": "fc3868cbf7c0",
      "incoming": 1,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.agent.tool_node:ExecuteToolsNode._log_success",
      "name": "_log_success",
      "qualname": "ExecuteToolsNode._log_success",
      "module": "app.agent.tool_node",
      "file": "app/agent/tool_node.py",
      "line": 257,
      "endLine": 266,
      "async": false,
      "params": [
        {
          "name": "tool_name",
          "kind": "positional",
          "annotation": "str",
          "default": null
        },
        {
          "name": "result",
          "kind": "positional",
          "annotation": "ToolResult",
          "default": null
        },
        {
          "name": "context",
          "kind": "positional",
          "annotation": "AgentInvocationContext",
          "default": null
        }
      ],
      "returns": "None",
      "doc": "",
      "decorators": [
        "staticmethod"
      ],
      "callCount": 1,
      "costHints": [],
      "fingerprint": "1a452c44d7cf",
      "incoming": 1,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.authentication:get_settings",
      "name": "get_settings",
      "qualname": "get_settings",
      "module": "app.authentication",
      "file": "app/authentication.py",
      "line": 23,
      "endLine": 24,
      "async": false,
      "params": [
        {
          "name": "request",
          "kind": "positional",
          "annotation": "Request",
          "default": null
        }
      ],
      "returns": "AppSettings",
      "doc": "",
      "decorators": [],
      "callCount": 0,
      "costHints": [],
      "fingerprint": "717420c8ffbe",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.authentication:get_authorization_repository",
      "name": "get_authorization_repository",
      "qualname": "get_authorization_repository",
      "module": "app.authentication",
      "file": "app/authentication.py",
      "line": 27,
      "endLine": 28,
      "async": false,
      "params": [
        {
          "name": "request",
          "kind": "positional",
          "annotation": "Request",
          "default": null
        }
      ],
      "returns": "AuthorizationRepository",
      "doc": "",
      "decorators": [],
      "callCount": 0,
      "costHints": [],
      "fingerprint": "6ae3251b3431",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.authentication:get_auth_context",
      "name": "get_auth_context",
      "qualname": "get_auth_context",
      "module": "app.authentication",
      "file": "app/authentication.py",
      "line": 31,
      "endLine": 46,
      "async": false,
      "params": [
        {
          "name": "credentials",
          "kind": "positional",
          "annotation": "Annotated[\n        HTTPAuthorizationCredentials | None,\n        Depends(_bearer),\n    ]",
          "default": null
        },
        {
          "name": "settings",
          "kind": "positional",
          "annotation": "Annotated[AppSettings, Depends(get_settings)]",
          "default": null
        },
        {
          "name": "authorization_repository",
          "kind": "positional",
          "annotation": "Annotated[\n        AuthorizationRepository,\n        Depends(get_authorization_repository),\n    ]",
          "default": null
        }
      ],
      "returns": "AuthContext",
      "doc": "Verify bearer identity, then resolve authorization exclusively from SQL.",
      "decorators": [],
      "callCount": 3,
      "costHints": [],
      "fingerprint": "8d311ea68137",
      "incoming": 0,
      "outgoing": 2,
      "fanOutUnique": 2
    },
    {
      "id": "app.authentication:get_chat_auth_context",
      "name": "get_chat_auth_context",
      "qualname": "get_chat_auth_context",
      "module": "app.authentication",
      "file": "app/authentication.py",
      "line": 49,
      "endLine": 69,
      "async": false,
      "params": [
        {
          "name": "credentials",
          "kind": "positional",
          "annotation": "Annotated[\n        HTTPAuthorizationCredentials | None,\n        Depends(_bearer),\n    ]",
          "default": null
        },
        {
          "name": "settings",
          "kind": "positional",
          "annotation": "Annotated[AppSettings, Depends(get_settings)]",
          "default": null
        },
        {
          "name": "authorization_repository",
          "kind": "positional",
          "annotation": "Annotated[\n        AuthorizationRepository,\n        Depends(get_authorization_repository),\n    ]",
          "default": null
        }
      ],
      "returns": "AuthContext",
      "doc": "Resolve an authenticated caller or the least-privileged guest principal.",
      "decorators": [],
      "callCount": 6,
      "costHints": [
        "database"
      ],
      "fingerprint": "26b2f07a268a",
      "incoming": 0,
      "outgoing": 3,
      "fanOutUnique": 2
    },
    {
      "id": "app.authentication:login_with_password",
      "name": "login_with_password",
      "qualname": "login_with_password",
      "module": "app.authentication",
      "file": "app/authentication.py",
      "line": 72,
      "endLine": 103,
      "async": false,
      "params": [
        {
          "name": "request",
          "kind": "positional",
          "annotation": "LoginRequest",
          "default": null
        },
        {
          "name": "settings",
          "kind": "positional",
          "annotation": "AppSettings",
          "default": null
        },
        {
          "name": "authorization_repository",
          "kind": "positional",
          "annotation": "AuthorizationRepository",
          "default": null
        }
      ],
      "returns": "LoginResponse",
      "doc": "Authenticate one local-demo credential and issue a short-lived JWT.",
      "decorators": [],
      "callCount": 10,
      "costHints": [
        "database",
        "network"
      ],
      "fingerprint": "e98c0f6b56fd",
      "incoming": 1,
      "outgoing": 1,
      "fanOutUnique": 1
    },
    {
      "id": "app.authentication:_resolve_bearer_context",
      "name": "_resolve_bearer_context",
      "qualname": "_resolve_bearer_context",
      "module": "app.authentication",
      "file": "app/authentication.py",
      "line": 106,
      "endLine": 130,
      "async": false,
      "params": [
        {
          "name": "credentials",
          "kind": "positional",
          "annotation": "HTTPAuthorizationCredentials",
          "default": null
        },
        {
          "name": "settings",
          "kind": "positional",
          "annotation": "AppSettings",
          "default": null
        },
        {
          "name": "authorization_repository",
          "kind": "positional",
          "annotation": "AuthorizationRepository",
          "default": null
        }
      ],
      "returns": "AuthContext",
      "doc": "",
      "decorators": [],
      "callCount": 9,
      "costHints": [
        "database",
        "network"
      ],
      "fingerprint": "7dc50060c1cc",
      "incoming": 2,
      "outgoing": 2,
      "fanOutUnique": 2
    },
    {
      "id": "app.authentication:_unauthorized",
      "name": "_unauthorized",
      "qualname": "_unauthorized",
      "module": "app.authentication",
      "file": "app/authentication.py",
      "line": 133,
      "endLine": 138,
      "async": false,
      "params": [
        {
          "name": "detail",
          "kind": "positional",
          "annotation": "str",
          "default": null
        }
      ],
      "returns": "HTTPException",
      "doc": "",
      "decorators": [],
      "callCount": 1,
      "costHints": [
        "network"
      ],
      "fingerprint": "43ac5d1e927f",
      "incoming": 5,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.bootstrap:create_lifespan",
      "name": "create_lifespan",
      "qualname": "create_lifespan",
      "module": "app.bootstrap",
      "file": "app/bootstrap.py",
      "line": 23,
      "endLine": 106,
      "async": false,
      "params": [
        {
          "name": "settings",
          "kind": "positional",
          "annotation": "AppSettings",
          "default": null
        },
        {
          "name": "agent_service",
          "kind": "keyword-only",
          "annotation": "AgentService | None",
          "default": "None"
        },
        {
          "name": "authorization_repository",
          "kind": "keyword-only",
          "annotation": "AuthorizationRepository | None",
          "default": "None"
        }
      ],
      "returns": "Callable[[FastAPI], AbstractAsyncContextManager[None]]",
      "doc": "Build the FastAPI lifespan and application dependencies.",
      "decorators": [],
      "callCount": 0,
      "costHints": [],
      "fingerprint": "fd43a62d8d81",
      "incoming": 1,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.bootstrap:create_lifespan.lifespan",
      "name": "lifespan",
      "qualname": "create_lifespan.lifespan",
      "module": "app.bootstrap",
      "file": "app/bootstrap.py",
      "line": 32,
      "endLine": 104,
      "async": true,
      "params": [
        {
          "name": "app",
          "kind": "positional",
          "annotation": "FastAPI",
          "default": null
        }
      ],
      "returns": "AsyncIterator[None]",
      "doc": "",
      "decorators": [
        "asynccontextmanager"
      ],
      "callCount": 21,
      "costHints": [
        "database",
        "filesystem",
        "model",
        "network"
      ],
      "fingerprint": "aa37a8c65d37",
      "incoming": 0,
      "outgoing": 11,
      "fanOutUnique": 9
    },
    {
      "id": "app.config:AppSettings.validate_model_providers",
      "name": "validate_model_providers",
      "qualname": "AppSettings.validate_model_providers",
      "module": "app.config",
      "file": "app/config.py",
      "line": 69,
      "endLine": 75,
      "async": false,
      "params": [],
      "returns": "Any",
      "doc": "",
      "decorators": [
        "model_validator(mode=\"after\")"
      ],
      "callCount": 3,
      "costHints": [
        "filesystem",
        "network"
      ],
      "fingerprint": "16548f8cde90",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.embeddings.factory:build_embeddings",
      "name": "build_embeddings",
      "qualname": "build_embeddings",
      "module": "app.embeddings.factory",
      "file": "app/embeddings/factory.py",
      "line": 8,
      "endLine": 27,
      "async": false,
      "params": [
        {
          "name": "provider",
          "kind": "keyword-only",
          "annotation": "Literal[\"openai\"]",
          "default": null
        },
        {
          "name": "model_name",
          "kind": "keyword-only",
          "annotation": "str",
          "default": null
        },
        {
          "name": "dimensions",
          "kind": "keyword-only",
          "annotation": "int",
          "default": null
        },
        {
          "name": "openai_api_key",
          "kind": "keyword-only",
          "annotation": "str | None",
          "default": "None"
        },
        {
          "name": "embedding_batch_size",
          "kind": "keyword-only",
          "annotation": "int",
          "default": "8"
        }
      ],
      "returns": "Embeddings",
      "doc": "",
      "decorators": [],
      "callCount": 3,
      "costHints": [
        "filesystem",
        "model"
      ],
      "fingerprint": "13d32617c6dc",
      "incoming": 1,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.embeddings.openai:OpenAIEmbeddings.__init__",
      "name": "__init__",
      "qualname": "OpenAIEmbeddings.__init__",
      "module": "app.embeddings.openai",
      "file": "app/embeddings/openai.py",
      "line": 12,
      "endLine": 29,
      "async": false,
      "params": [
        {
          "name": "model",
          "kind": "positional",
          "annotation": "str",
          "default": null
        },
        {
          "name": "api_key",
          "kind": "keyword-only",
          "annotation": "str",
          "default": null
        },
        {
          "name": "dimensions",
          "kind": "keyword-only",
          "annotation": "int",
          "default": null
        },
        {
          "name": "batch_size",
          "kind": "keyword-only",
          "annotation": "int",
          "default": "64"
        }
      ],
      "returns": "None",
      "doc": "",
      "decorators": [],
      "callCount": 4,
      "costHints": [
        "filesystem"
      ],
      "fingerprint": "0e05e71edf5b",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.embeddings.openai:OpenAIEmbeddings._request",
      "name": "_request",
      "qualname": "OpenAIEmbeddings._request",
      "module": "app.embeddings.openai",
      "file": "app/embeddings/openai.py",
      "line": 31,
      "endLine": 41,
      "async": false,
      "params": [
        {
          "name": "inputs",
          "kind": "positional",
          "annotation": "list[str]",
          "default": null
        }
      ],
      "returns": "list[list[float]]",
      "doc": "",
      "decorators": [],
      "callCount": 3,
      "costHints": [
        "model"
      ],
      "fingerprint": "c31661af30e1",
      "incoming": 2,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.embeddings.openai:OpenAIEmbeddings.embed_documents",
      "name": "embed_documents",
      "qualname": "OpenAIEmbeddings.embed_documents",
      "module": "app.embeddings.openai",
      "file": "app/embeddings/openai.py",
      "line": 43,
      "endLine": 48,
      "async": false,
      "params": [
        {
          "name": "texts",
          "kind": "positional",
          "annotation": "list[str]",
          "default": null
        }
      ],
      "returns": "list[list[float]]",
      "doc": "",
      "decorators": [],
      "callCount": 5,
      "costHints": [
        "network"
      ],
      "fingerprint": "d6b0586ce4df",
      "incoming": 1,
      "outgoing": 1,
      "fanOutUnique": 1
    },
    {
      "id": "app.embeddings.openai:OpenAIEmbeddings.embed_query",
      "name": "embed_query",
      "qualname": "OpenAIEmbeddings.embed_query",
      "module": "app.embeddings.openai",
      "file": "app/embeddings/openai.py",
      "line": 50,
      "endLine": 51,
      "async": false,
      "params": [
        {
          "name": "text",
          "kind": "positional",
          "annotation": "str",
          "default": null
        }
      ],
      "returns": "list[float]",
      "doc": "",
      "decorators": [],
      "callCount": 1,
      "costHints": [
        "network"
      ],
      "fingerprint": "b8b1fd7596ad",
      "incoming": 2,
      "outgoing": 1,
      "fanOutUnique": 1
    },
    {
      "id": "app.evaluation.assets:load_benchmark_tasks",
      "name": "load_benchmark_tasks",
      "qualname": "load_benchmark_tasks",
      "module": "app.evaluation.assets",
      "file": "app/evaluation/assets.py",
      "line": 18,
      "endLine": 29,
      "async": false,
      "params": [
        {
          "name": "directory",
          "kind": "positional",
          "annotation": "Path | None",
          "default": "None"
        }
      ],
      "returns": "list[BenchmarkTask]",
      "doc": "",
      "decorators": [],
      "callCount": 9,
      "costHints": [
        "filesystem",
        "model"
      ],
      "fingerprint": "38185b1ca306",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.evaluation.assets:load_benchmark_task",
      "name": "load_benchmark_task",
      "qualname": "load_benchmark_task",
      "module": "app.evaluation.assets",
      "file": "app/evaluation/assets.py",
      "line": 32,
      "endLine": 36,
      "async": false,
      "params": [
        {
          "name": "task_id",
          "kind": "positional",
          "annotation": "str",
          "default": null
        }
      ],
      "returns": "BenchmarkTask",
      "doc": "",
      "decorators": [],
      "callCount": 4,
      "costHints": [
        "filesystem",
        "model"
      ],
      "fingerprint": "018985f05cc9",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.evaluation.assets:load_document",
      "name": "load_document",
      "qualname": "load_document",
      "module": "app.evaluation.assets",
      "file": "app/evaluation/assets.py",
      "line": 39,
      "endLine": 43,
      "async": false,
      "params": [
        {
          "name": "document_id",
          "kind": "positional",
          "annotation": "str",
          "default": null
        }
      ],
      "returns": "dict[str, Any]",
      "doc": "",
      "decorators": [],
      "callCount": 4,
      "costHints": [
        "filesystem"
      ],
      "fingerprint": "4b6c327e224d",
      "incoming": 1,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.evaluation.assets:prompt_names",
      "name": "prompt_names",
      "qualname": "prompt_names",
      "module": "app.evaluation.assets",
      "file": "app/evaluation/assets.py",
      "line": 46,
      "endLine": 50,
      "async": false,
      "params": [],
      "returns": "list[str]",
      "doc": "",
      "decorators": [],
      "callCount": 5,
      "costHints": [],
      "fingerprint": "63b319bbedf1",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.evaluation.assets:render_upstream_prompt",
      "name": "render_upstream_prompt",
      "qualname": "render_upstream_prompt",
      "module": "app.evaluation.assets",
      "file": "app/evaluation/assets.py",
      "line": 53,
      "endLine": 72,
      "async": false,
      "params": [
        {
          "name": "name",
          "kind": "positional",
          "annotation": "str",
          "default": null
        },
        {
          "name": "variables",
          "kind": "keyword-only",
          "annotation": "dict[str, str] | None",
          "default": "None"
        }
      ],
      "returns": "str",
      "doc": "",
      "decorators": [],
      "callCount": 7,
      "costHints": [
        "filesystem"
      ],
      "fingerprint": "398db2d46a46",
      "incoming": 1,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.evaluation.assets:required_documents_text",
      "name": "required_documents_text",
      "qualname": "required_documents_text",
      "module": "app.evaluation.assets",
      "file": "app/evaluation/assets.py",
      "line": 75,
      "endLine": 82,
      "async": false,
      "params": [
        {
          "name": "task",
          "kind": "positional",
          "annotation": "BenchmarkTask",
          "default": null
        }
      ],
      "returns": "str",
      "doc": "",
      "decorators": [],
      "callCount": 3,
      "costHints": [],
      "fingerprint": "5343a902c599",
      "incoming": 1,
      "outgoing": 1,
      "fanOutUnique": 1
    },
    {
      "id": "app.evaluation.assets:render_upstream_prompt.replace_component",
      "name": "replace_component",
      "qualname": "render_upstream_prompt.replace_component",
      "module": "app.evaluation.assets",
      "file": "app/evaluation/assets.py",
      "line": 63,
      "endLine": 67,
      "async": false,
      "params": [
        {
          "name": "match",
          "kind": "positional",
          "annotation": "re.Match[str]",
          "default": null
        }
      ],
      "returns": "str",
      "doc": "",
      "decorators": [],
      "callCount": 5,
      "costHints": [
        "filesystem"
      ],
      "fingerprint": "71a80dd11c19",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.evaluation.customer:load_manifest",
      "name": "load_manifest",
      "qualname": "load_manifest",
      "module": "app.evaluation.customer",
      "file": "app/evaluation/customer.py",
      "line": 22,
      "endLine": 23,
      "async": false,
      "params": [],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 2,
      "costHints": [
        "filesystem"
      ],
      "fingerprint": "21fa079eccb5",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.evaluation.customer:customer_auth",
      "name": "customer_auth",
      "qualname": "customer_auth",
      "module": "app.evaluation.customer",
      "file": "app/evaluation/customer.py",
      "line": 26,
      "endLine": 31,
      "async": false,
      "params": [
        {
          "name": "task_id",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "entry",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "policy",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 6,
      "costHints": [],
      "fingerprint": "b1437eeaf71b",
      "incoming": 1,
      "outgoing": 1,
      "fanOutUnique": 1
    },
    {
      "id": "app.evaluation.customer:business_action",
      "name": "business_action",
      "qualname": "business_action",
      "module": "app.evaluation.customer",
      "file": "app/evaluation/customer.py",
      "line": 34,
      "endLine": 43,
      "async": false,
      "params": [
        {
          "name": "action",
          "kind": "positional",
          "annotation": "BenchmarkAction",
          "default": null
        }
      ],
      "returns": "BenchmarkAction | None",
      "doc": "",
      "decorators": [],
      "callCount": 3,
      "costHints": [
        "filesystem",
        "model",
        "network"
      ],
      "fingerprint": "791e3a794eb3",
      "incoming": 3,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.evaluation.customer:result_is_error",
      "name": "result_is_error",
      "qualname": "result_is_error",
      "module": "app.evaluation.customer",
      "file": "app/evaluation/customer.py",
      "line": 46,
      "endLine": 48,
      "async": false,
      "params": [
        {
          "name": "result",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 5,
      "costHints": [
        "network"
      ],
      "fingerprint": "c8442cd321fb",
      "incoming": 2,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.evaluation.customer:preflight",
      "name": "preflight",
      "qualname": "preflight",
      "module": "app.evaluation.customer",
      "file": "app/evaluation/customer.py",
      "line": 135,
      "endLine": 184,
      "async": false,
      "params": [
        {
          "name": "tasks",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "policy",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "manifest",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "accessible_documents",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 38,
      "costHints": [
        "database",
        "model",
        "network"
      ],
      "fingerprint": "a79143935c13",
      "incoming": 0,
      "outgoing": 9,
      "fanOutUnique": 9
    },
    {
      "id": "app.evaluation.customer:RecordingGateway.__init__",
      "name": "__init__",
      "qualname": "RecordingGateway.__init__",
      "module": "app.evaluation.customer",
      "file": "app/evaluation/customer.py",
      "line": 53,
      "endLine": 60,
      "async": false,
      "params": [
        {
          "name": "gateway",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "names",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 5,
      "costHints": [],
      "fingerprint": "8bde2b6a15ff",
      "incoming": 0,
      "outgoing": 2,
      "fanOutUnique": 2
    },
    {
      "id": "app.evaluation.customer:RecordingGateway._record_handler",
      "name": "_record_handler",
      "qualname": "RecordingGateway._record_handler",
      "module": "app.evaluation.customer",
      "file": "app/evaluation/customer.py",
      "line": 62,
      "endLine": 71,
      "async": false,
      "params": [
        {
          "name": "name",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "handler",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 0,
      "costHints": [],
      "fingerprint": "a96aec59ce66",
      "incoming": 1,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.evaluation.customer:RecordingGateway.execute",
      "name": "execute",
      "qualname": "RecordingGateway.execute",
      "module": "app.evaluation.customer",
      "file": "app/evaluation/customer.py",
      "line": 73,
      "endLine": 83,
      "async": false,
      "params": [
        {
          "name": "auth_context",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "tool_name",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "arguments",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 10,
      "costHints": [
        "database"
      ],
      "fingerprint": "ce1f2bb135be",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.evaluation.customer:CustomerUserTools.__init__",
      "name": "__init__",
      "qualname": "CustomerUserTools.__init__",
      "module": "app.evaluation.customer",
      "file": "app/evaluation/customer.py",
      "line": 88,
      "endLine": 95,
      "async": false,
      "params": [
        {
          "name": "runtime",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "task",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "entry",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "auth",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 4,
      "costHints": [
        "network"
      ],
      "fingerprint": "ce964888648c",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.evaluation.customer:CustomerUserTools.normalize",
      "name": "normalize",
      "qualname": "CustomerUserTools.normalize",
      "module": "app.evaluation.customer",
      "file": "app/evaluation/customer.py",
      "line": 97,
      "endLine": 106,
      "async": false,
      "params": [
        {
          "name": "name",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "arguments",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 12,
      "costHints": [
        "model"
      ],
      "fingerprint": "f2d5392013a1",
      "incoming": 2,
      "outgoing": 1,
      "fanOutUnique": 1
    },
    {
      "id": "app.evaluation.customer:CustomerUserTools.execute",
      "name": "execute",
      "qualname": "CustomerUserTools.execute",
      "module": "app.evaluation.customer",
      "file": "app/evaluation/customer.py",
      "line": 108,
      "endLine": 132,
      "async": false,
      "params": [
        {
          "name": "name",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "arguments",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 16,
      "costHints": [
        "filesystem",
        "network"
      ],
      "fingerprint": "649278b97455",
      "incoming": 0,
      "outgoing": 2,
      "fanOutUnique": 2
    },
    {
      "id": "app.evaluation.customer:RecordingGateway._record_handler.record",
      "name": "record",
      "qualname": "RecordingGateway._record_handler.record",
      "module": "app.evaluation.customer",
      "file": "app/evaluation/customer.py",
      "line": 63,
      "endLine": 70,
      "async": false,
      "params": [
        {
          "name": "execution_context",
          "kind": "keyword-only",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "arguments",
          "kind": "keyword-map",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 11,
      "costHints": [
        "model",
        "network"
      ],
      "fingerprint": "7e4cbd42e519",
      "incoming": 0,
      "outgoing": 2,
      "fanOutUnique": 2
    },
    {
      "id": "app.evaluation.judge:judge_assertions",
      "name": "judge_assertions",
      "qualname": "judge_assertions",
      "module": "app.evaluation.judge",
      "file": "app/evaluation/judge.py",
      "line": 31,
      "endLine": 68,
      "async": false,
      "params": [
        {
          "name": "task",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "trace",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "model",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 14,
      "costHints": [
        "model"
      ],
      "fingerprint": "45d06c909b2c",
      "incoming": 1,
      "outgoing": 1,
      "fanOutUnique": 1
    },
    {
      "id": "app.evaluation.prompts:build_agent_prompt",
      "name": "build_agent_prompt",
      "qualname": "build_agent_prompt",
      "module": "app.evaluation.prompts",
      "file": "app/evaluation/prompts.py",
      "line": 17,
      "endLine": 57,
      "async": false,
      "params": [
        {
          "name": "variant",
          "kind": "positional",
          "annotation": "str",
          "default": null
        },
        {
          "name": "task",
          "kind": "positional",
          "annotation": "BenchmarkTask",
          "default": null
        }
      ],
      "returns": "tuple[str, bool]",
      "doc": "",
      "decorators": [],
      "callCount": 6,
      "costHints": [],
      "fingerprint": "929b6039a7b9",
      "incoming": 0,
      "outgoing": 2,
      "fanOutUnique": 2
    },
    {
      "id": "app.evaluation.prompts:build_user_simulator_prompt",
      "name": "build_user_simulator_prompt",
      "qualname": "build_user_simulator_prompt",
      "module": "app.evaluation.prompts",
      "file": "app/evaluation/prompts.py",
      "line": 60,
      "endLine": 82,
      "async": false,
      "params": [
        {
          "name": "task",
          "kind": "positional",
          "annotation": "BenchmarkTask",
          "default": null
        }
      ],
      "returns": "str",
      "doc": "",
      "decorators": [],
      "callCount": 3,
      "costHints": [
        "filesystem"
      ],
      "fingerprint": "4b8d1fc6e4ae",
      "incoming": 1,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.evaluation.reporting:json_value",
      "name": "json_value",
      "qualname": "json_value",
      "module": "app.evaluation.reporting",
      "file": "app/evaluation/reporting.py",
      "line": 9,
      "endLine": 17,
      "async": false,
      "params": [
        {
          "name": "value",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "Sort unordered policy sets while preserving meaningful list order.",
      "decorators": [],
      "callCount": 8,
      "costHints": [],
      "fingerprint": "042dd63a6c72",
      "incoming": 4,
      "outgoing": 3,
      "fanOutUnique": 1
    },
    {
      "id": "app.evaluation.reporting:digest",
      "name": "digest",
      "qualname": "digest",
      "module": "app.evaluation.reporting",
      "file": "app/evaluation/reporting.py",
      "line": 20,
      "endLine": 21,
      "async": false,
      "params": [
        {
          "name": "value",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 5,
      "costHints": [],
      "fingerprint": "38f55042d8ab",
      "incoming": 0,
      "outgoing": 1,
      "fanOutUnique": 1
    },
    {
      "id": "app.evaluation.reporting:provenance_changes",
      "name": "provenance_changes",
      "qualname": "provenance_changes",
      "module": "app.evaluation.reporting",
      "file": "app/evaluation/reporting.py",
      "line": 24,
      "endLine": 35,
      "async": false,
      "params": [
        {
          "name": "previous",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "current",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "Describe mismatches without printing settings or policy contents.",
      "decorators": [],
      "callCount": 14,
      "costHints": [
        "network"
      ],
      "fingerprint": "01ecc2042a59",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.evaluation.reporting:atomic_json",
      "name": "atomic_json",
      "qualname": "atomic_json",
      "module": "app.evaluation.reporting",
      "file": "app/evaluation/reporting.py",
      "line": 38,
      "endLine": 42,
      "async": false,
      "params": [
        {
          "name": "path",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "value",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 5,
      "costHints": [
        "filesystem"
      ],
      "fingerprint": "378b293f11f5",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.evaluation.reporting:reusable_result",
      "name": "reusable_result",
      "qualname": "reusable_result",
      "module": "app.evaluation.reporting",
      "file": "app/evaluation/reporting.py",
      "line": 45,
      "endLine": 52,
      "async": false,
      "params": [
        {
          "name": "path",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "fingerprint",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 6,
      "costHints": [
        "filesystem",
        "network"
      ],
      "fingerprint": "0d51fab949ba",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.evaluation.reporting:aggregate",
      "name": "aggregate",
      "qualname": "aggregate",
      "module": "app.evaluation.reporting",
      "file": "app/evaluation/reporting.py",
      "line": 73,
      "endLine": 93,
      "async": false,
      "params": [
        {
          "name": "preflight",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "results",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "fingerprint",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 27,
      "costHints": [
        "network"
      ],
      "fingerprint": "1adfcbfd42b5",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.evaluation.reporting:ModelTranscript.__init__",
      "name": "__init__",
      "qualname": "ModelTranscript.__init__",
      "module": "app.evaluation.reporting",
      "file": "app/evaluation/reporting.py",
      "line": 56,
      "endLine": 57,
      "async": false,
      "params": [
        {
          "name": "path",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "role",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 0,
      "costHints": [],
      "fingerprint": "09d504f20bbd",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.evaluation.reporting:ModelTranscript._append",
      "name": "_append",
      "qualname": "ModelTranscript._append",
      "module": "app.evaluation.reporting",
      "file": "app/evaluation/reporting.py",
      "line": 59,
      "endLine": 61,
      "async": false,
      "params": [
        {
          "name": "value",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 3,
      "costHints": [
        "filesystem"
      ],
      "fingerprint": "22c164c8f574",
      "incoming": 3,
      "outgoing": 1,
      "fanOutUnique": 1
    },
    {
      "id": "app.evaluation.reporting:ModelTranscript.on_chat_model_start",
      "name": "on_chat_model_start",
      "qualname": "ModelTranscript.on_chat_model_start",
      "module": "app.evaluation.reporting",
      "file": "app/evaluation/reporting.py",
      "line": 63,
      "endLine": 64,
      "async": false,
      "params": [
        {
          "name": "serialized",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "messages",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "run_id",
          "kind": "keyword-only",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "kwargs",
          "kind": "keyword-map",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 4,
      "costHints": [
        "model",
        "network"
      ],
      "fingerprint": "b0a07db1a68b",
      "incoming": 0,
      "outgoing": 1,
      "fanOutUnique": 1
    },
    {
      "id": "app.evaluation.reporting:ModelTranscript.on_llm_end",
      "name": "on_llm_end",
      "qualname": "ModelTranscript.on_llm_end",
      "module": "app.evaluation.reporting",
      "file": "app/evaluation/reporting.py",
      "line": 66,
      "endLine": 67,
      "async": false,
      "params": [
        {
          "name": "response",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "run_id",
          "kind": "keyword-only",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "kwargs",
          "kind": "keyword-map",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 4,
      "costHints": [
        "model"
      ],
      "fingerprint": "da774a7fa9b4",
      "incoming": 0,
      "outgoing": 1,
      "fanOutUnique": 1
    },
    {
      "id": "app.evaluation.reporting:ModelTranscript.on_llm_error",
      "name": "on_llm_error",
      "qualname": "ModelTranscript.on_llm_error",
      "module": "app.evaluation.reporting",
      "file": "app/evaluation/reporting.py",
      "line": 69,
      "endLine": 70,
      "async": false,
      "params": [
        {
          "name": "error",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "run_id",
          "kind": "keyword-only",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "kwargs",
          "kind": "keyword-map",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 3,
      "costHints": [],
      "fingerprint": "35cbb47d5113",
      "incoming": 0,
      "outgoing": 1,
      "fanOutUnique": 1
    },
    {
      "id": "app.evaluation.runner:_agent_calls",
      "name": "_agent_calls",
      "qualname": "_agent_calls",
      "module": "app.evaluation.runner",
      "file": "app/evaluation/runner.py",
      "line": 25,
      "endLine": 50,
      "async": false,
      "params": [
        {
          "name": "state",
          "kind": "positional",
          "annotation": "dict",
          "default": null
        }
      ],
      "returns": "list[RecordedCall]",
      "doc": "",
      "decorators": [],
      "callCount": 10,
      "costHints": [
        "network"
      ],
      "fingerprint": "749f5b25cca0",
      "incoming": 1,
      "outgoing": 1,
      "fanOutUnique": 1
    },
    {
      "id": "app.evaluation.runner:run_scenario",
      "name": "run_scenario",
      "qualname": "run_scenario",
      "module": "app.evaluation.runner",
      "file": "app/evaluation/runner.py",
      "line": 53,
      "endLine": 285,
      "async": false,
      "params": [
        {
          "name": "task",
          "kind": "keyword-only",
          "annotation": "BenchmarkTask",
          "default": null
        },
        {
          "name": "runtime",
          "kind": "keyword-only",
          "annotation": "ScenarioRuntime",
          "default": null
        },
        {
          "name": "agent_service",
          "kind": "keyword-only",
          "annotation": "AgentService",
          "default": null
        },
        {
          "name": "user_model",
          "kind": "keyword-only",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "auth_context",
          "kind": "keyword-only",
          "annotation": "AuthContext",
          "default": null
        },
        {
          "name": "max_turns",
          "kind": "keyword-only",
          "annotation": "int",
          "default": null
        },
        {
          "name": "max_errors",
          "kind": "keyword-only",
          "annotation": "int",
          "default": null
        },
        {
          "name": "recording_gateway",
          "kind": "keyword-only",
          "annotation": "Any",
          "default": "None"
        },
        {
          "name": "checkpoint",
          "kind": "keyword-only",
          "annotation": "Any",
          "default": "None"
        }
      ],
      "returns": "ScenarioTrace",
      "doc": "",
      "decorators": [],
      "callCount": 69,
      "costHints": [
        "model",
        "network"
      ],
      "fingerprint": "1af0a01acca1",
      "incoming": 0,
      "outgoing": 9,
      "fanOutUnique": 6
    },
    {
      "id": "app.evaluation.runner:run_scenario.snapshot",
      "name": "snapshot",
      "qualname": "run_scenario.snapshot",
      "module": "app.evaluation.runner",
      "file": "app/evaluation/runner.py",
      "line": 81,
      "endLine": 103,
      "async": false,
      "params": [],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 5,
      "costHints": [
        "model",
        "network"
      ],
      "fingerprint": "f8af329357aa",
      "incoming": 4,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.evaluation.runtime:create_scenario_runtime",
      "name": "create_scenario_runtime",
      "qualname": "create_scenario_runtime",
      "module": "app.evaluation.runtime",
      "file": "app/evaluation/runtime.py",
      "line": 52,
      "endLine": 75,
      "async": false,
      "params": [
        {
          "name": "task",
          "kind": "positional",
          "annotation": "BenchmarkTask",
          "default": null
        }
      ],
      "returns": "ScenarioRuntime",
      "doc": "",
      "decorators": [],
      "callCount": 11,
      "costHints": [
        "model",
        "network"
      ],
      "fingerprint": "53253136dedd",
      "incoming": 3,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.evaluation.runtime:replay_golden_state",
      "name": "replay_golden_state",
      "qualname": "replay_golden_state",
      "module": "app.evaluation.runtime",
      "file": "app/evaluation/runtime.py",
      "line": 78,
      "endLine": 85,
      "async": false,
      "params": [
        {
          "name": "task",
          "kind": "positional",
          "annotation": "BenchmarkTask",
          "default": null
        }
      ],
      "returns": "tuple[ScenarioRuntime, list[RecordedCall]]",
      "doc": "",
      "decorators": [],
      "callCount": 2,
      "costHints": [
        "database"
      ],
      "fingerprint": "5f4c7bbbe179",
      "incoming": 1,
      "outgoing": 2,
      "fanOutUnique": 2
    },
    {
      "id": "app.evaluation.runtime:normalized_database_state",
      "name": "normalized_database_state",
      "qualname": "normalized_database_state",
      "module": "app.evaluation.runtime",
      "file": "app/evaluation/runtime.py",
      "line": 88,
      "endLine": 101,
      "async": false,
      "params": [
        {
          "name": "database",
          "kind": "positional",
          "annotation": "TransactionalDB",
          "default": null
        },
        {
          "name": "ignore_discovery_bookkeeping",
          "kind": "keyword-only",
          "annotation": "bool",
          "default": null
        }
      ],
      "returns": "dict[str, Any]",
      "doc": "",
      "decorators": [],
      "callCount": 1,
      "costHints": [
        "model"
      ],
      "fingerprint": "a8a4eff9d435",
      "incoming": 2,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.evaluation.runtime:ScenarioRuntime.as_app_runtime",
      "name": "as_app_runtime",
      "qualname": "ScenarioRuntime.as_app_runtime",
      "module": "app.evaluation.runtime",
      "file": "app/evaluation/runtime.py",
      "line": 22,
      "endLine": 27,
      "async": false,
      "params": [],
      "returns": "TauBankingRuntime",
      "doc": "",
      "decorators": [],
      "callCount": 1,
      "costHints": [],
      "fingerprint": "7d4894f04a8a",
      "incoming": 1,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.evaluation.runtime:ScenarioRuntime.execute_action",
      "name": "execute_action",
      "qualname": "ScenarioRuntime.execute_action",
      "module": "app.evaluation.runtime",
      "file": "app/evaluation/runtime.py",
      "line": 29,
      "endLine": 49,
      "async": false,
      "params": [
        {
          "name": "action",
          "kind": "positional",
          "annotation": "BenchmarkAction",
          "default": null
        }
      ],
      "returns": "RecordedCall",
      "doc": "",
      "decorators": [],
      "callCount": 7,
      "costHints": [],
      "fingerprint": "ebd532d6031f",
      "incoming": 2,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.evaluation.scoring:_normalized_argument",
      "name": "_normalized_argument",
      "qualname": "_normalized_argument",
      "module": "app.evaluation.scoring",
      "file": "app/evaluation/scoring.py",
      "line": 17,
      "endLine": 24,
      "async": false,
      "params": [
        {
          "name": "value",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 2,
      "costHints": [
        "filesystem"
      ],
      "fingerprint": "16dbde9d7590",
      "incoming": 2,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.evaluation.scoring:_action_matches",
      "name": "_action_matches",
      "qualname": "_action_matches",
      "module": "app.evaluation.scoring",
      "file": "app/evaluation/scoring.py",
      "line": 27,
      "endLine": 35,
      "async": false,
      "params": [
        {
          "name": "action",
          "kind": "positional",
          "annotation": "BenchmarkAction",
          "default": null
        },
        {
          "name": "call",
          "kind": "positional",
          "annotation": "RecordedCall",
          "default": null
        }
      ],
      "returns": "bool",
      "doc": "",
      "decorators": [],
      "callCount": 6,
      "costHints": [
        "network"
      ],
      "fingerprint": "cd89c6227225",
      "incoming": 1,
      "outgoing": 2,
      "fanOutUnique": 1
    },
    {
      "id": "app.evaluation.scoring:_actions_pass",
      "name": "_actions_pass",
      "qualname": "_actions_pass",
      "module": "app.evaluation.scoring",
      "file": "app/evaluation/scoring.py",
      "line": 38,
      "endLine": 47,
      "async": false,
      "params": [
        {
          "name": "expected",
          "kind": "positional",
          "annotation": "list[BenchmarkAction]",
          "default": null
        },
        {
          "name": "actual",
          "kind": "positional",
          "annotation": "list[RecordedCall]",
          "default": null
        }
      ],
      "returns": "tuple[bool, list[str]]",
      "doc": "",
      "decorators": [],
      "callCount": 2,
      "costHints": [],
      "fingerprint": "218be231d7aa",
      "incoming": 3,
      "outgoing": 1,
      "fanOutUnique": 1
    },
    {
      "id": "app.evaluation.scoring:_architecture_adjusted_calls",
      "name": "_architecture_adjusted_calls",
      "qualname": "_architecture_adjusted_calls",
      "module": "app.evaluation.scoring",
      "file": "app/evaluation/scoring.py",
      "line": 50,
      "endLine": 79,
      "async": false,
      "params": [
        {
          "name": "trace",
          "kind": "positional",
          "annotation": "ScenarioTrace",
          "default": null
        }
      ],
      "returns": "list[RecordedCall]",
      "doc": "",
      "decorators": [],
      "callCount": 8,
      "costHints": [],
      "fingerprint": "f67f81cc6094",
      "incoming": 1,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.evaluation.scoring:state_differences",
      "name": "state_differences",
      "qualname": "state_differences",
      "module": "app.evaluation.scoring",
      "file": "app/evaluation/scoring.py",
      "line": 82,
      "endLine": 94,
      "async": false,
      "params": [
        {
          "name": "expected",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "actual",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "path",
          "kind": "positional",
          "annotation": "Any",
          "default": "\"\""
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 10,
      "costHints": [
        "network"
      ],
      "fingerprint": "b69a7f0e95f8",
      "incoming": 3,
      "outgoing": 1,
      "fanOutUnique": 1
    },
    {
      "id": "app.evaluation.scoring:_combine",
      "name": "_combine",
      "qualname": "_combine",
      "module": "app.evaluation.scoring",
      "file": "app/evaluation/scoring.py",
      "line": 97,
      "endLine": 99,
      "async": false,
      "params": [
        {
          "name": "values",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 2,
      "costHints": [],
      "fingerprint": "042c24703c6e",
      "incoming": 2,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.evaluation.scoring:score_scenario",
      "name": "score_scenario",
      "qualname": "score_scenario",
      "module": "app.evaluation.scoring",
      "file": "app/evaluation/scoring.py",
      "line": 102,
      "endLine": 159,
      "async": false,
      "params": [
        {
          "name": "task",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "trace",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "predicted_database",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "profile",
          "kind": "keyword-only",
          "annotation": "Any",
          "default": "None"
        },
        {
          "name": "accessible_documents",
          "kind": "keyword-only",
          "annotation": "Any",
          "default": "None"
        },
        {
          "name": "judge_model",
          "kind": "keyword-only",
          "annotation": "Any",
          "default": "None"
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 32,
      "costHints": [
        "model"
      ],
      "fingerprint": "2bd3551087e8",
      "incoming": 0,
      "outgoing": 15,
      "fanOutUnique": 9
    },
    {
      "id": "app.evaluation.simulator:BenchmarkUserSimulator.__init__",
      "name": "__init__",
      "qualname": "BenchmarkUserSimulator.__init__",
      "module": "app.evaluation.simulator",
      "file": "app/evaluation/simulator.py",
      "line": 25,
      "endLine": 41,
      "async": false,
      "params": [
        {
          "name": "model",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "task",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "runtime",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 8,
      "costHints": [
        "model",
        "network"
      ],
      "fingerprint": "7dc0366f92f4",
      "incoming": 0,
      "outgoing": 2,
      "fanOutUnique": 2
    },
    {
      "id": "app.evaluation.simulator:BenchmarkUserSimulator.begin",
      "name": "begin",
      "qualname": "BenchmarkUserSimulator.begin",
      "module": "app.evaluation.simulator",
      "file": "app/evaluation/simulator.py",
      "line": 43,
      "endLine": 49,
      "async": false,
      "params": [],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 3,
      "costHints": [
        "model"
      ],
      "fingerprint": "d1159ed3a8f3",
      "incoming": 1,
      "outgoing": 1,
      "fanOutUnique": 1
    },
    {
      "id": "app.evaluation.simulator:BenchmarkUserSimulator.respond",
      "name": "respond",
      "qualname": "BenchmarkUserSimulator.respond",
      "module": "app.evaluation.simulator",
      "file": "app/evaluation/simulator.py",
      "line": 51,
      "endLine": 54,
      "async": false,
      "params": [
        {
          "name": "assistant_message",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 3,
      "costHints": [
        "model"
      ],
      "fingerprint": "d68685048aa6",
      "incoming": 1,
      "outgoing": 1,
      "fanOutUnique": 1
    },
    {
      "id": "app.evaluation.simulator:BenchmarkUserSimulator._generate",
      "name": "_generate",
      "qualname": "BenchmarkUserSimulator._generate",
      "module": "app.evaluation.simulator",
      "file": "app/evaluation/simulator.py",
      "line": 56,
      "endLine": 132,
      "async": false,
      "params": [],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 20,
      "costHints": [
        "database",
        "model"
      ],
      "fingerprint": "8911a0566786",
      "incoming": 2,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.http_errors:register_chat_error_handlers",
      "name": "register_chat_error_handlers",
      "qualname": "register_chat_error_handlers",
      "module": "app.http_errors",
      "file": "app/http_errors.py",
      "line": 7,
      "endLine": 12,
      "async": false,
      "params": [
        {
          "name": "app",
          "kind": "positional",
          "annotation": "FastAPI",
          "default": null
        }
      ],
      "returns": "None",
      "doc": "Translate chat runtime outages into a stable API response.",
      "decorators": [],
      "callCount": 2,
      "costHints": [],
      "fingerprint": "c2410df69581",
      "incoming": 1,
      "outgoing": 1,
      "fanOutUnique": 1
    },
    {
      "id": "app.http_errors:_handler",
      "name": "_handler",
      "qualname": "_handler",
      "module": "app.http_errors",
      "file": "app/http_errors.py",
      "line": 15,
      "endLine": 22,
      "async": false,
      "params": [
        {
          "name": "status_code",
          "kind": "positional",
          "annotation": "int",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 0,
      "costHints": [],
      "fingerprint": "e0b2730f9a5a",
      "incoming": 1,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.http_errors:_handler.handle",
      "name": "handle",
      "qualname": "_handler.handle",
      "module": "app.http_errors",
      "file": "app/http_errors.py",
      "line": 16,
      "endLine": 20,
      "async": true,
      "params": [
        {
          "name": "_request",
          "kind": "positional",
          "annotation": "Request",
          "default": null
        },
        {
          "name": "exception",
          "kind": "positional",
          "annotation": "Exception",
          "default": null
        }
      ],
      "returns": "JSONResponse",
      "doc": "",
      "decorators": [],
      "callCount": 1,
      "costHints": [],
      "fingerprint": "a9ac65a66fa4",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.latency:use_trace",
      "name": "use_trace",
      "qualname": "use_trace",
      "module": "app.latency",
      "file": "app/latency.py",
      "line": 69,
      "endLine": 76,
      "async": false,
      "params": [
        {
          "name": "trace",
          "kind": "positional",
          "annotation": "RequestTrace",
          "default": null
        }
      ],
      "returns": "Iterator[None]",
      "doc": "",
      "decorators": [
        "contextmanager"
      ],
      "callCount": 4,
      "costHints": [],
      "fingerprint": "8a1f6e7389ad",
      "incoming": 2,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.latency:current_latency_trace",
      "name": "current_latency_trace",
      "qualname": "current_latency_trace",
      "module": "app.latency",
      "file": "app/latency.py",
      "line": 79,
      "endLine": 80,
      "async": false,
      "params": [],
      "returns": "RequestTrace | None",
      "doc": "",
      "decorators": [],
      "callCount": 1,
      "costHints": [
        "network"
      ],
      "fingerprint": "7317bf5e197c",
      "incoming": 1,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.latency:latency_span",
      "name": "latency_span",
      "qualname": "latency_span",
      "module": "app.latency",
      "file": "app/latency.py",
      "line": 84,
      "endLine": 100,
      "async": false,
      "params": [
        {
          "name": "name",
          "kind": "positional",
          "annotation": "str",
          "default": null
        },
        {
          "name": "attributes",
          "kind": "keyword-map",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "Iterator[Span | None]",
      "doc": "",
      "decorators": [
        "contextmanager"
      ],
      "callCount": 10,
      "costHints": [
        "network"
      ],
      "fingerprint": "73143b7cb568",
      "incoming": 23,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.latency:log_latency_trace",
      "name": "log_latency_trace",
      "qualname": "log_latency_trace",
      "module": "app.latency",
      "file": "app/latency.py",
      "line": 149,
      "endLine": 150,
      "async": false,
      "params": [
        {
          "name": "trace",
          "kind": "positional",
          "annotation": "RequestTrace",
          "default": null
        }
      ],
      "returns": "None",
      "doc": "",
      "decorators": [],
      "callCount": 4,
      "costHints": [
        "network"
      ],
      "fingerprint": "3df2be1850c4",
      "incoming": 0,
      "outgoing": 1,
      "fanOutUnique": 1
    },
    {
      "id": "app.latency:model_latency_attributes",
      "name": "model_latency_attributes",
      "qualname": "model_latency_attributes",
      "module": "app.latency",
      "file": "app/latency.py",
      "line": 153,
      "endLine": 171,
      "async": false,
      "params": [
        {
          "name": "provider",
          "kind": "positional",
          "annotation": "str",
          "default": null
        },
        {
          "name": "metadata",
          "kind": "positional",
          "annotation": "Mapping[str, Any] | None",
          "default": null
        }
      ],
      "returns": "dict[str, Value]",
      "doc": "Return provider details without leaking them into agent control flow.",
      "decorators": [],
      "callCount": 6,
      "costHints": [
        "network"
      ],
      "fingerprint": "f79516359b00",
      "incoming": 6,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.latency:Span.set_attribute",
      "name": "set_attribute",
      "qualname": "Span.set_attribute",
      "module": "app.latency",
      "file": "app/latency.py",
      "line": 28,
      "endLine": 29,
      "async": false,
      "params": [
        {
          "name": "key",
          "kind": "positional",
          "annotation": "str",
          "default": null
        },
        {
          "name": "value",
          "kind": "positional",
          "annotation": "Value",
          "default": null
        }
      ],
      "returns": "None",
      "doc": "",
      "decorators": [],
      "callCount": 0,
      "costHints": [],
      "fingerprint": "551f535a7839",
      "incoming": 36,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.latency:RequestTrace.as_dict",
      "name": "as_dict",
      "qualname": "RequestTrace.as_dict",
      "module": "app.latency",
      "file": "app/latency.py",
      "line": 38,
      "endLine": 61,
      "async": false,
      "params": [],
      "returns": "dict[str, Any]",
      "doc": "",
      "decorators": [],
      "callCount": 4,
      "costHints": [],
      "fingerprint": "9a5a41d903b5",
      "incoming": 2,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.latency:LatencyMiddleware.__init__",
      "name": "__init__",
      "qualname": "LatencyMiddleware.__init__",
      "module": "app.latency",
      "file": "app/latency.py",
      "line": 104,
      "endLine": 106,
      "async": false,
      "params": [
        {
          "name": "app",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "consumer",
          "kind": "positional",
          "annotation": "Callable[[RequestTrace], None] | None",
          "default": null
        }
      ],
      "returns": "None",
      "doc": "",
      "decorators": [],
      "callCount": 0,
      "costHints": [],
      "fingerprint": "f13c273f76e5",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.latency:LatencyMiddleware.__call__",
      "name": "__call__",
      "qualname": "LatencyMiddleware.__call__",
      "module": "app.latency",
      "file": "app/latency.py",
      "line": 108,
      "endLine": 146,
      "async": true,
      "params": [
        {
          "name": "scope",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "receive",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "send",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "None",
      "doc": "",
      "decorators": [],
      "callCount": 12,
      "costHints": [
        "network"
      ],
      "fingerprint": "c4afb255778e",
      "incoming": 0,
      "outgoing": 3,
      "fanOutUnique": 3
    },
    {
      "id": "app.latency:LatencyMiddleware.__call__.send_with_id",
      "name": "send_with_id",
      "qualname": "LatencyMiddleware.__call__.send_with_id",
      "module": "app.latency",
      "file": "app/latency.py",
      "line": 115,
      "endLine": 122,
      "async": true,
      "params": [
        {
          "name": "message",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "None",
      "doc": "",
      "decorators": [],
      "callCount": 4,
      "costHints": [
        "network"
      ],
      "fingerprint": "73e3c8f951a5",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.llm.base:ChatModelAdapter.provider",
      "name": "provider",
      "qualname": "ChatModelAdapter.provider",
      "module": "app.llm.base",
      "file": "app/llm/base.py",
      "line": 41,
      "endLine": 41,
      "async": false,
      "params": [],
      "returns": "str",
      "doc": "",
      "decorators": [
        "property"
      ],
      "callCount": 0,
      "costHints": [],
      "fingerprint": "18266155724e",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.llm.base:ChatModelAdapter.model_name",
      "name": "model_name",
      "qualname": "ChatModelAdapter.model_name",
      "module": "app.llm.base",
      "file": "app/llm/base.py",
      "line": 44,
      "endLine": 44,
      "async": false,
      "params": [],
      "returns": "str",
      "doc": "",
      "decorators": [
        "property"
      ],
      "callCount": 0,
      "costHints": [],
      "fingerprint": "18266155724e",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.llm.base:ChatModelAdapter.invoke",
      "name": "invoke",
      "qualname": "ChatModelAdapter.invoke",
      "module": "app.llm.base",
      "file": "app/llm/base.py",
      "line": 46,
      "endLine": 51,
      "async": false,
      "params": [
        {
          "name": "messages",
          "kind": "positional",
          "annotation": "list[BaseMessage]",
          "default": null
        },
        {
          "name": "tools",
          "kind": "keyword-only",
          "annotation": "list[dict[str, Any]] | None",
          "default": "None"
        }
      ],
      "returns": "ModelResult",
      "doc": "",
      "decorators": [],
      "callCount": 0,
      "costHints": [],
      "fingerprint": "18266155724e",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.llm.base:ChatModelAdapter.invoke_structured",
      "name": "invoke_structured",
      "qualname": "ChatModelAdapter.invoke_structured",
      "module": "app.llm.base",
      "file": "app/llm/base.py",
      "line": 53,
      "endLine": 58,
      "async": false,
      "params": [
        {
          "name": "messages",
          "kind": "positional",
          "annotation": "list[BaseMessage]",
          "default": null
        },
        {
          "name": "schema",
          "kind": "keyword-only",
          "annotation": "type[T]",
          "default": null
        }
      ],
      "returns": "StructuredModelResult[T]",
      "doc": "",
      "decorators": [],
      "callCount": 0,
      "costHints": [],
      "fingerprint": "18266155724e",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.llm.errors:normalize_provider_error",
      "name": "normalize_provider_error",
      "qualname": "normalize_provider_error",
      "module": "app.llm.errors",
      "file": "app/llm/errors.py",
      "line": 41,
      "endLine": 54,
      "async": false,
      "params": [
        {
          "name": "exc",
          "kind": "positional",
          "annotation": "Exception",
          "default": null
        }
      ],
      "returns": "ModelBackendError",
      "doc": "Translate optional provider SDK errors without importing those SDKs.",
      "decorators": [],
      "callCount": 12,
      "costHints": [
        "model",
        "network"
      ],
      "fingerprint": "b89cb5e6ab85",
      "incoming": 2,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.llm.errors:ModelResponseInvalid.__init__",
      "name": "__init__",
      "qualname": "ModelResponseInvalid.__init__",
      "module": "app.llm.errors",
      "file": "app/llm/errors.py",
      "line": 32,
      "endLine": 34,
      "async": false,
      "params": [
        {
          "name": "message",
          "kind": "positional",
          "annotation": "str",
          "default": null
        },
        {
          "name": "response",
          "kind": "keyword-only",
          "annotation": "ModelResult | None",
          "default": "None"
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 2,
      "costHints": [],
      "fingerprint": "4a26e6a83ec7",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.llm.factory:create_chat_model",
      "name": "create_chat_model",
      "qualname": "create_chat_model",
      "module": "app.llm.factory",
      "file": "app/llm/factory.py",
      "line": 25,
      "endLine": 32,
      "async": false,
      "params": [
        {
          "name": "config",
          "kind": "positional",
          "annotation": "ChatModelConfig",
          "default": null
        }
      ],
      "returns": "ChatModelAdapter",
      "doc": "",
      "decorators": [],
      "callCount": 3,
      "costHints": [
        "filesystem"
      ],
      "fingerprint": "7e8cfec6b94f",
      "incoming": 3,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.llm.factory:ensure_chat_model",
      "name": "ensure_chat_model",
      "qualname": "ensure_chat_model",
      "module": "app.llm.factory",
      "file": "app/llm/factory.py",
      "line": 35,
      "endLine": 41,
      "async": false,
      "params": [
        {
          "name": "model",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "ChatModelAdapter",
      "doc": "Accept an existing adapter or wrap a LangChain-compatible test/extension model.",
      "decorators": [],
      "callCount": 3,
      "costHints": [],
      "fingerprint": "4b926dc80724",
      "incoming": 5,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.llm.langchain:_usage",
      "name": "_usage",
      "qualname": "_usage",
      "module": "app.llm.langchain",
      "file": "app/llm/langchain.py",
      "line": 20,
      "endLine": 26,
      "async": false,
      "params": [
        {
          "name": "message",
          "kind": "positional",
          "annotation": "AIMessage | None",
          "default": null
        }
      ],
      "returns": "ModelUsage",
      "doc": "",
      "decorators": [],
      "callCount": 5,
      "costHints": [
        "model",
        "network"
      ],
      "fingerprint": "7ebb4c658aee",
      "incoming": 3,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.llm.langchain:LangChainChatAdapter.__init__",
      "name": "__init__",
      "qualname": "LangChainChatAdapter.__init__",
      "module": "app.llm.langchain",
      "file": "app/llm/langchain.py",
      "line": 32,
      "endLine": 39,
      "async": false,
      "params": [
        {
          "name": "model",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "provider",
          "kind": "keyword-only",
          "annotation": "str | None",
          "default": "None"
        },
        {
          "name": "model_name",
          "kind": "keyword-only",
          "annotation": "str | None",
          "default": "None"
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 6,
      "costHints": [
        "network"
      ],
      "fingerprint": "e46626c37681",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.llm.langchain:LangChainChatAdapter.provider",
      "name": "provider",
      "qualname": "LangChainChatAdapter.provider",
      "module": "app.llm.langchain",
      "file": "app/llm/langchain.py",
      "line": 42,
      "endLine": 43,
      "async": false,
      "params": [],
      "returns": "str",
      "doc": "",
      "decorators": [
        "property"
      ],
      "callCount": 0,
      "costHints": [],
      "fingerprint": "99c978afe4c7",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.llm.langchain:LangChainChatAdapter.model_name",
      "name": "model_name",
      "qualname": "LangChainChatAdapter.model_name",
      "module": "app.llm.langchain",
      "file": "app/llm/langchain.py",
      "line": 46,
      "endLine": 47,
      "async": false,
      "params": [],
      "returns": "str",
      "doc": "",
      "decorators": [
        "property"
      ],
      "callCount": 0,
      "costHints": [],
      "fingerprint": "2002d1d830ac",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.llm.langchain:LangChainChatAdapter.invoke",
      "name": "invoke",
      "qualname": "LangChainChatAdapter.invoke",
      "module": "app.llm.langchain",
      "file": "app/llm/langchain.py",
      "line": 49,
      "endLine": 63,
      "async": false,
      "params": [
        {
          "name": "messages",
          "kind": "positional",
          "annotation": "list[BaseMessage]",
          "default": null
        },
        {
          "name": "tools",
          "kind": "keyword-only",
          "annotation": "Any",
          "default": "None"
        }
      ],
      "returns": "ModelResult",
      "doc": "",
      "decorators": [],
      "callCount": 9,
      "costHints": [
        "model"
      ],
      "fingerprint": "13c064ab26ab",
      "incoming": 1,
      "outgoing": 3,
      "fanOutUnique": 3
    },
    {
      "id": "app.llm.langchain:LangChainChatAdapter.invoke_structured",
      "name": "invoke_structured",
      "qualname": "LangChainChatAdapter.invoke_structured",
      "module": "app.llm.langchain",
      "file": "app/llm/langchain.py",
      "line": 65,
      "endLine": 105,
      "async": false,
      "params": [
        {
          "name": "messages",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "schema",
          "kind": "keyword-only",
          "annotation": "type[T]",
          "default": null
        }
      ],
      "returns": "StructuredModelResult[T]",
      "doc": "",
      "decorators": [],
      "callCount": 18,
      "costHints": [
        "model",
        "network"
      ],
      "fingerprint": "0abdef4d5941",
      "incoming": 0,
      "outgoing": 6,
      "fanOutUnique": 4
    },
    {
      "id": "app.llm.langchain:LangChainChatAdapter._response_metadata",
      "name": "_response_metadata",
      "qualname": "LangChainChatAdapter._response_metadata",
      "module": "app.llm.langchain",
      "file": "app/llm/langchain.py",
      "line": 107,
      "endLine": 108,
      "async": false,
      "params": [
        {
          "name": "message",
          "kind": "positional",
          "annotation": "AIMessage",
          "default": null
        }
      ],
      "returns": "dict",
      "doc": "",
      "decorators": [],
      "callCount": 1,
      "costHints": [],
      "fingerprint": "7b7fe9ecb578",
      "incoming": 3,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.llm.openai:OpenAIChatAdapter.__init__",
      "name": "__init__",
      "qualname": "OpenAIChatAdapter.__init__",
      "module": "app.llm.openai",
      "file": "app/llm/openai.py",
      "line": 9,
      "endLine": 27,
      "async": false,
      "params": [
        {
          "name": "config",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 3,
      "costHints": [
        "filesystem"
      ],
      "fingerprint": "af53a2af0bf2",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.llm.openai:OpenAIChatAdapter._response_metadata",
      "name": "_response_metadata",
      "qualname": "OpenAIChatAdapter._response_metadata",
      "module": "app.llm.openai",
      "file": "app/llm/openai.py",
      "line": 29,
      "endLine": 34,
      "async": false,
      "params": [
        {
          "name": "message",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 3,
      "costHints": [
        "network"
      ],
      "fingerprint": "a76a3bcf5a22",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.llm.routing:build_routing_models",
      "name": "build_routing_models",
      "qualname": "build_routing_models",
      "module": "app.llm.routing",
      "file": "app/llm/routing.py",
      "line": 7,
      "endLine": 27,
      "async": false,
      "params": [
        {
          "name": "settings",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "callback",
          "kind": "positional",
          "annotation": "Any",
          "default": "None"
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 5,
      "costHints": [
        "filesystem",
        "model",
        "network"
      ],
      "fingerprint": "35e05b993fcc",
      "incoming": 1,
      "outgoing": 3,
      "fanOutUnique": 1
    },
    {
      "id": "app.llm.routing:build_routing_models.make",
      "name": "make",
      "qualname": "build_routing_models.make",
      "module": "app.llm.routing",
      "file": "app/llm/routing.py",
      "line": 10,
      "endLine": 21,
      "async": false,
      "params": [
        {
          "name": "model",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "output",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 2,
      "costHints": [
        "model"
      ],
      "fingerprint": "5243da7f5f22",
      "incoming": 3,
      "outgoing": 1,
      "fanOutUnique": 1
    },
    {
      "id": "app.main:create_app",
      "name": "create_app",
      "qualname": "create_app",
      "module": "app.main",
      "file": "app/main.py",
      "line": 30,
      "endLine": 134,
      "async": false,
      "params": [
        {
          "name": "settings",
          "kind": "positional",
          "annotation": "AppSettings | None",
          "default": "None"
        },
        {
          "name": "agent_service",
          "kind": "keyword-only",
          "annotation": "AgentService | None",
          "default": "None"
        },
        {
          "name": "authorization_repository",
          "kind": "keyword-only",
          "annotation": "AuthorizationRepository | None",
          "default": "None"
        },
        {
          "name": "latency_consumer",
          "kind": "keyword-only",
          "annotation": "Callable[[RequestTrace], None] | None",
          "default": "None"
        }
      ],
      "returns": "FastAPI",
      "doc": "Create the API, optionally injecting a service for isolated tests.",
      "decorators": [],
      "callCount": 7,
      "costHints": [],
      "fingerprint": "38ea47cb204c",
      "incoming": 0,
      "outgoing": 2,
      "fanOutUnique": 2
    },
    {
      "id": "app.main:create_app.health",
      "name": "health",
      "qualname": "create_app.health",
      "module": "app.main",
      "file": "app/main.py",
      "line": 56,
      "endLine": 57,
      "async": false,
      "params": [],
      "returns": "dict[str, str]",
      "doc": "",
      "decorators": [
        "app.get(\"/health\")"
      ],
      "callCount": 0,
      "costHints": [],
      "fingerprint": "5583308d54ee",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.main:create_app.session",
      "name": "session",
      "qualname": "create_app.session",
      "module": "app.main",
      "file": "app/main.py",
      "line": 60,
      "endLine": 66,
      "async": false,
      "params": [
        {
          "name": "auth_context",
          "kind": "positional",
          "annotation": "Annotated[AuthContext, Depends(get_auth_context)]",
          "default": null
        }
      ],
      "returns": "SessionResponse",
      "doc": "",
      "decorators": [
        "app.get(\"/auth/session\", response_model=SessionResponse)"
      ],
      "callCount": 3,
      "costHints": [],
      "fingerprint": "84dd152c8668",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.main:create_app.login",
      "name": "login",
      "qualname": "create_app.login",
      "module": "app.main",
      "file": "app/main.py",
      "line": 69,
      "endLine": 77,
      "async": false,
      "params": [
        {
          "name": "request_body",
          "kind": "positional",
          "annotation": "LoginRequest",
          "default": null
        },
        {
          "name": "app_settings",
          "kind": "positional",
          "annotation": "Annotated[AppSettings, Depends(get_settings)]",
          "default": null
        },
        {
          "name": "repository",
          "kind": "positional",
          "annotation": "Annotated[\n            AuthorizationRepository,\n            Depends(get_authorization_repository),\n        ]",
          "default": null
        }
      ],
      "returns": "LoginResponse",
      "doc": "",
      "decorators": [
        "app.post(\"/auth/login\", response_model=LoginResponse)"
      ],
      "callCount": 1,
      "costHints": [],
      "fingerprint": "46b907ace61a",
      "incoming": 0,
      "outgoing": 1,
      "fanOutUnique": 1
    },
    {
      "id": "app.main:create_app.chat",
      "name": "chat",
      "qualname": "create_app.chat",
      "module": "app.main",
      "file": "app/main.py",
      "line": 80,
      "endLine": 85,
      "async": false,
      "params": [
        {
          "name": "request_body",
          "kind": "positional",
          "annotation": "ChatRequest",
          "default": null
        },
        {
          "name": "auth_context",
          "kind": "positional",
          "annotation": "Annotated[AuthContext, Depends(get_chat_auth_context)]",
          "default": null
        }
      ],
      "returns": "ChatResponse",
      "doc": "",
      "decorators": [
        "app.post(\"/chat\", response_model=ChatResponse)"
      ],
      "callCount": 1,
      "costHints": [],
      "fingerprint": "03436aba1fdc",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.main:create_app.customer_payments",
      "name": "customer_payments",
      "qualname": "create_app.customer_payments",
      "module": "app.main",
      "file": "app/main.py",
      "line": 88,
      "endLine": 91,
      "async": false,
      "params": [
        {
          "name": "auth_context",
          "kind": "positional",
          "annotation": "Annotated[AuthContext, Depends(get_auth_context)]",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [
        "app.get(\"/payments\", response_model=list[ChatResponse])"
      ],
      "callCount": 1,
      "costHints": [
        "network"
      ],
      "fingerprint": "4f00d8951fa4",
      "incoming": 0,
      "outgoing": 1,
      "fanOutUnique": 1
    },
    {
      "id": "app.main:create_app.payment_reviews",
      "name": "payment_reviews",
      "qualname": "create_app.payment_reviews",
      "module": "app.main",
      "file": "app/main.py",
      "line": 94,
      "endLine": 99,
      "async": false,
      "params": [
        {
          "name": "auth_context",
          "kind": "positional",
          "annotation": "Annotated[AuthContext, Depends(get_auth_context)]",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [
        "app.get(\"/payments/reviews\", response_model=list[ChatResponse])"
      ],
      "callCount": 1,
      "costHints": [
        "network"
      ],
      "fingerprint": "5fc1db69b937",
      "incoming": 0,
      "outgoing": 1,
      "fanOutUnique": 1
    },
    {
      "id": "app.main:create_app.payment_status",
      "name": "payment_status",
      "qualname": "create_app.payment_status",
      "module": "app.main",
      "file": "app/main.py",
      "line": 102,
      "endLine": 105,
      "async": false,
      "params": [
        {
          "name": "run_id",
          "kind": "positional",
          "annotation": "str",
          "default": null
        },
        {
          "name": "auth_context",
          "kind": "positional",
          "annotation": "Annotated[AuthContext, Depends(get_auth_context)]",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [
        "app.get(\"/payments/{run_id}\", response_model=ChatResponse)"
      ],
      "callCount": 1,
      "costHints": [],
      "fingerprint": "d2517d1261cd",
      "incoming": 0,
      "outgoing": 1,
      "fanOutUnique": 1
    },
    {
      "id": "app.main:create_app.payment_decision",
      "name": "payment_decision",
      "qualname": "create_app.payment_decision",
      "module": "app.main",
      "file": "app/main.py",
      "line": 108,
      "endLine": 118,
      "async": false,
      "params": [
        {
          "name": "run_id",
          "kind": "positional",
          "annotation": "str",
          "default": null
        },
        {
          "name": "decision",
          "kind": "positional",
          "annotation": "ApprovalDecision",
          "default": null
        },
        {
          "name": "auth_context",
          "kind": "positional",
          "annotation": "Annotated[AuthContext, Depends(get_auth_context)]",
          "default": null
        },
        {
          "name": "repository",
          "kind": "positional",
          "annotation": "Annotated[\n            AuthorizationRepository, Depends(get_authorization_repository)\n        ]",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [
        "app.post(\"/payments/{run_id}/decision\", response_model=ChatResponse)"
      ],
      "callCount": 1,
      "costHints": [],
      "fingerprint": "b3110f836707",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.main:create_app.web_client",
      "name": "web_client",
      "qualname": "create_app.web_client",
      "module": "app.main",
      "file": "app/main.py",
      "line": 127,
      "endLine": 128,
      "async": false,
      "params": [],
      "returns": "FileResponse",
      "doc": "",
      "decorators": [
        "app.get(\"/\", include_in_schema=False)"
      ],
      "callCount": 1,
      "costHints": [],
      "fingerprint": "905ea92e9a44",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.main:create_app.architecture_explorer",
      "name": "architecture_explorer",
      "qualname": "create_app.architecture_explorer",
      "module": "app.main",
      "file": "app/main.py",
      "line": 131,
      "endLine": 132,
      "async": false,
      "params": [],
      "returns": "FileResponse",
      "doc": "",
      "decorators": [
        "app.get(\"/architecture\", include_in_schema=False)"
      ],
      "callCount": 1,
      "costHints": [],
      "fingerprint": "638740ced74a",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.repositories.authorization:AuthorizationRepository.resolve_principal",
      "name": "resolve_principal",
      "qualname": "AuthorizationRepository.resolve_principal",
      "module": "app.repositories.authorization",
      "file": "app/repositories/authorization.py",
      "line": 20,
      "endLine": 20,
      "async": false,
      "params": [
        {
          "name": "external_subject",
          "kind": "positional",
          "annotation": "str",
          "default": null
        }
      ],
      "returns": "AuthContext | None",
      "doc": "",
      "decorators": [],
      "callCount": 0,
      "costHints": [],
      "fingerprint": "18266155724e",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.repositories.authorization:AuthorizationRepository.resolve_login",
      "name": "resolve_login",
      "qualname": "AuthorizationRepository.resolve_login",
      "module": "app.repositories.authorization",
      "file": "app/repositories/authorization.py",
      "line": 22,
      "endLine": 22,
      "async": false,
      "params": [
        {
          "name": "username",
          "kind": "positional",
          "annotation": "str",
          "default": null
        }
      ],
      "returns": "\"LoginCredential | None\"",
      "doc": "",
      "decorators": [],
      "callCount": 0,
      "costHints": [],
      "fingerprint": "18266155724e",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.repositories.authorization:AuthorizationRepository.load_policy_snapshot",
      "name": "load_policy_snapshot",
      "qualname": "AuthorizationRepository.load_policy_snapshot",
      "module": "app.repositories.authorization",
      "file": "app/repositories/authorization.py",
      "line": 24,
      "endLine": 24,
      "async": false,
      "params": [],
      "returns": "AuthorizationPolicySnapshot",
      "doc": "",
      "decorators": [],
      "callCount": 0,
      "costHints": [],
      "fingerprint": "18266155724e",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.repositories.authorization:SqlAuthorizationRepository.__init__",
      "name": "__init__",
      "qualname": "SqlAuthorizationRepository.__init__",
      "module": "app.repositories.authorization",
      "file": "app/repositories/authorization.py",
      "line": 36,
      "endLine": 37,
      "async": false,
      "params": [
        {
          "name": "pool",
          "kind": "positional",
          "annotation": "ConnectionPool",
          "default": null
        }
      ],
      "returns": "None",
      "doc": "",
      "decorators": [],
      "callCount": 0,
      "costHints": [],
      "fingerprint": "284a0c26e2c2",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.repositories.authorization:SqlAuthorizationRepository.resolve_principal",
      "name": "resolve_principal",
      "qualname": "SqlAuthorizationRepository.resolve_principal",
      "module": "app.repositories.authorization",
      "file": "app/repositories/authorization.py",
      "line": 39,
      "endLine": 79,
      "async": false,
      "params": [
        {
          "name": "external_subject",
          "kind": "positional",
          "annotation": "str",
          "default": null
        }
      ],
      "returns": "AuthContext | None",
      "doc": "",
      "decorators": [],
      "callCount": 10,
      "costHints": [
        "database",
        "network"
      ],
      "fingerprint": "62a8f3307456",
      "incoming": 0,
      "outgoing": 3,
      "fanOutUnique": 3
    },
    {
      "id": "app.repositories.authorization:SqlAuthorizationRepository.resolve_login",
      "name": "resolve_login",
      "qualname": "SqlAuthorizationRepository.resolve_login",
      "module": "app.repositories.authorization",
      "file": "app/repositories/authorization.py",
      "line": 81,
      "endLine": 95,
      "async": false,
      "params": [
        {
          "name": "username",
          "kind": "positional",
          "annotation": "str",
          "default": null
        }
      ],
      "returns": "LoginCredential | None",
      "doc": "",
      "decorators": [],
      "callCount": 4,
      "costHints": [
        "database",
        "network"
      ],
      "fingerprint": "ea29a9db6753",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.repositories.authorization:SqlAuthorizationRepository._load_tool_permissions",
      "name": "_load_tool_permissions",
      "qualname": "SqlAuthorizationRepository._load_tool_permissions",
      "module": "app.repositories.authorization",
      "file": "app/repositories/authorization.py",
      "line": 97,
      "endLine": 118,
      "async": false,
      "params": [],
      "returns": "dict[str, frozenset[PermissionCode]]",
      "doc": "",
      "decorators": [],
      "callCount": 9,
      "costHints": [
        "database",
        "network"
      ],
      "fingerprint": "bb9401d46a52",
      "incoming": 1,
      "outgoing": 1,
      "fanOutUnique": 1
    },
    {
      "id": "app.repositories.authorization:SqlAuthorizationRepository.load_policy_snapshot",
      "name": "load_policy_snapshot",
      "qualname": "SqlAuthorizationRepository.load_policy_snapshot",
      "module": "app.repositories.authorization",
      "file": "app/repositories/authorization.py",
      "line": 120,
      "endLine": 197,
      "async": false,
      "params": [],
      "returns": "AuthorizationPolicySnapshot",
      "doc": "",
      "decorators": [],
      "callCount": 30,
      "costHints": [
        "database",
        "network"
      ],
      "fingerprint": "805878669d0d",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.retrieval.access:can_access_knowledge_document",
      "name": "can_access_knowledge_document",
      "qualname": "can_access_knowledge_document",
      "module": "app.retrieval.access",
      "file": "app/retrieval/access.py",
      "line": 8,
      "endLine": 24,
      "async": false,
      "params": [
        {
          "name": "auth_context",
          "kind": "positional",
          "annotation": "AuthContext",
          "default": null
        },
        {
          "name": "document",
          "kind": "positional",
          "annotation": "Document",
          "default": null
        }
      ],
      "returns": "bool",
      "doc": "Authorize one classified knowledge document for a trusted identity.\n\nRole metadata is compiled during ingestion. Missing or malformed metadata\nfails closed.",
      "decorators": [],
      "callCount": 5,
      "costHints": [
        "network"
      ],
      "fingerprint": "ddf59c4a4286",
      "incoming": 2,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.retrieval.access:filter_authorized_documents",
      "name": "filter_authorized_documents",
      "qualname": "filter_authorized_documents",
      "module": "app.retrieval.access",
      "file": "app/retrieval/access.py",
      "line": 27,
      "endLine": 35,
      "async": false,
      "params": [
        {
          "name": "auth_context",
          "kind": "positional",
          "annotation": "AuthContext",
          "default": null
        },
        {
          "name": "documents",
          "kind": "positional",
          "annotation": "Iterable[Document]",
          "default": null
        }
      ],
      "returns": "list[Document]",
      "doc": "Return the documents safe to index or place in the caller's context.",
      "decorators": [],
      "callCount": 1,
      "costHints": [],
      "fingerprint": "20f070698e04",
      "incoming": 3,
      "outgoing": 1,
      "fanOutUnique": 1
    },
    {
      "id": "app.retrieval.budget:SearchBudget.consume",
      "name": "consume",
      "qualname": "SearchBudget.consume",
      "module": "app.retrieval.budget",
      "file": "app/retrieval/budget.py",
      "line": 12,
      "endLine": 16,
      "async": false,
      "params": [],
      "returns": "None",
      "doc": "",
      "decorators": [],
      "callCount": 1,
      "costHints": [],
      "fingerprint": "4e2cea04d7f7",
      "incoming": 1,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.retrieval.chain:format_retrieved_chunks",
      "name": "format_retrieved_chunks",
      "qualname": "format_retrieved_chunks",
      "module": "app.retrieval.chain",
      "file": "app/retrieval/chain.py",
      "line": 16,
      "endLine": 63,
      "async": false,
      "params": [
        {
          "name": "documents",
          "kind": "positional",
          "annotation": "list[Document]",
          "default": null
        }
      ],
      "returns": "RetrievedKnowledge",
      "doc": "Turn retrieved chunks into model context and source-level citations.",
      "decorators": [],
      "callCount": 36,
      "costHints": [
        "network"
      ],
      "fingerprint": "95d0be3d066d",
      "incoming": 1,
      "outgoing": 1,
      "fanOutUnique": 1
    },
    {
      "id": "app.retrieval.chain:build_authorized_retrieval_chain",
      "name": "build_authorized_retrieval_chain",
      "qualname": "build_authorized_retrieval_chain",
      "module": "app.retrieval.chain",
      "file": "app/retrieval/chain.py",
      "line": 66,
      "endLine": 95,
      "async": false,
      "params": [
        {
          "name": "knowledge_service",
          "kind": "positional",
          "annotation": "KnowledgeRetrievalService",
          "default": null
        }
      ],
      "returns": "Runnable[AuthorizedKnowledgeSearch, RetrievedKnowledge]",
      "doc": "Retrieve authorized chunks, then format them with LCEL.",
      "decorators": [],
      "callCount": 2,
      "costHints": [],
      "fingerprint": "48738fc2d353",
      "incoming": 1,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.retrieval.chain:build_authorized_retrieval_chain.retrieve_and_format",
      "name": "retrieve_and_format",
      "qualname": "build_authorized_retrieval_chain.retrieve_and_format",
      "module": "app.retrieval.chain",
      "file": "app/retrieval/chain.py",
      "line": 70,
      "endLine": 93,
      "async": false,
      "params": [
        {
          "name": "request",
          "kind": "positional",
          "annotation": "AuthorizedKnowledgeSearch",
          "default": null
        }
      ],
      "returns": "RetrievedKnowledge",
      "doc": "",
      "decorators": [],
      "callCount": 22,
      "costHints": [
        "model",
        "network"
      ],
      "fingerprint": "0c55130b9242",
      "incoming": 0,
      "outgoing": 5,
      "fanOutUnique": 3
    },
    {
      "id": "app.retrieval.chunking:heading_slug",
      "name": "heading_slug",
      "qualname": "heading_slug",
      "module": "app.retrieval.chunking",
      "file": "app/retrieval/chunking.py",
      "line": 26,
      "endLine": 28,
      "async": false,
      "params": [
        {
          "name": "path",
          "kind": "positional",
          "annotation": "tuple[str, ...]",
          "default": null
        }
      ],
      "returns": "str",
      "doc": "",
      "decorators": [],
      "callCount": 4,
      "costHints": [],
      "fingerprint": "f1904b955b57",
      "incoming": 1,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.retrieval.chunking:SentenceChunker.__init__",
      "name": "__init__",
      "qualname": "SentenceChunker.__init__",
      "module": "app.retrieval.chunking",
      "file": "app/retrieval/chunking.py",
      "line": 34,
      "endLine": 39,
      "async": false,
      "params": [
        {
          "name": "tokenizer",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "chunk_size",
          "kind": "keyword-only",
          "annotation": "int",
          "default": "1_000"
        }
      ],
      "returns": "None",
      "doc": "",
      "decorators": [],
      "callCount": 2,
      "costHints": [],
      "fingerprint": "8fba87b71484",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.retrieval.chunking:SentenceChunker.from_pretrained",
      "name": "from_pretrained",
      "qualname": "SentenceChunker.from_pretrained",
      "module": "app.retrieval.chunking",
      "file": "app/retrieval/chunking.py",
      "line": 42,
      "endLine": 53,
      "async": false,
      "params": [
        {
          "name": "model_name",
          "kind": "positional",
          "annotation": "str",
          "default": "\"Qwen/Qwen3-Embedding-0.6B\""
        },
        {
          "name": "chunk_size",
          "kind": "keyword-only",
          "annotation": "int",
          "default": "1_000"
        }
      ],
      "returns": "SentenceChunker",
      "doc": "",
      "decorators": [
        "classmethod"
      ],
      "callCount": 2,
      "costHints": [],
      "fingerprint": "331eb30bebfe",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.retrieval.chunking:SentenceChunker.count_tokens",
      "name": "count_tokens",
      "qualname": "SentenceChunker.count_tokens",
      "module": "app.retrieval.chunking",
      "file": "app/retrieval/chunking.py",
      "line": 55,
      "endLine": 56,
      "async": false,
      "params": [
        {
          "name": "text",
          "kind": "positional",
          "annotation": "str",
          "default": null
        }
      ],
      "returns": "int",
      "doc": "",
      "decorators": [],
      "callCount": 2,
      "costHints": [],
      "fingerprint": "d1ce43736b37",
      "incoming": 4,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.retrieval.chunking:SentenceChunker.split_sentences",
      "name": "split_sentences",
      "qualname": "SentenceChunker.split_sentences",
      "module": "app.retrieval.chunking",
      "file": "app/retrieval/chunking.py",
      "line": 58,
      "endLine": 63,
      "async": false,
      "params": [
        {
          "name": "text",
          "kind": "positional",
          "annotation": "str",
          "default": null
        }
      ],
      "returns": "list[str]",
      "doc": "",
      "decorators": [],
      "callCount": 3,
      "costHints": [],
      "fingerprint": "dfe7fed727f8",
      "incoming": 2,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.retrieval.chunking:SentenceChunker.chunk",
      "name": "chunk",
      "qualname": "SentenceChunker.chunk",
      "module": "app.retrieval.chunking",
      "file": "app/retrieval/chunking.py",
      "line": 65,
      "endLine": 87,
      "async": false,
      "params": [
        {
          "name": "text",
          "kind": "positional",
          "annotation": "str",
          "default": null
        },
        {
          "name": "title",
          "kind": "keyword-only",
          "annotation": "str",
          "default": null
        }
      ],
      "returns": "list[str]",
      "doc": "Return sentence chunks without overlap or application metadata.",
      "decorators": [],
      "callCount": 9,
      "costHints": [
        "model"
      ],
      "fingerprint": "024b1f47b661",
      "incoming": 1,
      "outgoing": 3,
      "fanOutUnique": 3
    },
    {
      "id": "app.retrieval.chunking:SentenceChunker.embedding_token_count",
      "name": "embedding_token_count",
      "qualname": "SentenceChunker.embedding_token_count",
      "module": "app.retrieval.chunking",
      "file": "app/retrieval/chunking.py",
      "line": 89,
      "endLine": 91,
      "async": false,
      "params": [
        {
          "name": "chunk",
          "kind": "positional",
          "annotation": "str",
          "default": null
        },
        {
          "name": "title",
          "kind": "keyword-only",
          "annotation": "str",
          "default": null
        }
      ],
      "returns": "int",
      "doc": "Count the exact title-and-content input sent for embedding.",
      "decorators": [],
      "callCount": 1,
      "costHints": [
        "model"
      ],
      "fingerprint": "62fb7e64ed7c",
      "incoming": 1,
      "outgoing": 1,
      "fanOutUnique": 1
    },
    {
      "id": "app.retrieval.chunking:SentenceChunker._embedding_tokens",
      "name": "_embedding_tokens",
      "qualname": "SentenceChunker._embedding_tokens",
      "module": "app.retrieval.chunking",
      "file": "app/retrieval/chunking.py",
      "line": 93,
      "endLine": 94,
      "async": false,
      "params": [
        {
          "name": "title",
          "kind": "positional",
          "annotation": "str",
          "default": null
        },
        {
          "name": "text",
          "kind": "positional",
          "annotation": "str",
          "default": null
        }
      ],
      "returns": "int",
      "doc": "",
      "decorators": [],
      "callCount": 1,
      "costHints": [],
      "fingerprint": "7d53b874014a",
      "incoming": 4,
      "outgoing": 1,
      "fanOutUnique": 1
    },
    {
      "id": "app.retrieval.chunking:SentenceChunker._fit_sentence",
      "name": "_fit_sentence",
      "qualname": "SentenceChunker._fit_sentence",
      "module": "app.retrieval.chunking",
      "file": "app/retrieval/chunking.py",
      "line": 96,
      "endLine": 129,
      "async": false,
      "params": [
        {
          "name": "sentence",
          "kind": "positional",
          "annotation": "str",
          "default": null
        },
        {
          "name": "title",
          "kind": "positional",
          "annotation": "str",
          "default": null
        }
      ],
      "returns": "list[str]",
      "doc": "",
      "decorators": [],
      "callCount": 11,
      "costHints": [
        "model"
      ],
      "fingerprint": "7638c1aafc44",
      "incoming": 1,
      "outgoing": 2,
      "fanOutUnique": 1
    },
    {
      "id": "app.retrieval.chunking:StructureAwareChunker.__init__",
      "name": "__init__",
      "qualname": "StructureAwareChunker.__init__",
      "module": "app.retrieval.chunking",
      "file": "app/retrieval/chunking.py",
      "line": 135,
      "endLine": 150,
      "async": false,
      "params": [
        {
          "name": "tokenizer",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "target_size",
          "kind": "keyword-only",
          "annotation": "int",
          "default": "350"
        },
        {
          "name": "soft_limit",
          "kind": "keyword-only",
          "annotation": "int",
          "default": "500"
        },
        {
          "name": "hard_limit",
          "kind": "keyword-only",
          "annotation": "int",
          "default": "750"
        }
      ],
      "returns": "None",
      "doc": "",
      "decorators": [],
      "callCount": 3,
      "costHints": [],
      "fingerprint": "7bcb8604edb3",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.retrieval.chunking:StructureAwareChunker.from_pretrained",
      "name": "from_pretrained",
      "qualname": "StructureAwareChunker.from_pretrained",
      "module": "app.retrieval.chunking",
      "file": "app/retrieval/chunking.py",
      "line": 153,
      "endLine": 168,
      "async": false,
      "params": [
        {
          "name": "model_name",
          "kind": "positional",
          "annotation": "str",
          "default": "\"Qwen/Qwen3-Embedding-0.6B\""
        },
        {
          "name": "target_size",
          "kind": "keyword-only",
          "annotation": "int",
          "default": "350"
        },
        {
          "name": "soft_limit",
          "kind": "keyword-only",
          "annotation": "int",
          "default": "500"
        },
        {
          "name": "hard_limit",
          "kind": "keyword-only",
          "annotation": "int",
          "default": "750"
        }
      ],
      "returns": "\"StructureAwareChunker\"",
      "doc": "",
      "decorators": [
        "classmethod"
      ],
      "callCount": 2,
      "costHints": [],
      "fingerprint": "dd2cb4100619",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.retrieval.chunking:StructureAwareChunker.chunk_structured",
      "name": "chunk_structured",
      "qualname": "StructureAwareChunker.chunk_structured",
      "module": "app.retrieval.chunking",
      "file": "app/retrieval/chunking.py",
      "line": 170,
      "endLine": 193,
      "async": false,
      "params": [
        {
          "name": "text",
          "kind": "positional",
          "annotation": "str",
          "default": null
        },
        {
          "name": "title",
          "kind": "keyword-only",
          "annotation": "str",
          "default": null
        }
      ],
      "returns": "list[StructuredChunk]",
      "doc": "",
      "decorators": [],
      "callCount": 9,
      "costHints": [
        "network"
      ],
      "fingerprint": "fb5a3181e04d",
      "incoming": 1,
      "outgoing": 4,
      "fanOutUnique": 4
    },
    {
      "id": "app.retrieval.chunking:StructureAwareChunker._sections",
      "name": "_sections",
      "qualname": "StructureAwareChunker._sections",
      "module": "app.retrieval.chunking",
      "file": "app/retrieval/chunking.py",
      "line": 195,
      "endLine": 210,
      "async": false,
      "params": [
        {
          "name": "text",
          "kind": "positional",
          "annotation": "str",
          "default": null
        }
      ],
      "returns": "list[tuple[tuple[str, ...], int, int]]",
      "doc": "",
      "decorators": [],
      "callCount": 19,
      "costHints": [],
      "fingerprint": "ad6981777951",
      "incoming": 1,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.retrieval.chunking:StructureAwareChunker._trim_span",
      "name": "_trim_span",
      "qualname": "StructureAwareChunker._trim_span",
      "module": "app.retrieval.chunking",
      "file": "app/retrieval/chunking.py",
      "line": 213,
      "endLine": 218,
      "async": false,
      "params": [
        {
          "name": "text",
          "kind": "positional",
          "annotation": "str",
          "default": null
        },
        {
          "name": "start",
          "kind": "positional",
          "annotation": "int",
          "default": null
        },
        {
          "name": "end",
          "kind": "positional",
          "annotation": "int",
          "default": null
        }
      ],
      "returns": "tuple[int, int]",
      "doc": "",
      "decorators": [
        "staticmethod"
      ],
      "callCount": 2,
      "costHints": [],
      "fingerprint": "158b07b8688d",
      "incoming": 5,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.retrieval.chunking:StructureAwareChunker._context_prefix",
      "name": "_context_prefix",
      "qualname": "StructureAwareChunker._context_prefix",
      "module": "app.retrieval.chunking",
      "file": "app/retrieval/chunking.py",
      "line": 220,
      "endLine": 222,
      "async": false,
      "params": [
        {
          "name": "title",
          "kind": "positional",
          "annotation": "str",
          "default": null
        },
        {
          "name": "heading_path",
          "kind": "positional",
          "annotation": "tuple[str, ...]",
          "default": null
        }
      ],
      "returns": "str",
      "doc": "",
      "decorators": [],
      "callCount": 1,
      "costHints": [],
      "fingerprint": "967ec658da09",
      "incoming": 2,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.retrieval.chunking:StructureAwareChunker._tokens_for_span",
      "name": "_tokens_for_span",
      "qualname": "StructureAwareChunker._tokens_for_span",
      "module": "app.retrieval.chunking",
      "file": "app/retrieval/chunking.py",
      "line": 224,
      "endLine": 234,
      "async": false,
      "params": [
        {
          "name": "text",
          "kind": "positional",
          "annotation": "str",
          "default": null
        },
        {
          "name": "start",
          "kind": "positional",
          "annotation": "int",
          "default": null
        },
        {
          "name": "end",
          "kind": "positional",
          "annotation": "int",
          "default": null
        },
        {
          "name": "title",
          "kind": "positional",
          "annotation": "str",
          "default": null
        },
        {
          "name": "heading_path",
          "kind": "positional",
          "annotation": "tuple[str, ...]",
          "default": null
        }
      ],
      "returns": "int",
      "doc": "",
      "decorators": [],
      "callCount": 2,
      "costHints": [],
      "fingerprint": "50d83ef3e660",
      "incoming": 6,
      "outgoing": 2,
      "fanOutUnique": 2
    },
    {
      "id": "app.retrieval.chunking:StructureAwareChunker._block_spans",
      "name": "_block_spans",
      "qualname": "StructureAwareChunker._block_spans",
      "module": "app.retrieval.chunking",
      "file": "app/retrieval/chunking.py",
      "line": 236,
      "endLine": 250,
      "async": false,
      "params": [
        {
          "name": "text",
          "kind": "positional",
          "annotation": "str",
          "default": null
        },
        {
          "name": "start",
          "kind": "positional",
          "annotation": "int",
          "default": null
        },
        {
          "name": "end",
          "kind": "positional",
          "annotation": "int",
          "default": null
        }
      ],
      "returns": "list[tuple[int, int]]",
      "doc": "",
      "decorators": [],
      "callCount": 7,
      "costHints": [],
      "fingerprint": "9f8ab4c11876",
      "incoming": 1,
      "outgoing": 2,
      "fanOutUnique": 1
    },
    {
      "id": "app.retrieval.chunking:StructureAwareChunker._pack_blocks",
      "name": "_pack_blocks",
      "qualname": "StructureAwareChunker._pack_blocks",
      "module": "app.retrieval.chunking",
      "file": "app/retrieval/chunking.py",
      "line": 252,
      "endLine": 295,
      "async": false,
      "params": [
        {
          "name": "text",
          "kind": "positional",
          "annotation": "str",
          "default": null
        },
        {
          "name": "start",
          "kind": "positional",
          "annotation": "int",
          "default": null
        },
        {
          "name": "end",
          "kind": "positional",
          "annotation": "int",
          "default": null
        },
        {
          "name": "title",
          "kind": "positional",
          "annotation": "str",
          "default": null
        },
        {
          "name": "heading_path",
          "kind": "positional",
          "annotation": "tuple[str, ...]",
          "default": null
        }
      ],
      "returns": "list[tuple[int, int]]",
      "doc": "",
      "decorators": [],
      "callCount": 9,
      "costHints": [],
      "fingerprint": "56a2a9df963f",
      "incoming": 1,
      "outgoing": 5,
      "fanOutUnique": 3
    },
    {
      "id": "app.retrieval.chunking:StructureAwareChunker._split_oversized_block",
      "name": "_split_oversized_block",
      "qualname": "StructureAwareChunker._split_oversized_block",
      "module": "app.retrieval.chunking",
      "file": "app/retrieval/chunking.py",
      "line": 297,
      "endLine": 357,
      "async": false,
      "params": [
        {
          "name": "text",
          "kind": "positional",
          "annotation": "str",
          "default": null
        },
        {
          "name": "start",
          "kind": "positional",
          "annotation": "int",
          "default": null
        },
        {
          "name": "end",
          "kind": "positional",
          "annotation": "int",
          "default": null
        },
        {
          "name": "title",
          "kind": "positional",
          "annotation": "str",
          "default": null
        },
        {
          "name": "heading_path",
          "kind": "positional",
          "annotation": "tuple[str, ...]",
          "default": null
        }
      ],
      "returns": "list[tuple[int, int]]",
      "doc": "",
      "decorators": [],
      "callCount": 23,
      "costHints": [],
      "fingerprint": "65634900d90d",
      "incoming": 1,
      "outgoing": 7,
      "fanOutUnique": 4
    },
    {
      "id": "app.retrieval.chunking:StructureAwareChunker._split_raw_tokens",
      "name": "_split_raw_tokens",
      "qualname": "StructureAwareChunker._split_raw_tokens",
      "module": "app.retrieval.chunking",
      "file": "app/retrieval/chunking.py",
      "line": 359,
      "endLine": 389,
      "async": false,
      "params": [
        {
          "name": "text",
          "kind": "positional",
          "annotation": "str",
          "default": null
        },
        {
          "name": "start",
          "kind": "positional",
          "annotation": "int",
          "default": null
        },
        {
          "name": "end",
          "kind": "positional",
          "annotation": "int",
          "default": null
        },
        {
          "name": "title",
          "kind": "positional",
          "annotation": "str",
          "default": null
        },
        {
          "name": "heading_path",
          "kind": "positional",
          "annotation": "tuple[str, ...]",
          "default": null
        }
      ],
      "returns": "list[tuple[int, int]]",
      "doc": "",
      "decorators": [],
      "callCount": 11,
      "costHints": [],
      "fingerprint": "44667c8c0fdb",
      "incoming": 2,
      "outgoing": 3,
      "fanOutUnique": 3
    },
    {
      "id": "app.retrieval.dense:cosine_scores",
      "name": "cosine_scores",
      "qualname": "cosine_scores",
      "module": "app.retrieval.dense",
      "file": "app/retrieval/dense.py",
      "line": 7,
      "endLine": 23,
      "async": false,
      "params": [
        {
          "name": "vectors",
          "kind": "positional",
          "annotation": "ArrayLike",
          "default": null
        },
        {
          "name": "query",
          "kind": "positional",
          "annotation": "ArrayLike",
          "default": null
        }
      ],
      "returns": "np.ndarray",
      "doc": "Compute cosine similarity with a matrix @ vector operation.\n\nNormalize explicitly so stored embedding magnitudes cannot affect ranking.\nZero vectors contribute zero similarity.",
      "decorators": [],
      "callCount": 11,
      "costHints": [],
      "fingerprint": "19aae9cc2d5e",
      "incoming": 1,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.retrieval.hierarchy:build_knowledge_hierarchy",
      "name": "build_knowledge_hierarchy",
      "qualname": "build_knowledge_hierarchy",
      "module": "app.retrieval.hierarchy",
      "file": "app/retrieval/hierarchy.py",
      "line": 81,
      "endLine": 161,
      "async": false,
      "params": [
        {
          "name": "documents",
          "kind": "positional",
          "annotation": "list[KnowledgeDocument]",
          "default": null
        },
        {
          "name": "catalog",
          "kind": "positional",
          "annotation": "dict[str, KnowledgeMetadata]",
          "default": null
        },
        {
          "name": "chunker",
          "kind": "positional",
          "annotation": "StructureAwareChunker",
          "default": null
        },
        {
          "name": "policy",
          "kind": "positional",
          "annotation": "AuthorizationPolicySnapshot | None",
          "default": null
        }
      ],
      "returns": "KnowledgeHierarchy",
      "doc": "Build without combining source text; metadata review never blocks storage.\n\nAn offline export without SQL policy has empty allowed roles and is marked\npending authorization. Database ingestion always supplies the trusted policy.",
      "decorators": [],
      "callCount": 43,
      "costHints": [
        "model"
      ],
      "fingerprint": "7028b5d54d06",
      "incoming": 0,
      "outgoing": 3,
      "fanOutUnique": 3
    },
    {
      "id": "app.retrieval.hierarchy:KnowledgeHierarchy.export",
      "name": "export",
      "qualname": "KnowledgeHierarchy.export",
      "module": "app.retrieval.hierarchy",
      "file": "app/retrieval/hierarchy.py",
      "line": 67,
      "endLine": 78,
      "async": false,
      "params": [],
      "returns": "dict",
      "doc": "",
      "decorators": [],
      "callCount": 4,
      "costHints": [],
      "fingerprint": "293cc33030a6",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.retrieval.hierarchy_store:PgKnowledgeHierarchyStore.__init__",
      "name": "__init__",
      "qualname": "PgKnowledgeHierarchyStore.__init__",
      "module": "app.retrieval.hierarchy_store",
      "file": "app/retrieval/hierarchy_store.py",
      "line": 13,
      "endLine": 24,
      "async": false,
      "params": [
        {
          "name": "pool",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "index_table",
          "kind": "positional",
          "annotation": "str",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 4,
      "costHints": [],
      "fingerprint": "ffb7ee2fb69d",
      "incoming": 0,
      "outgoing": 1,
      "fanOutUnique": 1
    },
    {
      "id": "app.retrieval.hierarchy_store:PgKnowledgeHierarchyStore.ensure_schema",
      "name": "ensure_schema",
      "qualname": "PgKnowledgeHierarchyStore.ensure_schema",
      "module": "app.retrieval.hierarchy_store",
      "file": "app/retrieval/hierarchy_store.py",
      "line": 26,
      "endLine": 88,
      "async": false,
      "params": [],
      "returns": "Any",
      "doc": "Sources and verbatim section revisions are append-only during rebuilds.",
      "decorators": [],
      "callCount": 22,
      "costHints": [
        "database"
      ],
      "fingerprint": "dbfb9c9a1047",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.retrieval.hierarchy_store:PgKnowledgeHierarchyStore.persist",
      "name": "persist",
      "qualname": "PgKnowledgeHierarchyStore.persist",
      "module": "app.retrieval.hierarchy_store",
      "file": "app/retrieval/hierarchy_store.py",
      "line": 90,
      "endLine": 128,
      "async": false,
      "params": [
        {
          "name": "connection",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "hierarchy",
          "kind": "positional",
          "annotation": "KnowledgeHierarchy",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "Participate in the embedding-index replacement transaction.",
      "decorators": [],
      "callCount": 19,
      "costHints": [
        "database"
      ],
      "fingerprint": "535a0e31788a",
      "incoming": 1,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.retrieval.hierarchy_store:PgKnowledgeHierarchyStore._active_source_clause",
      "name": "_active_source_clause",
      "qualname": "PgKnowledgeHierarchyStore._active_source_clause",
      "module": "app.retrieval.hierarchy_store",
      "file": "app/retrieval/hierarchy_store.py",
      "line": 130,
      "endLine": 140,
      "async": false,
      "params": [],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 2,
      "costHints": [],
      "fingerprint": "800609ef128a",
      "incoming": 3,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.retrieval.hierarchy_store:PgKnowledgeHierarchyStore.source_documents",
      "name": "source_documents",
      "qualname": "PgKnowledgeHierarchyStore.source_documents",
      "module": "app.retrieval.hierarchy_store",
      "file": "app/retrieval/hierarchy_store.py",
      "line": 142,
      "endLine": 160,
      "async": false,
      "params": [
        {
          "name": "auth",
          "kind": "positional",
          "annotation": "AuthContext",
          "default": null
        },
        {
          "name": "entity_id",
          "kind": "keyword-only",
          "annotation": "str | None",
          "default": "None"
        },
        {
          "name": "source_document_id",
          "kind": "keyword-only",
          "annotation": "str | None",
          "default": "None"
        }
      ],
      "returns": "list[dict]",
      "doc": "Only return sources currently active and allowed to this identity.",
      "decorators": [],
      "callCount": 18,
      "costHints": [
        "database",
        "network"
      ],
      "fingerprint": "ed0601d7fdd7",
      "incoming": 1,
      "outgoing": 1,
      "fanOutUnique": 1
    },
    {
      "id": "app.retrieval.hierarchy_store:PgKnowledgeHierarchyStore.source_sections",
      "name": "source_sections",
      "qualname": "PgKnowledgeHierarchyStore.source_sections",
      "module": "app.retrieval.hierarchy_store",
      "file": "app/retrieval/hierarchy_store.py",
      "line": 162,
      "endLine": 180,
      "async": false,
      "params": [
        {
          "name": "auth",
          "kind": "positional",
          "annotation": "AuthContext",
          "default": null
        },
        {
          "name": "source_document_id",
          "kind": "positional",
          "annotation": "str",
          "default": null
        }
      ],
      "returns": "list[dict]",
      "doc": "Return active verbatim child sections in their original source order.",
      "decorators": [],
      "callCount": 11,
      "costHints": [
        "database",
        "network"
      ],
      "fingerprint": "655aed6d0253",
      "incoming": 1,
      "outgoing": 1,
      "fanOutUnique": 1
    },
    {
      "id": "app.retrieval.hierarchy_store:PgKnowledgeHierarchyStore.entity_documents",
      "name": "entity_documents",
      "qualname": "PgKnowledgeHierarchyStore.entity_documents",
      "module": "app.retrieval.hierarchy_store",
      "file": "app/retrieval/hierarchy_store.py",
      "line": 182,
      "endLine": 194,
      "async": false,
      "params": [
        {
          "name": "auth",
          "kind": "positional",
          "annotation": "AuthContext",
          "default": null
        }
      ],
      "returns": "list[dict]",
      "doc": "Discover logical parents without exposing inaccessible source aliases.",
      "decorators": [],
      "callCount": 9,
      "costHints": [
        "database",
        "network"
      ],
      "fingerprint": "9028db8cb6f2",
      "incoming": 1,
      "outgoing": 1,
      "fanOutUnique": 1
    },
    {
      "id": "app.retrieval.hierarchy_store:PgKnowledgeHierarchyStore.__init__.table_name",
      "name": "table_name",
      "qualname": "PgKnowledgeHierarchyStore.__init__.table_name",
      "module": "app.retrieval.hierarchy_store",
      "file": "app/retrieval/hierarchy_store.py",
      "line": 16,
      "endLine": 21,
      "async": false,
      "params": [
        {
          "name": "kind",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 7,
      "costHints": [],
      "fingerprint": "bbed1d4517da",
      "incoming": 1,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.retrieval.hybrid:_chunk_id",
      "name": "_chunk_id",
      "qualname": "_chunk_id",
      "module": "app.retrieval.hybrid",
      "file": "app/retrieval/hybrid.py",
      "line": 103,
      "endLine": 104,
      "async": false,
      "params": [
        {
          "name": "document",
          "kind": "positional",
          "annotation": "Document",
          "default": null
        }
      ],
      "returns": "str",
      "doc": "",
      "decorators": [],
      "callCount": 2,
      "costHints": [
        "network"
      ],
      "fingerprint": "b09f446a2460",
      "incoming": 5,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.retrieval.hybrid:_searchable_header",
      "name": "_searchable_header",
      "qualname": "_searchable_header",
      "module": "app.retrieval.hybrid",
      "file": "app/retrieval/hybrid.py",
      "line": 107,
      "endLine": 116,
      "async": false,
      "params": [
        {
          "name": "document",
          "kind": "positional",
          "annotation": "Document",
          "default": null
        }
      ],
      "returns": "str",
      "doc": "",
      "decorators": [],
      "callCount": 23,
      "costHints": [
        "network"
      ],
      "fingerprint": "9bbeffa0b0af",
      "incoming": 2,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.retrieval.hybrid:_rank_exact",
      "name": "_rank_exact",
      "qualname": "_rank_exact",
      "module": "app.retrieval.hybrid",
      "file": "app/retrieval/hybrid.py",
      "line": 119,
      "endLine": 133,
      "async": false,
      "params": [
        {
          "name": "documents",
          "kind": "positional",
          "annotation": "list[Document]",
          "default": null
        },
        {
          "name": "query",
          "kind": "positional",
          "annotation": "str",
          "default": null
        }
      ],
      "returns": "list[Document]",
      "doc": "",
      "decorators": [],
      "callCount": 21,
      "costHints": [
        "network"
      ],
      "fingerprint": "bba7d9998c0a",
      "incoming": 1,
      "outgoing": 4,
      "fanOutUnique": 3
    },
    {
      "id": "app.retrieval.hybrid:_valid_now",
      "name": "_valid_now",
      "qualname": "_valid_now",
      "module": "app.retrieval.hybrid",
      "file": "app/retrieval/hybrid.py",
      "line": 136,
      "endLine": 145,
      "async": false,
      "params": [
        {
          "name": "document",
          "kind": "positional",
          "annotation": "Document",
          "default": null
        },
        {
          "name": "hints",
          "kind": "positional",
          "annotation": "KnowledgeMetadataHints | None",
          "default": null
        }
      ],
      "returns": "bool",
      "doc": "",
      "decorators": [],
      "callCount": 8,
      "costHints": [
        "network"
      ],
      "fingerprint": "1aa3d9893949",
      "incoming": 1,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.retrieval.hybrid:_reviewed",
      "name": "_reviewed",
      "qualname": "_reviewed",
      "module": "app.retrieval.hybrid",
      "file": "app/retrieval/hybrid.py",
      "line": 148,
      "endLine": 154,
      "async": false,
      "params": [
        {
          "name": "document",
          "kind": "positional",
          "annotation": "Document",
          "default": null
        },
        {
          "name": "field",
          "kind": "positional",
          "annotation": "str",
          "default": null
        }
      ],
      "returns": "bool",
      "doc": "",
      "decorators": [],
      "callCount": 4,
      "costHints": [
        "network"
      ],
      "fingerprint": "09a99d81b525",
      "incoming": 1,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.retrieval.hybrid:_apply_reviewed_filters",
      "name": "_apply_reviewed_filters",
      "qualname": "_apply_reviewed_filters",
      "module": "app.retrieval.hybrid",
      "file": "app/retrieval/hybrid.py",
      "line": 157,
      "endLine": 184,
      "async": false,
      "params": [
        {
          "name": "documents",
          "kind": "positional",
          "annotation": "list[Document]",
          "default": null
        },
        {
          "name": "hints",
          "kind": "positional",
          "annotation": "KnowledgeMetadataHints | None",
          "default": null
        }
      ],
      "returns": "list[Document]",
      "doc": "",
      "decorators": [],
      "callCount": 1,
      "costHints": [],
      "fingerprint": "553052c80757",
      "incoming": 1,
      "outgoing": 1,
      "fanOutUnique": 1
    },
    {
      "id": "app.retrieval.hybrid:_diversify",
      "name": "_diversify",
      "qualname": "_diversify",
      "module": "app.retrieval.hybrid",
      "file": "app/retrieval/hybrid.py",
      "line": 187,
      "endLine": 221,
      "async": false,
      "params": [
        {
          "name": "documents",
          "kind": "positional",
          "annotation": "list[Document]",
          "default": null
        },
        {
          "name": "mode",
          "kind": "positional",
          "annotation": "RetrievalMode",
          "default": null
        },
        {
          "name": "limit",
          "kind": "positional",
          "annotation": "int",
          "default": null
        }
      ],
      "returns": "list[Document]",
      "doc": "",
      "decorators": [],
      "callCount": 17,
      "costHints": [
        "network"
      ],
      "fingerprint": "4f87cfd2f6a9",
      "incoming": 1,
      "outgoing": 1,
      "fanOutUnique": 1
    },
    {
      "id": "app.retrieval.hybrid:_has_metadata_hints",
      "name": "_has_metadata_hints",
      "qualname": "_has_metadata_hints",
      "module": "app.retrieval.hybrid",
      "file": "app/retrieval/hybrid.py",
      "line": 224,
      "endLine": 228,
      "async": false,
      "params": [
        {
          "name": "hints",
          "kind": "positional",
          "annotation": "KnowledgeMetadataHints",
          "default": null
        }
      ],
      "returns": "bool",
      "doc": "",
      "decorators": [],
      "callCount": 1,
      "costHints": [],
      "fingerprint": "6524baa1250a",
      "incoming": 2,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.retrieval.hybrid:_rank_metadata",
      "name": "_rank_metadata",
      "qualname": "_rank_metadata",
      "module": "app.retrieval.hybrid",
      "file": "app/retrieval/hybrid.py",
      "line": 231,
      "endLine": 273,
      "async": false,
      "params": [
        {
          "name": "documents",
          "kind": "positional",
          "annotation": "list[Document]",
          "default": null
        },
        {
          "name": "hints",
          "kind": "positional",
          "annotation": "KnowledgeMetadataHints",
          "default": null
        }
      ],
      "returns": "tuple[list[Document], dict[str, dict]]",
      "doc": "",
      "decorators": [],
      "callCount": 22,
      "costHints": [
        "network"
      ],
      "fingerprint": "e4ba6359a82b",
      "incoming": 2,
      "outgoing": 1,
      "fanOutUnique": 1
    },
    {
      "id": "app.retrieval.hybrid:HybridKnowledgeStore.__init__",
      "name": "__init__",
      "qualname": "HybridKnowledgeStore.__init__",
      "module": "app.retrieval.hybrid",
      "file": "app/retrieval/hybrid.py",
      "line": 22,
      "endLine": 38,
      "async": false,
      "params": [
        {
          "name": "store",
          "kind": "positional",
          "annotation": "PgVectorKnowledgeStore",
          "default": null
        },
        {
          "name": "candidate_pool_size",
          "kind": "keyword-only",
          "annotation": "int",
          "default": "100"
        },
        {
          "name": "rrf_k",
          "kind": "keyword-only",
          "annotation": "int",
          "default": "60"
        },
        {
          "name": "dense_weight",
          "kind": "keyword-only",
          "annotation": "float",
          "default": "0.95"
        },
        {
          "name": "metadata_weight",
          "kind": "keyword-only",
          "annotation": "float",
          "default": "0.40"
        },
        {
          "name": "bm25_k1",
          "kind": "keyword-only",
          "annotation": "float",
          "default": "2.0"
        },
        {
          "name": "bm25_b",
          "kind": "keyword-only",
          "annotation": "float",
          "default": "1.0"
        },
        {
          "name": "bm25_epsilon",
          "kind": "keyword-only",
          "annotation": "float",
          "default": "0.0"
        },
        {
          "name": "design",
          "kind": "keyword-only",
          "annotation": "str",
          "default": "\"hierarchical\""
        }
      ],
      "returns": "None",
      "doc": "",
      "decorators": [],
      "callCount": 3,
      "costHints": [],
      "fingerprint": "7ba0261d527b",
      "incoming": 0,
      "outgoing": 1,
      "fanOutUnique": 1
    },
    {
      "id": "app.retrieval.hybrid:HybridKnowledgeStore.search",
      "name": "search",
      "qualname": "HybridKnowledgeStore.search",
      "module": "app.retrieval.hybrid",
      "file": "app/retrieval/hybrid.py",
      "line": 40,
      "endLine": 100,
      "async": false,
      "params": [
        {
          "name": "auth_context",
          "kind": "positional",
          "annotation": "AuthContext",
          "default": null
        },
        {
          "name": "query",
          "kind": "positional",
          "annotation": "str",
          "default": null
        },
        {
          "name": "top_k",
          "kind": "positional",
          "annotation": "int",
          "default": null
        },
        {
          "name": "metadata_hints",
          "kind": "positional",
          "annotation": "KnowledgeMetadataHints | None",
          "default": "None"
        },
        {
          "name": "retrieval_mode",
          "kind": "positional",
          "annotation": "RetrievalMode",
          "default": "RetrievalMode.FOCUSED"
        }
      ],
      "returns": "list[Document]",
      "doc": "",
      "decorators": [],
      "callCount": 43,
      "costHints": [
        "model"
      ],
      "fingerprint": "6f6a33f31d9b",
      "incoming": 0,
      "outgoing": 24,
      "fanOutUnique": 14
    },
    {
      "id": "app.retrieval.hybrid:_apply_reviewed_filters.accepted",
      "name": "accepted",
      "qualname": "_apply_reviewed_filters.accepted",
      "module": "app.retrieval.hybrid",
      "file": "app/retrieval/hybrid.py",
      "line": 162,
      "endLine": 182,
      "async": false,
      "params": [
        {
          "name": "document",
          "kind": "positional",
          "annotation": "Document",
          "default": null
        }
      ],
      "returns": "bool",
      "doc": "",
      "decorators": [],
      "callCount": 13,
      "costHints": [
        "network"
      ],
      "fingerprint": "d858b64dcda9",
      "incoming": 1,
      "outgoing": 1,
      "fanOutUnique": 1
    },
    {
      "id": "app.retrieval.loaders:_load_models",
      "name": "_load_models",
      "qualname": "_load_models",
      "module": "app.retrieval.loaders",
      "file": "app/retrieval/loaders.py",
      "line": 12,
      "endLine": 26,
      "async": false,
      "params": [
        {
          "name": "directory",
          "kind": "positional",
          "annotation": "Path",
          "default": null
        },
        {
          "name": "model_type",
          "kind": "positional",
          "annotation": "type[ModelT]",
          "default": null
        }
      ],
      "returns": "list[ModelT]",
      "doc": "",
      "decorators": [],
      "callCount": 9,
      "costHints": [
        "filesystem",
        "model"
      ],
      "fingerprint": "947953d900c8",
      "incoming": 1,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.retrieval.loaders:load_knowledge_documents",
      "name": "load_knowledge_documents",
      "qualname": "load_knowledge_documents",
      "module": "app.retrieval.loaders",
      "file": "app/retrieval/loaders.py",
      "line": 29,
      "endLine": 35,
      "async": false,
      "params": [
        {
          "name": "directory",
          "kind": "positional",
          "annotation": "Path",
          "default": null
        }
      ],
      "returns": "list[KnowledgeDocument]",
      "doc": "Load source documents for offline ingestion or benchmark evaluation.\n\nA persistent vector database does not call this function on user requests;\nit is only needed when building or rebuilding the index.",
      "decorators": [],
      "callCount": 1,
      "costHints": [
        "model"
      ],
      "fingerprint": "b396a8a1d8e9",
      "incoming": 0,
      "outgoing": 1,
      "fanOutUnique": 1
    },
    {
      "id": "app.retrieval.loaders:load_knowledge_metadata_catalog",
      "name": "load_knowledge_metadata_catalog",
      "qualname": "load_knowledge_metadata_catalog",
      "module": "app.retrieval.loaders",
      "file": "app/retrieval/loaders.py",
      "line": 38,
      "endLine": 65,
      "async": false,
      "params": [
        {
          "name": "path",
          "kind": "positional",
          "annotation": "Path",
          "default": null
        },
        {
          "name": "documents",
          "kind": "positional",
          "annotation": "list[KnowledgeDocument]",
          "default": null
        }
      ],
      "returns": "dict[str, KnowledgeMetadata]",
      "doc": "Load a complete sidecar and reject duplicate, missing, or unknown IDs.",
      "decorators": [],
      "callCount": 8,
      "costHints": [
        "filesystem"
      ],
      "fingerprint": "10b6de4f37d9",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.retrieval.loaders:load_knowledge_metadata_catalog.reject_duplicate_keys",
      "name": "reject_duplicate_keys",
      "qualname": "load_knowledge_metadata_catalog.reject_duplicate_keys",
      "module": "app.retrieval.loaders",
      "file": "app/retrieval/loaders.py",
      "line": 44,
      "endLine": 50,
      "async": false,
      "params": [
        {
          "name": "pairs",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 1,
      "costHints": [],
      "fingerprint": "ed1c3e434403",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.retrieval.pgvector_store:PgVectorKnowledgeStore.__init__",
      "name": "__init__",
      "qualname": "PgVectorKnowledgeStore.__init__",
      "module": "app.retrieval.pgvector_store",
      "file": "app/retrieval/pgvector_store.py",
      "line": 24,
      "endLine": 36,
      "async": false,
      "params": [
        {
          "name": "pool",
          "kind": "positional",
          "annotation": "ConnectionPool",
          "default": null
        },
        {
          "name": "embeddings",
          "kind": "positional",
          "annotation": "Embeddings",
          "default": null
        },
        {
          "name": "table_name",
          "kind": "keyword-only",
          "annotation": "str",
          "default": "\"knowledge_documents\""
        },
        {
          "name": "hierarchical",
          "kind": "keyword-only",
          "annotation": "bool",
          "default": "False"
        }
      ],
      "returns": "None",
      "doc": "",
      "decorators": [],
      "callCount": 2,
      "costHints": [],
      "fingerprint": "4a17dd05014a",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.retrieval.pgvector_store:PgVectorKnowledgeStore.ensure_schema",
      "name": "ensure_schema",
      "qualname": "PgVectorKnowledgeStore.ensure_schema",
      "module": "app.retrieval.pgvector_store",
      "file": "app/retrieval/pgvector_store.py",
      "line": 38,
      "endLine": 150,
      "async": false,
      "params": [
        {
          "name": "recreate",
          "kind": "keyword-only",
          "annotation": "bool",
          "default": "False"
        },
        {
          "name": "dimensions",
          "kind": "keyword-only",
          "annotation": "int | None",
          "default": "None"
        }
      ],
      "returns": "None",
      "doc": "Create or validate the table used by the offline ingestion job.\n\nThe database must already have the ``vector`` extension enabled. The\nFastAPI runtime never calls this method.",
      "decorators": [],
      "callCount": 40,
      "costHints": [
        "database",
        "model",
        "network"
      ],
      "fingerprint": "ecb842ac9c25",
      "incoming": 0,
      "outgoing": 1,
      "fanOutUnique": 1
    },
    {
      "id": "app.retrieval.pgvector_store:PgVectorKnowledgeStore.replace_index",
      "name": "replace_index",
      "qualname": "PgVectorKnowledgeStore.replace_index",
      "module": "app.retrieval.pgvector_store",
      "file": "app/retrieval/pgvector_store.py",
      "line": 152,
      "endLine": 211,
      "async": false,
      "params": [
        {
          "name": "documents",
          "kind": "positional",
          "annotation": "Iterable[Document]",
          "default": null
        },
        {
          "name": "batch_size",
          "kind": "keyword-only",
          "annotation": "int",
          "default": "64"
        },
        {
          "name": "progress_callback",
          "kind": "keyword-only",
          "annotation": "Callable[[int], None] | None",
          "default": "None"
        },
        {
          "name": "hierarchy",
          "kind": "keyword-only",
          "annotation": "KnowledgeHierarchy | None",
          "default": "None"
        }
      ],
      "returns": "int",
      "doc": "Embed all chunks, then atomically replace the complete chunk index.",
      "decorators": [],
      "callCount": 26,
      "costHints": [
        "database",
        "model"
      ],
      "fingerprint": "4b54a47808b3",
      "incoming": 0,
      "outgoing": 3,
      "fanOutUnique": 3
    },
    {
      "id": "app.retrieval.pgvector_store:PgVectorKnowledgeStore.list_entities",
      "name": "list_entities",
      "qualname": "PgVectorKnowledgeStore.list_entities",
      "module": "app.retrieval.pgvector_store",
      "file": "app/retrieval/pgvector_store.py",
      "line": 213,
      "endLine": 214,
      "async": false,
      "params": [
        {
          "name": "auth_context",
          "kind": "positional",
          "annotation": "AuthContext",
          "default": null
        }
      ],
      "returns": "list[dict]",
      "doc": "",
      "decorators": [],
      "callCount": 1,
      "costHints": [],
      "fingerprint": "85c3b6934e13",
      "incoming": 0,
      "outgoing": 1,
      "fanOutUnique": 1
    },
    {
      "id": "app.retrieval.pgvector_store:PgVectorKnowledgeStore.get_source_documents",
      "name": "get_source_documents",
      "qualname": "PgVectorKnowledgeStore.get_source_documents",
      "module": "app.retrieval.pgvector_store",
      "file": "app/retrieval/pgvector_store.py",
      "line": 216,
      "endLine": 219,
      "async": false,
      "params": [
        {
          "name": "auth_context",
          "kind": "positional",
          "annotation": "AuthContext",
          "default": null
        },
        {
          "name": "entity_id",
          "kind": "keyword-only",
          "annotation": "str | None",
          "default": "None"
        },
        {
          "name": "source_document_id",
          "kind": "keyword-only",
          "annotation": "str | None",
          "default": "None"
        }
      ],
      "returns": "list[dict]",
      "doc": "",
      "decorators": [],
      "callCount": 1,
      "costHints": [],
      "fingerprint": "61f62adb3191",
      "incoming": 0,
      "outgoing": 1,
      "fanOutUnique": 1
    },
    {
      "id": "app.retrieval.pgvector_store:PgVectorKnowledgeStore.get_source_sections",
      "name": "get_source_sections",
      "qualname": "PgVectorKnowledgeStore.get_source_sections",
      "module": "app.retrieval.pgvector_store",
      "file": "app/retrieval/pgvector_store.py",
      "line": 221,
      "endLine": 222,
      "async": false,
      "params": [
        {
          "name": "auth_context",
          "kind": "positional",
          "annotation": "AuthContext",
          "default": null
        },
        {
          "name": "source_document_id",
          "kind": "positional",
          "annotation": "str",
          "default": null
        }
      ],
      "returns": "list[dict]",
      "doc": "",
      "decorators": [],
      "callCount": 1,
      "costHints": [],
      "fingerprint": "95a6a020fe32",
      "incoming": 0,
      "outgoing": 1,
      "fanOutUnique": 1
    },
    {
      "id": "app.retrieval.pgvector_store:PgVectorKnowledgeStore.search_corpus",
      "name": "search_corpus",
      "qualname": "PgVectorKnowledgeStore.search_corpus",
      "module": "app.retrieval.pgvector_store",
      "file": "app/retrieval/pgvector_store.py",
      "line": 224,
      "endLine": 274,
      "async": false,
      "params": [
        {
          "name": "auth_context",
          "kind": "positional",
          "annotation": "AuthContext",
          "default": null
        },
        {
          "name": "query",
          "kind": "positional",
          "annotation": "str",
          "default": null
        }
      ],
      "returns": "list[Document]",
      "doc": "Rank an authorized SQL snapshot using exact NumPy matrix multiplication.\n\nReuse persisted embeddings without re-embedding documents. Fetch on each\nrequest so corpus and access changes are immediately visible to BM25.",
      "decorators": [],
      "callCount": 23,
      "costHints": [
        "database",
        "model",
        "network"
      ],
      "fingerprint": "6ddbc8f3e744",
      "incoming": 1,
      "outgoing": 5,
      "fanOutUnique": 4
    },
    {
      "id": "app.retrieval.pgvector_store:PgVectorKnowledgeStore._to_row",
      "name": "_to_row",
      "qualname": "PgVectorKnowledgeStore._to_row",
      "module": "app.retrieval.pgvector_store",
      "file": "app/retrieval/pgvector_store.py",
      "line": 277,
      "endLine": 302,
      "async": false,
      "params": [
        {
          "name": "document",
          "kind": "positional",
          "annotation": "Document",
          "default": null
        },
        {
          "name": "vector",
          "kind": "positional",
          "annotation": "list[float]",
          "default": null
        }
      ],
      "returns": "tuple[str, str, str, Jsonb, list[str], Vector]",
      "doc": "",
      "decorators": [
        "staticmethod"
      ],
      "callCount": 14,
      "costHints": [
        "network"
      ],
      "fingerprint": "2f6bbcd813f9",
      "incoming": 1,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.retrieval.ranking:lexical_tokenize",
      "name": "lexical_tokenize",
      "qualname": "lexical_tokenize",
      "module": "app.retrieval.ranking",
      "file": "app/retrieval/ranking.py",
      "line": 14,
      "endLine": 16,
      "async": false,
      "params": [
        {
          "name": "text",
          "kind": "positional",
          "annotation": "str",
          "default": null
        }
      ],
      "returns": "list[str]",
      "doc": "Normalize text into lowercase alphanumeric BM25 terms.",
      "decorators": [],
      "callCount": 2,
      "costHints": [],
      "fingerprint": "e69885cfab10",
      "incoming": 4,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.retrieval.ranking:build_bm25_retriever",
      "name": "build_bm25_retriever",
      "qualname": "build_bm25_retriever",
      "module": "app.retrieval.ranking",
      "file": "app/retrieval/ranking.py",
      "line": 19,
      "endLine": 60,
      "async": false,
      "params": [
        {
          "name": "documents",
          "kind": "positional",
          "annotation": "list[Document]",
          "default": null
        },
        {
          "name": "candidate_k",
          "kind": "keyword-only",
          "annotation": "int",
          "default": null
        },
        {
          "name": "matches_only",
          "kind": "keyword-only",
          "annotation": "bool",
          "default": "False"
        },
        {
          "name": "k1",
          "kind": "keyword-only",
          "annotation": "float",
          "default": "1.5"
        },
        {
          "name": "b",
          "kind": "keyword-only",
          "annotation": "float",
          "default": "0.75"
        },
        {
          "name": "epsilon",
          "kind": "keyword-only",
          "annotation": "float",
          "default": "0.25"
        }
      ],
      "returns": "LangChainRetriever",
      "doc": "Build an LCEL-compatible BM25 retriever without legacy wrappers.",
      "decorators": [],
      "callCount": 16,
      "costHints": [],
      "fingerprint": "d29388fb9bee",
      "incoming": 3,
      "outgoing": 1,
      "fanOutUnique": 1
    },
    {
      "id": "app.retrieval.ranking:fuse_rankings",
      "name": "fuse_rankings",
      "qualname": "fuse_rankings",
      "module": "app.retrieval.ranking",
      "file": "app/retrieval/ranking.py",
      "line": 63,
      "endLine": 95,
      "async": false,
      "params": [
        {
          "name": "rankings",
          "kind": "positional",
          "annotation": "tuple[tuple[float, list[Document]], ...]",
          "default": null
        },
        {
          "name": "rrf_k",
          "kind": "keyword-only",
          "annotation": "int",
          "default": "60"
        }
      ],
      "returns": "list[Document]",
      "doc": "Merge chunk rankings, counting each chunk once per ranking.",
      "decorators": [],
      "callCount": 11,
      "costHints": [
        "network"
      ],
      "fingerprint": "75273eb47535",
      "incoming": 2,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.retrieval.ranking:build_bm25_retriever.retrieve",
      "name": "retrieve",
      "qualname": "build_bm25_retriever.retrieve",
      "module": "app.retrieval.ranking",
      "file": "app/retrieval/ranking.py",
      "line": 45,
      "endLine": 58,
      "async": false,
      "params": [
        {
          "name": "query",
          "kind": "positional",
          "annotation": "str",
          "default": null
        }
      ],
      "returns": "list[Document]",
      "doc": "",
      "decorators": [],
      "callCount": 8,
      "costHints": [
        "network"
      ],
      "fingerprint": "6985a7801ac7",
      "incoming": 0,
      "outgoing": 1,
      "fanOutUnique": 1
    },
    {
      "id": "app.retrieval.rerank:load_reranker",
      "name": "load_reranker",
      "qualname": "load_reranker",
      "module": "app.retrieval.rerank",
      "file": "app/retrieval/rerank.py",
      "line": 127,
      "endLine": 138,
      "async": false,
      "params": [
        {
          "name": "model_name",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "revision",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "cache_dir",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "device",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "batch_size",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "max_length",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "max_windows",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [
        "lru_cache(maxsize=2)"
      ],
      "callCount": 1,
      "costHints": [],
      "fingerprint": "93e8043a1eb8",
      "incoming": 1,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.retrieval.rerank:QwenReranker.__init__",
      "name": "__init__",
      "qualname": "QwenReranker.__init__",
      "module": "app.retrieval.rerank",
      "file": "app/retrieval/rerank.py",
      "line": 11,
      "endLine": 55,
      "async": false,
      "params": [
        {
          "name": "model_name",
          "kind": "keyword-only",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "revision",
          "kind": "keyword-only",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "cache_dir",
          "kind": "keyword-only",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "device",
          "kind": "keyword-only",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "batch_size",
          "kind": "keyword-only",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "max_length",
          "kind": "keyword-only",
          "annotation": "Any",
          "default": null
        },
        {
          "name": "max_windows",
          "kind": "keyword-only",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 4,
      "costHints": [],
      "fingerprint": "620693e1f40a",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.retrieval.rerank:QwenReranker.rerank",
      "name": "rerank",
      "qualname": "QwenReranker.rerank",
      "module": "app.retrieval.rerank",
      "file": "app/retrieval/rerank.py",
      "line": 57,
      "endLine": 123,
      "async": false,
      "params": [
        {
          "name": "query",
          "kind": "positional",
          "annotation": "str",
          "default": null
        },
        {
          "name": "documents",
          "kind": "positional",
          "annotation": "list[Document]",
          "default": null
        }
      ],
      "returns": "list[Document]",
      "doc": "",
      "decorators": [],
      "callCount": 38,
      "costHints": [
        "model",
        "network"
      ],
      "fingerprint": "c27b38895944",
      "incoming": 1,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.retrieval.runtime:build_knowledge_service",
      "name": "build_knowledge_service",
      "qualname": "build_knowledge_service",
      "module": "app.retrieval.runtime",
      "file": "app/retrieval/runtime.py",
      "line": 14,
      "endLine": 66,
      "async": false,
      "params": [
        {
          "name": "pool",
          "kind": "positional",
          "annotation": "ConnectionPool",
          "default": null
        },
        {
          "name": "settings",
          "kind": "positional",
          "annotation": "AppSettings",
          "default": null
        },
        {
          "name": "search_observer",
          "kind": "keyword-only",
          "annotation": "Any",
          "default": "None"
        }
      ],
      "returns": "KnowledgeRetrievalService",
      "doc": "",
      "decorators": [],
      "callCount": 11,
      "costHints": [
        "filesystem",
        "model",
        "network"
      ],
      "fingerprint": "015dd42d56b8",
      "incoming": 1,
      "outgoing": 2,
      "fanOutUnique": 2
    },
    {
      "id": "app.retrieval.service:_slug",
      "name": "_slug",
      "qualname": "_slug",
      "module": "app.retrieval.service",
      "file": "app/retrieval/service.py",
      "line": 313,
      "endLine": 314,
      "async": false,
      "params": [
        {
          "name": "value",
          "kind": "positional",
          "annotation": "str",
          "default": null
        }
      ],
      "returns": "str",
      "doc": "",
      "decorators": [],
      "callCount": 3,
      "costHints": [],
      "fingerprint": "4b0f6f5d5fbf",
      "incoming": 9,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.retrieval.service:_supports_cell",
      "name": "_supports_cell",
      "qualname": "_supports_cell",
      "module": "app.retrieval.service",
      "file": "app/retrieval/service.py",
      "line": 317,
      "endLine": 327,
      "async": false,
      "params": [
        {
          "name": "document",
          "kind": "positional",
          "annotation": "Document",
          "default": null
        },
        {
          "name": "entity_id",
          "kind": "positional",
          "annotation": "str",
          "default": null
        },
        {
          "name": "criterion_id",
          "kind": "positional",
          "annotation": "str",
          "default": null
        }
      ],
      "returns": "bool",
      "doc": "Conservative evidence coverage; never infer a value from a search hit.",
      "decorators": [],
      "callCount": 6,
      "costHints": [
        "network"
      ],
      "fingerprint": "271f0ef99c92",
      "incoming": 4,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.retrieval.service:_merge_hints",
      "name": "_merge_hints",
      "qualname": "_merge_hints",
      "module": "app.retrieval.service",
      "file": "app/retrieval/service.py",
      "line": 330,
      "endLine": 351,
      "async": false,
      "params": [
        {
          "name": "hints",
          "kind": "positional",
          "annotation": "KnowledgeMetadataHints | None",
          "default": null
        },
        {
          "name": "entity_ids",
          "kind": "keyword-only",
          "annotation": "tuple[str, ...]",
          "default": "()"
        },
        {
          "name": "document_roles",
          "kind": "keyword-only",
          "annotation": "tuple[KnowledgeDocumentRole, ...]",
          "default": "()"
        },
        {
          "name": "policy_types",
          "kind": "keyword-only",
          "annotation": "tuple[str, ...]",
          "default": "()"
        }
      ],
      "returns": "KnowledgeMetadataHints",
      "doc": "",
      "decorators": [],
      "callCount": 11,
      "costHints": [
        "model"
      ],
      "fingerprint": "ffe2b003cb45",
      "incoming": 2,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.retrieval.service:_append_unique",
      "name": "_append_unique",
      "qualname": "_append_unique",
      "module": "app.retrieval.service",
      "file": "app/retrieval/service.py",
      "line": 354,
      "endLine": 363,
      "async": false,
      "params": [
        {
          "name": "target",
          "kind": "positional",
          "annotation": "list[Document]",
          "default": null
        },
        {
          "name": "seen",
          "kind": "positional",
          "annotation": "set[str]",
          "default": null
        },
        {
          "name": "documents",
          "kind": "positional",
          "annotation": "list[Document]",
          "default": null
        }
      ],
      "returns": "None",
      "doc": "",
      "decorators": [],
      "callCount": 5,
      "costHints": [
        "network"
      ],
      "fingerprint": "8874368eaba3",
      "incoming": 2,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.retrieval.service:KnowledgeSearchBackend.search",
      "name": "search",
      "qualname": "KnowledgeSearchBackend.search",
      "module": "app.retrieval.service",
      "file": "app/retrieval/service.py",
      "line": 30,
      "endLine": 37,
      "async": false,
      "params": [
        {
          "name": "auth_context",
          "kind": "positional",
          "annotation": "AuthContext",
          "default": null
        },
        {
          "name": "query",
          "kind": "positional",
          "annotation": "str",
          "default": null
        },
        {
          "name": "top_k",
          "kind": "positional",
          "annotation": "int",
          "default": null
        },
        {
          "name": "metadata_hints",
          "kind": "positional",
          "annotation": "KnowledgeMetadataHints | None",
          "default": "None"
        },
        {
          "name": "retrieval_mode",
          "kind": "positional",
          "annotation": "RetrievalMode",
          "default": "RetrievalMode.FOCUSED"
        }
      ],
      "returns": "list[Document]",
      "doc": "",
      "decorators": [],
      "callCount": 0,
      "costHints": [],
      "fingerprint": "18266155724e",
      "incoming": 2,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.retrieval.service:KnowledgeRetrievalService.__init__",
      "name": "__init__",
      "qualname": "KnowledgeRetrievalService.__init__",
      "module": "app.retrieval.service",
      "file": "app/retrieval/service.py",
      "line": 48,
      "endLine": 68,
      "async": false,
      "params": [
        {
          "name": "backend",
          "kind": "positional",
          "annotation": "KnowledgeSearchBackend",
          "default": null
        },
        {
          "name": "reranker",
          "kind": "keyword-only",
          "annotation": "Any",
          "default": "None"
        },
        {
          "name": "reranker_candidates",
          "kind": "keyword-only",
          "annotation": "int",
          "default": "20"
        },
        {
          "name": "search_budget",
          "kind": "keyword-only",
          "annotation": "int",
          "default": "12"
        },
        {
          "name": "evidence_limit",
          "kind": "keyword-only",
          "annotation": "int",
          "default": "20"
        },
        {
          "name": "search_observer",
          "kind": "keyword-only",
          "annotation": "Callable[[dict], None] | None",
          "default": "None"
        }
      ],
      "returns": "None",
      "doc": "Create the retrieval service.\n\nArgs:\n    backend: Authorization-aware knowledge search implementation.",
      "decorators": [],
      "callCount": 0,
      "costHints": [],
      "fingerprint": "2e795d349674",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.retrieval.service:KnowledgeRetrievalService.retrieve",
      "name": "retrieve",
      "qualname": "KnowledgeRetrievalService.retrieve",
      "module": "app.retrieval.service",
      "file": "app/retrieval/service.py",
      "line": 70,
      "endLine": 81,
      "async": false,
      "params": [
        {
          "name": "request",
          "kind": "positional",
          "annotation": "AuthorizedKnowledgeSearch",
          "default": null
        }
      ],
      "returns": "list[Document]",
      "doc": "Return authorized knowledge documents for a user query.\n\nArgs:\n    request: Validated query combined with trusted identity.\n\nRaises:\n    KnowledgeAccessDenied: The principal lacks ``knowledge.read``.",
      "decorators": [],
      "callCount": 2,
      "costHints": [],
      "fingerprint": "c491fadbb36b",
      "incoming": 0,
      "outgoing": 2,
      "fanOutUnique": 2
    },
    {
      "id": "app.retrieval.service:KnowledgeRetrievalService._retrieve_once",
      "name": "_retrieve_once",
      "qualname": "KnowledgeRetrievalService._retrieve_once",
      "module": "app.retrieval.service",
      "file": "app/retrieval/service.py",
      "line": 83,
      "endLine": 185,
      "async": false,
      "params": [
        {
          "name": "request",
          "kind": "positional",
          "annotation": "AuthorizedKnowledgeSearch",
          "default": null
        },
        {
          "name": "output_limit",
          "kind": "keyword-only",
          "annotation": "int | None",
          "default": "None"
        }
      ],
      "returns": "list[Document]",
      "doc": "",
      "decorators": [],
      "callCount": 36,
      "costHints": [
        "network"
      ],
      "fingerprint": "1f4b5a5bbba6",
      "incoming": 4,
      "outgoing": 16,
      "fanOutUnique": 6
    },
    {
      "id": "app.retrieval.service:KnowledgeRetrievalService._retrieve_comparison",
      "name": "_retrieve_comparison",
      "qualname": "KnowledgeRetrievalService._retrieve_comparison",
      "module": "app.retrieval.service",
      "file": "app/retrieval/service.py",
      "line": 187,
      "endLine": 285,
      "async": false,
      "params": [
        {
          "name": "request",
          "kind": "positional",
          "annotation": "AuthorizedKnowledgeSearch",
          "default": null
        }
      ],
      "returns": "list[Document]",
      "doc": "Collect one profile and focused criterion evidence per named entity.",
      "decorators": [],
      "callCount": 44,
      "costHints": [
        "model",
        "network"
      ],
      "fingerprint": "4cb18399a1d6",
      "incoming": 1,
      "outgoing": 18,
      "fanOutUnique": 8
    },
    {
      "id": "app.retrieval.service:KnowledgeRetrievalService._is_discovery_entity",
      "name": "_is_discovery_entity",
      "qualname": "KnowledgeRetrievalService._is_discovery_entity",
      "module": "app.retrieval.service",
      "file": "app/retrieval/service.py",
      "line": 287,
      "endLine": 291,
      "async": false,
      "params": [
        {
          "name": "document",
          "kind": "positional",
          "annotation": "Document",
          "default": null
        }
      ],
      "returns": "bool",
      "doc": "",
      "decorators": [],
      "callCount": 5,
      "costHints": [
        "network"
      ],
      "fingerprint": "0f7802469e11",
      "incoming": 1,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.retrieval.service:KnowledgeRetrievalService._is_profile",
      "name": "_is_profile",
      "qualname": "KnowledgeRetrievalService._is_profile",
      "module": "app.retrieval.service",
      "file": "app/retrieval/service.py",
      "line": 293,
      "endLine": 298,
      "async": false,
      "params": [
        {
          "name": "document",
          "kind": "positional",
          "annotation": "Document",
          "default": null
        },
        {
          "name": "entity_id",
          "kind": "positional",
          "annotation": "str",
          "default": null
        }
      ],
      "returns": "bool",
      "doc": "",
      "decorators": [],
      "callCount": 5,
      "costHints": [
        "network"
      ],
      "fingerprint": "9fe4d89d5625",
      "incoming": 1,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.retrieval.service:KnowledgeRetrievalService._cell_has_evidence",
      "name": "_cell_has_evidence",
      "qualname": "KnowledgeRetrievalService._cell_has_evidence",
      "module": "app.retrieval.service",
      "file": "app/retrieval/service.py",
      "line": 300,
      "endLine": 301,
      "async": false,
      "params": [
        {
          "name": "document",
          "kind": "positional",
          "annotation": "Document",
          "default": null
        },
        {
          "name": "entity_id",
          "kind": "positional",
          "annotation": "str",
          "default": null
        },
        {
          "name": "criterion_id",
          "kind": "positional",
          "annotation": "str",
          "default": null
        }
      ],
      "returns": "bool",
      "doc": "",
      "decorators": [],
      "callCount": 1,
      "costHints": [],
      "fingerprint": "06c6579c6ded",
      "incoming": 1,
      "outgoing": 1,
      "fanOutUnique": 1
    },
    {
      "id": "app.retrieval.service:KnowledgeRetrievalService.as_runnable",
      "name": "as_runnable",
      "qualname": "KnowledgeRetrievalService.as_runnable",
      "module": "app.retrieval.service",
      "file": "app/retrieval/service.py",
      "line": 303,
      "endLine": 310,
      "async": false,
      "params": [],
      "returns": "Runnable[AuthorizedKnowledgeSearch, list[Document]]",
      "doc": "Expose authorized retrieval as an LCEL-compatible runnable.\n\nThe runnable accepts the same server-assembled request as the regular\nservice method. It can be composed with prompts, formatters, and LLMs\nusing the LangChain Expression Language pipe operator.",
      "decorators": [],
      "callCount": 1,
      "costHints": [],
      "fingerprint": "6de7b89bb669",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.schemas.authentication:LoginRequest.normalize_username",
      "name": "normalize_username",
      "qualname": "LoginRequest.normalize_username",
      "module": "app.schemas.authentication",
      "file": "app/schemas/authentication.py",
      "line": 12,
      "endLine": 16,
      "async": false,
      "params": [
        {
          "name": "value",
          "kind": "positional",
          "annotation": "str",
          "default": null
        }
      ],
      "returns": "str",
      "doc": "",
      "decorators": [
        "field_validator(\"username\")",
        "classmethod"
      ],
      "callCount": 3,
      "costHints": [],
      "fingerprint": "c01edba3dade",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.schemas.chat:ChatRequest.validate_history",
      "name": "validate_history",
      "qualname": "ChatRequest.validate_history",
      "module": "app.schemas.chat",
      "file": "app/schemas/chat.py",
      "line": 33,
      "endLine": 36,
      "async": false,
      "params": [],
      "returns": "\"ChatRequest\"",
      "doc": "",
      "decorators": [
        "model_validator(mode=\"after\")"
      ],
      "callCount": 1,
      "costHints": [],
      "fingerprint": "ae861f37063c",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.schemas.guardrail:DomainDecision.validate_allow_decision",
      "name": "validate_allow_decision",
      "qualname": "DomainDecision.validate_allow_decision",
      "module": "app.schemas.guardrail",
      "file": "app/schemas/guardrail.py",
      "line": 34,
      "endLine": 39,
      "async": false,
      "params": [],
      "returns": "\"DomainDecision\"",
      "doc": "",
      "decorators": [
        "model_validator(mode=\"after\")"
      ],
      "callCount": 1,
      "costHints": [],
      "fingerprint": "1dd70ab3cac3",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.schemas.knowledge:KnowledgeMetadata.validate_product_slug",
      "name": "validate_product_slug",
      "qualname": "KnowledgeMetadata.validate_product_slug",
      "module": "app.schemas.knowledge",
      "file": "app/schemas/knowledge.py",
      "line": 127,
      "endLine": 130,
      "async": false,
      "params": [
        {
          "name": "value",
          "kind": "positional",
          "annotation": "str | None",
          "default": null
        }
      ],
      "returns": "str | None",
      "doc": "",
      "decorators": [
        "field_validator(\"product\")",
        "classmethod"
      ],
      "callCount": 2,
      "costHints": [
        "model"
      ],
      "fingerprint": "e71c0cdc1e6c",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.schemas.knowledge:KnowledgeMetadata.validate_sorted_unique_topics",
      "name": "validate_sorted_unique_topics",
      "qualname": "KnowledgeMetadata.validate_sorted_unique_topics",
      "module": "app.schemas.knowledge",
      "file": "app/schemas/knowledge.py",
      "line": 134,
      "endLine": 140,
      "async": false,
      "params": [
        {
          "name": "value",
          "kind": "positional",
          "annotation": "tuple[KnowledgeTopic, ...]",
          "default": null
        }
      ],
      "returns": "tuple[KnowledgeTopic, ...]",
      "doc": "",
      "decorators": [
        "field_validator(\"topics\")",
        "classmethod"
      ],
      "callCount": 3,
      "costHints": [],
      "fingerprint": "dbe1c8527047",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.schemas.knowledge:KnowledgeMetadata.validate_optional_slug",
      "name": "validate_optional_slug",
      "qualname": "KnowledgeMetadata.validate_optional_slug",
      "module": "app.schemas.knowledge",
      "file": "app/schemas/knowledge.py",
      "line": 149,
      "endLine": 152,
      "async": false,
      "params": [
        {
          "name": "value",
          "kind": "positional",
          "annotation": "str | None",
          "default": null
        }
      ],
      "returns": "str | None",
      "doc": "",
      "decorators": [
        "field_validator(\n        \"entity_id\",\n        \"product_family\",\n        \"service\",\n        \"document_type\",\n    )",
        "classmethod"
      ],
      "callCount": 2,
      "costHints": [
        "model"
      ],
      "fingerprint": "ca8b48a9ab0c",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.schemas.knowledge:KnowledgeMetadata.validate_sorted_unique_strings",
      "name": "validate_sorted_unique_strings",
      "qualname": "KnowledgeMetadata.validate_sorted_unique_strings",
      "module": "app.schemas.knowledge",
      "file": "app/schemas/knowledge.py",
      "line": 163,
      "endLine": 167,
      "async": false,
      "params": [
        {
          "name": "value",
          "kind": "positional",
          "annotation": "tuple[str, ...]",
          "default": null
        }
      ],
      "returns": "tuple[str, ...]",
      "doc": "",
      "decorators": [
        "field_validator(\n        \"aliases\",\n        \"policy_types\",\n        \"actions\",\n        \"issues\",\n        \"workflow_stages\",\n        \"reviewed_fields\",\n    )",
        "classmethod"
      ],
      "callCount": 6,
      "costHints": [],
      "fingerprint": "23e85e844ed5",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.schemas.knowledge:KnowledgeMetadata.hard_filter_fields",
      "name": "hard_filter_fields",
      "qualname": "KnowledgeMetadata.hard_filter_fields",
      "module": "app.schemas.knowledge",
      "file": "app/schemas/knowledge.py",
      "line": 170,
      "endLine": 184,
      "async": false,
      "params": [],
      "returns": "frozenset[str]",
      "doc": "",
      "decorators": [
        "classmethod"
      ],
      "callCount": 1,
      "costHints": [],
      "fingerprint": "c792065f9c86",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.schemas.knowledge:KnowledgeMetadataHints.validate_product_hint",
      "name": "validate_product_hint",
      "qualname": "KnowledgeMetadataHints.validate_product_hint",
      "module": "app.schemas.knowledge",
      "file": "app/schemas/knowledge.py",
      "line": 210,
      "endLine": 213,
      "async": false,
      "params": [
        {
          "name": "value",
          "kind": "positional",
          "annotation": "str | None",
          "default": null
        }
      ],
      "returns": "str | None",
      "doc": "",
      "decorators": [
        "field_validator(\"product\")",
        "classmethod"
      ],
      "callCount": 2,
      "costHints": [
        "model"
      ],
      "fingerprint": "e71c0cdc1e6c",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.schemas.knowledge:KnowledgeMetadataHints.deduplicate_topics",
      "name": "deduplicate_topics",
      "qualname": "KnowledgeMetadataHints.deduplicate_topics",
      "module": "app.schemas.knowledge",
      "file": "app/schemas/knowledge.py",
      "line": 217,
      "endLine": 220,
      "async": false,
      "params": [
        {
          "name": "value",
          "kind": "positional",
          "annotation": "tuple[KnowledgeTopic, ...]",
          "default": null
        }
      ],
      "returns": "tuple[KnowledgeTopic, ...]",
      "doc": "",
      "decorators": [
        "field_validator(\"topics\")",
        "classmethod"
      ],
      "callCount": 3,
      "costHints": [],
      "fingerprint": "7126d71365ba",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.schemas.knowledge:KnowledgeMetadataHints.validate_optional_hint_slug",
      "name": "validate_optional_hint_slug",
      "qualname": "KnowledgeMetadataHints.validate_optional_hint_slug",
      "module": "app.schemas.knowledge",
      "file": "app/schemas/knowledge.py",
      "line": 224,
      "endLine": 227,
      "async": false,
      "params": [
        {
          "name": "value",
          "kind": "positional",
          "annotation": "str | None",
          "default": null
        }
      ],
      "returns": "str | None",
      "doc": "",
      "decorators": [
        "field_validator(\"product_family\", \"service\")",
        "classmethod"
      ],
      "callCount": 2,
      "costHints": [
        "model"
      ],
      "fingerprint": "ca8b48a9ab0c",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.schemas.knowledge:KnowledgeMetadataHints.deduplicate_string_hints",
      "name": "deduplicate_string_hints",
      "qualname": "KnowledgeMetadataHints.deduplicate_string_hints",
      "module": "app.schemas.knowledge",
      "file": "app/schemas/knowledge.py",
      "line": 238,
      "endLine": 239,
      "async": false,
      "params": [
        {
          "name": "value",
          "kind": "positional",
          "annotation": "tuple[str, ...]",
          "default": null
        }
      ],
      "returns": "tuple[str, ...]",
      "doc": "",
      "decorators": [
        "field_validator(\n        \"entity_ids\",\n        \"document_types\",\n        \"policy_types\",\n        \"actions\",\n        \"issues\",\n        \"workflow_stages\",\n    )",
        "classmethod"
      ],
      "callCount": 4,
      "costHints": [],
      "fingerprint": "2803169e9928",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.schemas.retrieval:AuthorizedKnowledgeSearch.deduplicate_values",
      "name": "deduplicate_values",
      "qualname": "AuthorizedKnowledgeSearch.deduplicate_values",
      "module": "app.schemas.retrieval",
      "file": "app/schemas/retrieval.py",
      "line": 76,
      "endLine": 77,
      "async": false,
      "params": [
        {
          "name": "value",
          "kind": "positional",
          "annotation": "tuple[str, ...]",
          "default": null
        }
      ],
      "returns": "tuple[str, ...]",
      "doc": "",
      "decorators": [
        "field_validator(\"compared_entities\", \"comparison_criteria\")",
        "classmethod"
      ],
      "callCount": 4,
      "costHints": [],
      "fingerprint": "8abcb2509ae9",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.schemas.security:tool_scopes_for_permissions",
      "name": "tool_scopes_for_permissions",
      "qualname": "tool_scopes_for_permissions",
      "module": "app.schemas.security",
      "file": "app/schemas/security.py",
      "line": 18,
      "endLine": 33,
      "async": false,
      "params": [
        {
          "name": "granted_permissions",
          "kind": "positional",
          "annotation": "frozenset[str]",
          "default": null
        },
        {
          "name": "tool_permissions",
          "kind": "positional",
          "annotation": "dict[str, frozenset[str]]",
          "default": null
        }
      ],
      "returns": "dict[str, ToolAccessScope]",
      "doc": "Resolve enabled tools and ownership scopes for one principal.",
      "decorators": [],
      "callCount": 6,
      "costHints": [],
      "fingerprint": "993a93e888ac",
      "incoming": 2,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.schemas.security:AuthContext.scope_for_tool",
      "name": "scope_for_tool",
      "qualname": "AuthContext.scope_for_tool",
      "module": "app.schemas.security",
      "file": "app/schemas/security.py",
      "line": 50,
      "endLine": 51,
      "async": false,
      "params": [
        {
          "name": "tool_name",
          "kind": "positional",
          "annotation": "str",
          "default": null
        }
      ],
      "returns": "ToolAccessScope | None",
      "doc": "",
      "decorators": [],
      "callCount": 1,
      "costHints": [
        "network"
      ],
      "fingerprint": "38c10baab972",
      "incoming": 6,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.tools.gateway:ToolExecutionGateway.__init__",
      "name": "__init__",
      "qualname": "ToolExecutionGateway.__init__",
      "module": "app.tools.gateway",
      "file": "app/tools/gateway.py",
      "line": 53,
      "endLine": 54,
      "async": false,
      "params": [
        {
          "name": "tools",
          "kind": "positional",
          "annotation": "Mapping[str, RegisteredTool]",
          "default": null
        }
      ],
      "returns": "None",
      "doc": "",
      "decorators": [],
      "callCount": 1,
      "costHints": [],
      "fingerprint": "57b82c1bfd23",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.tools.gateway:ToolExecutionGateway.prepare",
      "name": "prepare",
      "qualname": "ToolExecutionGateway.prepare",
      "module": "app.tools.gateway",
      "file": "app/tools/gateway.py",
      "line": 56,
      "endLine": 117,
      "async": false,
      "params": [
        {
          "name": "auth_context",
          "kind": "positional",
          "annotation": "AuthContext",
          "default": null
        },
        {
          "name": "tool_name",
          "kind": "positional",
          "annotation": "str",
          "default": null
        },
        {
          "name": "arguments",
          "kind": "positional",
          "annotation": "Mapping[str, Any]",
          "default": null
        }
      ],
      "returns": "dict[str, Any]",
      "doc": "Authorize and normalize a call without executing its handler.",
      "decorators": [],
      "callCount": 17,
      "costHints": [
        "model",
        "network"
      ],
      "fingerprint": "fb231e185ebf",
      "incoming": 3,
      "outgoing": 3,
      "fanOutUnique": 2
    },
    {
      "id": "app.tools.gateway:ToolExecutionGateway.execute",
      "name": "execute",
      "qualname": "ToolExecutionGateway.execute",
      "module": "app.tools.gateway",
      "file": "app/tools/gateway.py",
      "line": 119,
      "endLine": 129,
      "async": false,
      "params": [
        {
          "name": "auth_context",
          "kind": "positional",
          "annotation": "AuthContext",
          "default": null
        },
        {
          "name": "tool_name",
          "kind": "positional",
          "annotation": "str",
          "default": null
        },
        {
          "name": "arguments",
          "kind": "positional",
          "annotation": "Mapping[str, Any]",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 4,
      "costHints": [],
      "fingerprint": "4b8979115271",
      "incoming": 0,
      "outgoing": 3,
      "fanOutUnique": 3
    },
    {
      "id": "app.tools.gateway:ToolExecutionGateway.authorized_registrations",
      "name": "authorized_registrations",
      "qualname": "ToolExecutionGateway.authorized_registrations",
      "module": "app.tools.gateway",
      "file": "app/tools/gateway.py",
      "line": 131,
      "endLine": 139,
      "async": false,
      "params": [
        {
          "name": "auth_context",
          "kind": "positional",
          "annotation": "AuthContext",
          "default": null
        }
      ],
      "returns": "dict[str, RegisteredTool]",
      "doc": "Return registered tools granted in the trusted auth context.",
      "decorators": [],
      "callCount": 1,
      "costHints": [],
      "fingerprint": "8be20675d9db",
      "incoming": 1,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.tools.gateway:ToolExecutionGateway.registration",
      "name": "registration",
      "qualname": "ToolExecutionGateway.registration",
      "module": "app.tools.gateway",
      "file": "app/tools/gateway.py",
      "line": 141,
      "endLine": 142,
      "async": false,
      "params": [
        {
          "name": "tool_name",
          "kind": "positional",
          "annotation": "str",
          "default": null
        }
      ],
      "returns": "RegisteredTool | None",
      "doc": "",
      "decorators": [],
      "callCount": 1,
      "costHints": [
        "network"
      ],
      "fingerprint": "77e0c03f9e05",
      "incoming": 6,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.tools.tau:load_tau_banking_runtime",
      "name": "load_tau_banking_runtime",
      "qualname": "load_tau_banking_runtime",
      "module": "app.tools.tau",
      "file": "app/tools/tau.py",
      "line": 57,
      "endLine": 65,
      "async": false,
      "params": [
        {
          "name": "database_path",
          "kind": "positional",
          "annotation": "Path | None",
          "default": "None"
        }
      ],
      "returns": "TauBankingRuntime",
      "doc": "Load the extracted TAU banking toolkit and immutable JSON fixture.",
      "decorators": [],
      "callCount": 6,
      "costHints": [
        "network"
      ],
      "fingerprint": "9768a1c3ccc4",
      "incoming": 1,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.tools.tau:build_tau_tool_gateway",
      "name": "build_tau_tool_gateway",
      "qualname": "build_tau_tool_gateway",
      "module": "app.tools.tau",
      "file": "app/tools/tau.py",
      "line": 68,
      "endLine": 142,
      "async": false,
      "params": [
        {
          "name": "runtime",
          "kind": "positional",
          "annotation": "TauBankingRuntime",
          "default": null
        },
        {
          "name": "authorized_retrieval_chain",
          "kind": "positional",
          "annotation": "Runnable[\n        AuthorizedKnowledgeSearch,\n        RetrievedKnowledge,\n    ]",
          "default": null
        },
        {
          "name": "include_knowledge_search",
          "kind": "keyword-only",
          "annotation": "bool",
          "default": "True"
        }
      ],
      "returns": "ToolExecutionGateway",
      "doc": "Register adapters that invoke the original bound KnowledgeTools methods.",
      "decorators": [],
      "callCount": 11,
      "costHints": [],
      "fingerprint": "51e07a3f79c7",
      "incoming": 2,
      "outgoing": 2,
      "fanOutUnique": 2
    },
    {
      "id": "app.tools.tau:_tau_handler",
      "name": "_tau_handler",
      "qualname": "_tau_handler",
      "module": "app.tools.tau",
      "file": "app/tools/tau.py",
      "line": 145,
      "endLine": 159,
      "async": false,
      "params": [
        {
          "name": "runtime",
          "kind": "positional",
          "annotation": "TauBankingRuntime",
          "default": null
        },
        {
          "name": "bound_method",
          "kind": "keyword-only",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 0,
      "costHints": [],
      "fingerprint": "e96c37e48501",
      "incoming": 1,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.tools.tau:build_tau_tool_gateway.search_authorized_knowledge",
      "name": "search_authorized_knowledge",
      "qualname": "build_tau_tool_gateway.search_authorized_knowledge",
      "module": "app.tools.tau",
      "file": "app/tools/tau.py",
      "line": 100,
      "endLine": 128,
      "async": false,
      "params": [
        {
          "name": "query",
          "kind": "positional",
          "annotation": "str",
          "default": null
        },
        {
          "name": "top_k",
          "kind": "positional",
          "annotation": "int",
          "default": null
        },
        {
          "name": "candidate_limit",
          "kind": "positional",
          "annotation": "int",
          "default": "20"
        },
        {
          "name": "retrieval_mode",
          "kind": "positional",
          "annotation": "RetrievalMode",
          "default": "RetrievalMode.FOCUSED"
        },
        {
          "name": "compared_entities",
          "kind": "positional",
          "annotation": "tuple[str, ...]",
          "default": "()"
        },
        {
          "name": "comparison_criteria",
          "kind": "positional",
          "annotation": "tuple[str, ...]",
          "default": "()"
        },
        {
          "name": "metadata_hints",
          "kind": "positional",
          "annotation": "KnowledgeMetadataHints | None",
          "default": "None"
        },
        {
          "name": "execution_context",
          "kind": "keyword-only",
          "annotation": "ToolExecutionContext",
          "default": null
        }
      ],
      "returns": "ToolResult",
      "doc": "",
      "decorators": [],
      "callCount": 3,
      "costHints": [
        "model"
      ],
      "fingerprint": "c51c359fe494",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.tools.tau:_tau_handler.handler",
      "name": "handler",
      "qualname": "_tau_handler.handler",
      "module": "app.tools.tau",
      "file": "app/tools/tau.py",
      "line": 146,
      "endLine": 157,
      "async": false,
      "params": [
        {
          "name": "execution_context",
          "kind": "keyword-only",
          "annotation": "ToolExecutionContext",
          "default": null
        },
        {
          "name": "arguments",
          "kind": "keyword-map",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "ToolResult",
      "doc": "",
      "decorators": [],
      "callCount": 7,
      "costHints": [],
      "fingerprint": "48ded59aaad1",
      "incoming": 2,
      "outgoing": 2,
      "fanOutUnique": 1
    },
    {
      "id": "app.tools.tau:_TauOwnershipNormalizer.__init__",
      "name": "__init__",
      "qualname": "_TauOwnershipNormalizer.__init__",
      "module": "app.tools.tau",
      "file": "app/tools/tau.py",
      "line": 163,
      "endLine": 164,
      "async": false,
      "params": [
        {
          "name": "database",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "None",
      "doc": "",
      "decorators": [],
      "callCount": 0,
      "costHints": [],
      "fingerprint": "d0e11168647e",
      "incoming": 0,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.tools.tau:_TauOwnershipNormalizer.for_schema",
      "name": "for_schema",
      "qualname": "_TauOwnershipNormalizer.for_schema",
      "module": "app.tools.tau",
      "file": "app/tools/tau.py",
      "line": 166,
      "endLine": 199,
      "async": false,
      "params": [
        {
          "name": "args_schema",
          "kind": "positional",
          "annotation": "Any",
          "default": null
        }
      ],
      "returns": "Any",
      "doc": "",
      "decorators": [],
      "callCount": 0,
      "costHints": [],
      "fingerprint": "9979ebb7fe99",
      "incoming": 2,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.tools.tau:_TauOwnershipNormalizer._owner_for",
      "name": "_owner_for",
      "qualname": "_TauOwnershipNormalizer._owner_for",
      "module": "app.tools.tau",
      "file": "app/tools/tau.py",
      "line": 201,
      "endLine": 229,
      "async": false,
      "params": [
        {
          "name": "field_name",
          "kind": "positional",
          "annotation": "str",
          "default": null
        },
        {
          "name": "identifier",
          "kind": "positional",
          "annotation": "str",
          "default": null
        }
      ],
      "returns": "str | None",
      "doc": "",
      "decorators": [],
      "callCount": 8,
      "costHints": [
        "network"
      ],
      "fingerprint": "f3f85a0e9ad1",
      "incoming": 1,
      "outgoing": 6,
      "fanOutUnique": 2
    },
    {
      "id": "app.tools.tau:_TauOwnershipNormalizer._record_owner",
      "name": "_record_owner",
      "qualname": "_TauOwnershipNormalizer._record_owner",
      "module": "app.tools.tau",
      "file": "app/tools/tau.py",
      "line": 231,
      "endLine": 236,
      "async": false,
      "params": [
        {
          "name": "table_name",
          "kind": "positional",
          "annotation": "str",
          "default": null
        },
        {
          "name": "identifier",
          "kind": "positional",
          "annotation": "str",
          "default": null
        }
      ],
      "returns": "str | None",
      "doc": "",
      "decorators": [],
      "callCount": 3,
      "costHints": [
        "network"
      ],
      "fingerprint": "3ff6954fe27b",
      "incoming": 5,
      "outgoing": 1,
      "fanOutUnique": 1
    },
    {
      "id": "app.tools.tau:_TauOwnershipNormalizer._record",
      "name": "_record",
      "qualname": "_TauOwnershipNormalizer._record",
      "module": "app.tools.tau",
      "file": "app/tools/tau.py",
      "line": 238,
      "endLine": 241,
      "async": false,
      "params": [
        {
          "name": "table_name",
          "kind": "positional",
          "annotation": "str",
          "default": null
        },
        {
          "name": "identifier",
          "kind": "positional",
          "annotation": "str",
          "default": null
        }
      ],
      "returns": "dict[str, Any] | None",
      "doc": "",
      "decorators": [],
      "callCount": 3,
      "costHints": [
        "network"
      ],
      "fingerprint": "6988c8ab6b1b",
      "incoming": 2,
      "outgoing": 0,
      "fanOutUnique": 0
    },
    {
      "id": "app.tools.tau:_TauOwnershipNormalizer.for_schema.normalize",
      "name": "normalize",
      "qualname": "_TauOwnershipNormalizer.for_schema.normalize",
      "module": "app.tools.tau",
      "file": "app/tools/tau.py",
      "line": 169,
      "endLine": 197,
      "async": false,
      "params": [
        {
          "name": "execution_context",
          "kind": "positional",
          "annotation": "ToolExecutionContext",
          "default": null
        },
        {
          "name": "arguments",
          "kind": "positional",
          "annotation": "Mapping[str, Any]",
          "default": null
        }
      ],
      "returns": "Mapping[str, Any]",
      "doc": "",
      "decorators": [],
      "callCount": 9,
      "costHints": [
        "network"
      ],
      "fingerprint": "55c9c3777249",
      "incoming": 0,
      "outgoing": 1,
      "fanOutUnique": 1
    }
  ],
  "edges": [
    {
      "id": "app.adapters.ingestion:to_langchain_document->app.adapters.ingestion:infer_knowledge_audience:139",
      "source": "app.adapters.ingestion:to_langchain_document",
      "target": "app.adapters.ingestion:infer_knowledge_audience",
      "line": 139,
      "args": [
        {
          "parameter": "title",
          "expression": "document.title",
          "category": "context",
          "origin": "from document.title"
        },
        {
          "parameter": "content",
          "expression": "document.content",
          "category": "context",
          "origin": "from document.content"
        }
      ]
    },
    {
      "id": "app.adapters.ingestion:to_langchain_document->app.adapters.ingestion:extract_tool_references:149",
      "source": "app.adapters.ingestion:to_langchain_document",
      "target": "app.adapters.ingestion:extract_tool_references",
      "line": 149,
      "args": [
        {
          "parameter": "text",
          "expression": "f\"{document.title}\\n{document.content}\"",
          "category": "derived",
          "origin": "derived from document"
        },
        {
          "parameter": "known_tools",
          "expression": "policy.tool_permissions",
          "category": "context",
          "origin": "from policy.tool_permissions"
        }
      ]
    },
    {
      "id": "app.adapters.ingestion:to_langchain_document->app.adapters.ingestion:infer_allowed_roles:156",
      "source": "app.adapters.ingestion:to_langchain_document",
      "target": "app.adapters.ingestion:infer_allowed_roles",
      "line": 156,
      "args": [
        {
          "parameter": "document",
          "expression": "document",
          "category": "forwarded",
          "origin": "caller parameter: document"
        },
        {
          "parameter": "audience",
          "expression": "audience",
          "category": "local",
          "origin": "local value: audience"
        },
        {
          "parameter": "related_tools",
          "expression": "related_tools",
          "category": "local",
          "origin": "local value: related_tools"
        },
        {
          "parameter": "unmapped_tools",
          "expression": "unmapped_tools",
          "category": "local",
          "origin": "local value: unmapped_tools"
        },
        {
          "parameter": "policy",
          "expression": "policy",
          "category": "forwarded",
          "origin": "caller parameter: policy"
        }
      ]
    },
    {
      "id": "app.adapters.ingestion:to_langchain_chunks->app.adapters.ingestion:to_langchain_document:192",
      "source": "app.adapters.ingestion:to_langchain_chunks",
      "target": "app.adapters.ingestion:to_langchain_document",
      "line": 192,
      "args": [
        {
          "parameter": "document",
          "expression": "document",
          "category": "forwarded",
          "origin": "caller parameter: document"
        },
        {
          "parameter": "policy",
          "expression": "policy",
          "category": "forwarded",
          "origin": "caller parameter: policy"
        },
        {
          "parameter": "semantic_metadata",
          "expression": "semantic_metadata",
          "category": "forwarded",
          "origin": "caller parameter: semantic_metadata"
        }
      ]
    },
    {
      "id": "app.adapters.ingestion:to_langchain_chunks->app.adapters.ingestion:_to_structured_chunks:196",
      "source": "app.adapters.ingestion:to_langchain_chunks",
      "target": "app.adapters.ingestion:_to_structured_chunks",
      "line": 196,
      "args": [
        {
          "parameter": "document",
          "expression": "document",
          "category": "forwarded",
          "origin": "caller parameter: document"
        },
        {
          "parameter": "classified_document",
          "expression": "classified_document",
          "category": "local",
          "origin": "local value: classified_document"
        },
        {
          "parameter": "chunker",
          "expression": "chunker",
          "category": "forwarded",
          "origin": "caller parameter: chunker"
        },
        {
          "parameter": "semantic_metadata",
          "expression": "semantic_metadata",
          "category": "forwarded",
          "origin": "caller parameter: semantic_metadata"
        }
      ]
    },
    {
      "id": "app.adapters.ingestion:to_langchain_chunks->app.retrieval.chunking:SentenceChunker.chunk:202",
      "source": "app.adapters.ingestion:to_langchain_chunks",
      "target": "app.retrieval.chunking:SentenceChunker.chunk",
      "line": 202,
      "args": [
        {
          "parameter": "text",
          "expression": "document.content",
          "category": "context",
          "origin": "from document.content"
        },
        {
          "parameter": "title",
          "expression": "document.title",
          "category": "context",
          "origin": "from document.title"
        }
      ]
    },
    {
      "id": "app.adapters.ingestion:to_langchain_chunks->app.retrieval.chunking:SentenceChunker.embedding_token_count:215",
      "source": "app.adapters.ingestion:to_langchain_chunks",
      "target": "app.retrieval.chunking:SentenceChunker.embedding_token_count",
      "line": 215,
      "args": [
        {
          "parameter": "chunk",
          "expression": "chunk_text",
          "category": "local",
          "origin": "local value: chunk_text"
        },
        {
          "parameter": "title",
          "expression": "document.title",
          "category": "context",
          "origin": "from document.title"
        }
      ]
    },
    {
      "id": "app.adapters.ingestion:_suggest_hierarchy->app.adapters.ingestion:_normalized_slug:275",
      "source": "app.adapters.ingestion:_suggest_hierarchy",
      "target": "app.adapters.ingestion:_normalized_slug",
      "line": 275,
      "args": [
        {
          "parameter": "value",
          "expression": "document.title",
          "category": "context",
          "origin": "from document.title"
        }
      ]
    },
    {
      "id": "app.adapters.ingestion:_suggest_hierarchy->app.adapters.ingestion:_normalized_slug:278",
      "source": "app.adapters.ingestion:_suggest_hierarchy",
      "target": "app.adapters.ingestion:_normalized_slug",
      "line": 278,
      "args": [
        {
          "parameter": "value",
          "expression": "document.title",
          "category": "context",
          "origin": "from document.title"
        }
      ]
    },
    {
      "id": "app.adapters.ingestion:_suggest_hierarchy->app.adapters.ingestion:_normalized_slug:281",
      "source": "app.adapters.ingestion:_suggest_hierarchy",
      "target": "app.adapters.ingestion:_normalized_slug",
      "line": 281,
      "args": [
        {
          "parameter": "value",
          "expression": "document.title",
          "category": "context",
          "origin": "from document.title"
        }
      ]
    },
    {
      "id": "app.adapters.ingestion:_suggest_hierarchy->app.adapters.ingestion:_normalized_slug:284",
      "source": "app.adapters.ingestion:_suggest_hierarchy",
      "target": "app.adapters.ingestion:_normalized_slug",
      "line": 284,
      "args": [
        {
          "parameter": "value",
          "expression": "document.title",
          "category": "context",
          "origin": "from document.title"
        }
      ]
    },
    {
      "id": "app.adapters.ingestion:_suggest_hierarchy->app.adapters.ingestion:_normalized_slug:287",
      "source": "app.adapters.ingestion:_suggest_hierarchy",
      "target": "app.adapters.ingestion:_normalized_slug",
      "line": 287,
      "args": [
        {
          "parameter": "value",
          "expression": "document.title",
          "category": "context",
          "origin": "from document.title"
        }
      ]
    },
    {
      "id": "app.adapters.ingestion:_to_structured_chunks->app.retrieval.chunking:StructureAwareChunker.chunk_structured:349",
      "source": "app.adapters.ingestion:_to_structured_chunks",
      "target": "app.retrieval.chunking:StructureAwareChunker.chunk_structured",
      "line": 349,
      "args": [
        {
          "parameter": "text",
          "expression": "document.content",
          "category": "context",
          "origin": "from document.content"
        },
        {
          "parameter": "title",
          "expression": "document.title",
          "category": "context",
          "origin": "from document.title"
        }
      ]
    },
    {
      "id": "app.adapters.ingestion:_to_structured_chunks->app.adapters.ingestion:_suggest_hierarchy:353",
      "source": "app.adapters.ingestion:_to_structured_chunks",
      "target": "app.adapters.ingestion:_suggest_hierarchy",
      "line": 353,
      "args": [
        {
          "parameter": "document",
          "expression": "document",
          "category": "forwarded",
          "origin": "caller parameter: document"
        },
        {
          "parameter": "metadata",
          "expression": "semantic_metadata",
          "category": "forwarded",
          "origin": "caller parameter: semantic_metadata"
        }
      ]
    },
    {
      "id": "app.adapters.ingestion:_to_structured_chunks->app.adapters.ingestion:_section_semantics:357",
      "source": "app.adapters.ingestion:_to_structured_chunks",
      "target": "app.adapters.ingestion:_section_semantics",
      "line": 357,
      "args": [
        {
          "parameter": "heading_path",
          "expression": "section.heading_path",
          "category": "state",
          "origin": "from section.heading_path"
        },
        {
          "parameter": "document",
          "expression": "document",
          "category": "forwarded",
          "origin": "caller parameter: document"
        }
      ]
    },
    {
      "id": "app.adapters.ingestion:_to_structured_chunks->app.adapters.ingestion:_embedding_prefix:396",
      "source": "app.adapters.ingestion:_to_structured_chunks",
      "target": "app.adapters.ingestion:_embedding_prefix",
      "line": 396,
      "args": [
        {
          "parameter": "metadata",
          "expression": "metadata",
          "category": "local",
          "origin": "local value: metadata"
        },
        {
          "parameter": "title",
          "expression": "document.title",
          "category": "context",
          "origin": "from document.title"
        },
        {
          "parameter": "heading_path",
          "expression": "section.heading_path",
          "category": "state",
          "origin": "from section.heading_path"
        }
      ]
    },
    {
      "id": "app.adapters.ingestion:_to_structured_chunks->app.retrieval.chunking:SentenceChunker.count_tokens:398",
      "source": "app.adapters.ingestion:_to_structured_chunks",
      "target": "app.retrieval.chunking:SentenceChunker.count_tokens",
      "line": 398,
      "args": [
        {
          "parameter": "text",
          "expression": "page_content",
          "category": "local",
          "origin": "local value: page_content"
        }
      ]
    },
    {
      "id": "app.agent.approval:PaymentApprovalNode.__call__->app.agent.tool_node:requested_calls:29",
      "source": "app.agent.approval:PaymentApprovalNode.__call__",
      "target": "app.agent.tool_node:requested_calls",
      "line": 29,
      "args": [
        {
          "parameter": "response",
          "expression": "state[\"messages\"][-1]",
          "category": "derived",
          "origin": "derived from state"
        }
      ]
    },
    {
      "id": "app.agent.approval:PaymentApprovalNode.__call__->app.tools.gateway:ToolExecutionGateway.prepare:44",
      "source": "app.agent.approval:PaymentApprovalNode.__call__",
      "target": "app.tools.gateway:ToolExecutionGateway.prepare",
      "line": 44,
      "args": [
        {
          "parameter": "auth_context",
          "expression": "runtime.context.auth_context",
          "category": "context",
          "origin": "from runtime.context.auth_context"
        },
        {
          "parameter": "tool_name",
          "expression": "call[\"name\"]",
          "category": "expression",
          "origin": "expression in caller"
        },
        {
          "parameter": "arguments",
          "expression": "call[\"args\"]",
          "category": "expression",
          "origin": "expression in caller"
        }
      ]
    },
    {
      "id": "app.agent.guardrail:_guard_payload->app.agent.guardrail:_bounded:160",
      "source": "app.agent.guardrail:_guard_payload",
      "target": "app.agent.guardrail:_bounded",
      "line": 160,
      "args": [
        {
          "parameter": "value",
          "expression": "message.content",
          "category": "state",
          "origin": "from message.content"
        },
        {
          "parameter": "limit",
          "expression": "350",
          "category": "literal",
          "origin": "literal in caller"
        }
      ]
    },
    {
      "id": "app.agent.guardrail:_guard_payload->app.agent.guardrail:_bounded:167",
      "source": "app.agent.guardrail:_guard_payload",
      "target": "app.agent.guardrail:_bounded",
      "line": 167,
      "args": [
        {
          "parameter": "value",
          "expression": "latest",
          "category": "local",
          "origin": "local value: latest"
        },
        {
          "parameter": "limit",
          "expression": "4_000",
          "category": "literal",
          "origin": "literal in caller"
        }
      ]
    },
    {
      "id": "app.agent.guardrail:ModelScopeGuard.__init__->app.llm.factory:ensure_chat_model:96",
      "source": "app.agent.guardrail:ModelScopeGuard.__init__",
      "target": "app.llm.factory:ensure_chat_model",
      "line": 96,
      "args": [
        {
          "parameter": "model",
          "expression": "model",
          "category": "forwarded",
          "origin": "caller parameter: model"
        }
      ]
    },
    {
      "id": "app.agent.guardrail:ModelScopeGuard.evaluate->app.latency:latency_span:101",
      "source": "app.agent.guardrail:ModelScopeGuard.evaluate",
      "target": "app.latency:latency_span",
      "line": 101,
      "args": [
        {
          "parameter": "name",
          "expression": "\"agent.model_invoke\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "model_role",
          "expression": "\"guard\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "model_call",
          "expression": "1",
          "category": "literal",
          "origin": "literal in caller"
        }
      ]
    },
    {
      "id": "app.agent.guardrail:ModelScopeGuard.evaluate->app.agent.guardrail:_guard_payload:107",
      "source": "app.agent.guardrail:ModelScopeGuard.evaluate",
      "target": "app.agent.guardrail:_guard_payload",
      "line": 107,
      "args": [
        {
          "parameter": "request",
          "expression": "request",
          "category": "forwarded",
          "origin": "caller parameter: request"
        }
      ]
    },
    {
      "id": "app.agent.guardrail:ModelScopeGuard.evaluate->app.latency:model_latency_attributes:115",
      "source": "app.agent.guardrail:ModelScopeGuard.evaluate",
      "target": "app.latency:model_latency_attributes",
      "line": 115,
      "args": [
        {
          "parameter": "provider",
          "expression": "result.provider",
          "category": "state",
          "origin": "from result.provider"
        },
        {
          "parameter": "metadata",
          "expression": "result.metadata",
          "category": "state",
          "origin": "from result.metadata"
        }
      ]
    },
    {
      "id": "app.agent.guardrail:ModelScopeGuard.evaluate->app.latency:Span.set_attribute:117",
      "source": "app.agent.guardrail:ModelScopeGuard.evaluate",
      "target": "app.latency:Span.set_attribute",
      "line": 117,
      "args": [
        {
          "parameter": "key",
          "expression": "\"model.provider\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "value",
          "expression": "result.provider",
          "category": "state",
          "origin": "from result.provider"
        }
      ]
    },
    {
      "id": "app.agent.guardrail:ModelScopeGuard.evaluate->app.latency:Span.set_attribute:118",
      "source": "app.agent.guardrail:ModelScopeGuard.evaluate",
      "target": "app.latency:Span.set_attribute",
      "line": 118,
      "args": [
        {
          "parameter": "key",
          "expression": "\"model.name\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "value",
          "expression": "result.model_name",
          "category": "state",
          "origin": "from result.model_name"
        }
      ]
    },
    {
      "id": "app.agent.guardrail:ModelScopeGuard.evaluate->app.latency:Span.set_attribute:119",
      "source": "app.agent.guardrail:ModelScopeGuard.evaluate",
      "target": "app.latency:Span.set_attribute",
      "line": 119,
      "args": [
        {
          "parameter": "key",
          "expression": "\"model.input_tokens\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "value",
          "expression": "usage.input_tokens",
          "category": "state",
          "origin": "from usage.input_tokens"
        }
      ]
    },
    {
      "id": "app.agent.guardrail:ModelScopeGuard.evaluate->app.latency:Span.set_attribute:120",
      "source": "app.agent.guardrail:ModelScopeGuard.evaluate",
      "target": "app.latency:Span.set_attribute",
      "line": 120,
      "args": [
        {
          "parameter": "key",
          "expression": "\"model.output_tokens\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "value",
          "expression": "usage.output_tokens",
          "category": "state",
          "origin": "from usage.output_tokens"
        }
      ]
    },
    {
      "id": "app.agent.guardrail:ModelScopeGuard.evaluate->app.agent.guardrail:_uncertain_decision:131",
      "source": "app.agent.guardrail:ModelScopeGuard.evaluate",
      "target": "app.agent.guardrail:_uncertain_decision",
      "line": 131,
      "args": []
    },
    {
      "id": "app.agent.model_node:CallModelNode.__init__->app.llm.factory:ensure_chat_model:35",
      "source": "app.agent.model_node:CallModelNode.__init__",
      "target": "app.llm.factory:ensure_chat_model",
      "line": 35,
      "args": [
        {
          "parameter": "model",
          "expression": "model",
          "category": "forwarded",
          "origin": "caller parameter: model"
        }
      ]
    },
    {
      "id": "app.agent.model_node:CallModelNode.__call__->app.agent.model_routing:escalate_route:59",
      "source": "app.agent.model_node:CallModelNode.__call__",
      "target": "app.agent.model_routing:escalate_route",
      "line": 59,
      "args": [
        {
          "parameter": "model",
          "expression": "self._model",
          "category": "state",
          "origin": "from self._model"
        },
        {
          "parameter": "state",
          "expression": "state",
          "category": "forwarded",
          "origin": "caller parameter: state"
        },
        {
          "parameter": "reason",
          "expression": "\"Comparison evidence is incomplete or conflicting.\"",
          "category": "literal",
          "origin": "literal in caller"
        }
      ]
    },
    {
      "id": "app.agent.model_node:CallModelNode.__call__->app.latency:latency_span:64",
      "source": "app.agent.model_node:CallModelNode.__call__",
      "target": "app.latency:latency_span",
      "line": 64,
      "args": [
        {
          "parameter": "name",
          "expression": "\"agent.model_prepare\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "model_call",
          "expression": "state[\"model_calls\"] + 1",
          "category": "derived",
          "origin": "derived from state"
        },
        {
          "parameter": "active_tool_count",
          "expression": "len(state[\"active_tool_names\"])",
          "category": "computed",
          "origin": "result of len()"
        },
        {
          "parameter": "authorized_catalog_count",
          "expression": "len(runtime.context.tool_catalog)",
          "category": "computed",
          "origin": "result of len()"
        }
      ]
    },
    {
      "id": "app.agent.model_node:CallModelNode.__call__->app.agent.selection:selection_schema:70",
      "source": "app.agent.model_node:CallModelNode.__call__",
      "target": "app.agent.selection:selection_schema",
      "line": 70,
      "args": [
        {
          "parameter": "task_limit",
          "expression": "runtime.context.task_tool_limit",
          "category": "context",
          "origin": "from runtime.context.task_tool_limit"
        }
      ]
    },
    {
      "id": "app.agent.model_node:CallModelNode.__call__->app.agent.model_node:CallModelNode._authorized_tool_schemas:71",
      "source": "app.agent.model_node:CallModelNode.__call__",
      "target": "app.agent.model_node:CallModelNode._authorized_tool_schemas",
      "line": 71,
      "args": [
        {
          "parameter": "context",
          "expression": "runtime.context",
          "category": "context",
          "origin": "from runtime.context"
        },
        {
          "parameter": "state",
          "expression": "state",
          "category": "forwarded",
          "origin": "caller parameter: state"
        }
      ]
    },
    {
      "id": "app.agent.model_node:CallModelNode.__call__->app.agent.model_routing:escalate_route:100",
      "source": "app.agent.model_node:CallModelNode.__call__",
      "target": "app.agent.model_routing:escalate_route",
      "line": 100,
      "args": [
        {
          "parameter": "model",
          "expression": "self._model",
          "category": "state",
          "origin": "from self._model"
        },
        {
          "parameter": "state",
          "expression": "state",
          "category": "forwarded",
          "origin": "caller parameter: state"
        },
        {
          "parameter": "reason",
          "expression": "\"Tool execution or activation failed.\"",
          "category": "literal",
          "origin": "literal in caller"
        }
      ]
    },
    {
      "id": "app.agent.model_node:CallModelNode.__call__->app.latency:latency_span:105",
      "source": "app.agent.model_node:CallModelNode.__call__",
      "target": "app.latency:latency_span",
      "line": 105,
      "args": [
        {
          "parameter": "name",
          "expression": "\"agent.model_invoke\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "model_role",
          "expression": "\"agent\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "model_name",
          "expression": "str(getattr(self._model, \"model\", \"unknown\"))",
          "category": "computed",
          "origin": "result of str()"
        },
        {
          "parameter": "model_call",
          "expression": "state[\"model_calls\"] + 1",
          "category": "derived",
          "origin": "derived from state"
        }
      ]
    },
    {
      "id": "app.agent.model_node:CallModelNode.__call__->app.agent.model_routing:selected_model:111",
      "source": "app.agent.model_node:CallModelNode.__call__",
      "target": "app.agent.model_routing:selected_model",
      "line": 111,
      "args": [
        {
          "parameter": "model",
          "expression": "self._model",
          "category": "state",
          "origin": "from self._model"
        },
        {
          "parameter": "state",
          "expression": "{**state, **escalation}",
          "category": "constructed",
          "origin": "constructed in caller"
        }
      ]
    },
    {
      "id": "app.agent.model_node:CallModelNode.__call__->app.latency:model_latency_attributes:129",
      "source": "app.agent.model_node:CallModelNode.__call__",
      "target": "app.latency:model_latency_attributes",
      "line": 129,
      "args": [
        {
          "parameter": "provider",
          "expression": "result.provider",
          "category": "state",
          "origin": "from result.provider"
        },
        {
          "parameter": "metadata",
          "expression": "result.metadata",
          "category": "state",
          "origin": "from result.metadata"
        }
      ]
    },
    {
      "id": "app.agent.model_node:CallModelNode.__call__->app.latency:Span.set_attribute:131",
      "source": "app.agent.model_node:CallModelNode.__call__",
      "target": "app.latency:Span.set_attribute",
      "line": 131,
      "args": [
        {
          "parameter": "key",
          "expression": "\"model.provider\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "value",
          "expression": "result.provider",
          "category": "state",
          "origin": "from result.provider"
        }
      ]
    },
    {
      "id": "app.agent.model_node:CallModelNode.__call__->app.latency:Span.set_attribute:132",
      "source": "app.agent.model_node:CallModelNode.__call__",
      "target": "app.latency:Span.set_attribute",
      "line": 132,
      "args": [
        {
          "parameter": "key",
          "expression": "\"model.name\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "value",
          "expression": "result.model_name",
          "category": "state",
          "origin": "from result.model_name"
        }
      ]
    },
    {
      "id": "app.agent.model_node:CallModelNode.__call__->app.latency:Span.set_attribute:133",
      "source": "app.agent.model_node:CallModelNode.__call__",
      "target": "app.latency:Span.set_attribute",
      "line": 133,
      "args": [
        {
          "parameter": "key",
          "expression": "\"model.input_tokens\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "value",
          "expression": "usage.input_tokens",
          "category": "state",
          "origin": "from usage.input_tokens"
        }
      ]
    },
    {
      "id": "app.agent.model_node:CallModelNode.__call__->app.latency:Span.set_attribute:134",
      "source": "app.agent.model_node:CallModelNode.__call__",
      "target": "app.latency:Span.set_attribute",
      "line": 134,
      "args": [
        {
          "parameter": "key",
          "expression": "\"model.output_tokens\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "value",
          "expression": "usage.output_tokens",
          "category": "state",
          "origin": "from usage.output_tokens"
        }
      ]
    },
    {
      "id": "app.agent.model_node:CallModelNode.__call__->app.latency:Span.set_attribute:135",
      "source": "app.agent.model_node:CallModelNode.__call__",
      "target": "app.latency:Span.set_attribute",
      "line": 135,
      "args": [
        {
          "parameter": "key",
          "expression": "\"model.output_kind\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "value",
          "expression": "\"selection\"\n                if any(call[\"name\"] == \"select_tools\" for call in response.tool_calls)\n                else \"task\"\n                if response.tool_calls\n                else \"answer\"",
          "category": "expression",
          "origin": "expression in caller"
        }
      ]
    },
    {
      "id": "app.agent.model_node:CallModelNode.__call__->app.agent.model_routing:escalate_route:150",
      "source": "app.agent.model_node:CallModelNode.__call__",
      "target": "app.agent.model_routing:escalate_route",
      "line": 150,
      "args": [
        {
          "parameter": "model",
          "expression": "self._model",
          "category": "state",
          "origin": "from self._model"
        },
        {
          "parameter": "state",
          "expression": "state",
          "category": "forwarded",
          "origin": "caller parameter: state"
        },
        {
          "parameter": "reason",
          "expression": "\"Generation produced no usable answer or tool call.\"",
          "category": "literal",
          "origin": "literal in caller"
        }
      ]
    },
    {
      "id": "app.agent.model_node:CallModelNode._authorized_tool_schemas->app.tools.gateway:ToolExecutionGateway.registration:189",
      "source": "app.agent.model_node:CallModelNode._authorized_tool_schemas",
      "target": "app.tools.gateway:ToolExecutionGateway.registration",
      "line": 189,
      "args": [
        {
          "parameter": "tool_name",
          "expression": "name",
          "category": "local",
          "origin": "local value: name"
        }
      ]
    },
    {
      "id": "app.agent.model_node:CallModelNode._authorized_tool_schemas->app.agent.model_node:_model_tool_schema:193",
      "source": "app.agent.model_node:CallModelNode._authorized_tool_schemas",
      "target": "app.agent.model_node:_model_tool_schema",
      "line": 193,
      "args": [
        {
          "parameter": "name",
          "expression": "name",
          "category": "local",
          "origin": "local value: name"
        },
        {
          "parameter": "registration",
          "expression": "registration",
          "category": "local",
          "origin": "local value: registration"
        },
        {
          "parameter": "hide_user_id",
          "expression": "context.auth_context.scope_for_tool(name) is ToolAccessScope.OWN",
          "category": "derived",
          "origin": "derived from context"
        }
      ]
    },
    {
      "id": "app.agent.model_node:CallModelNode._authorized_tool_schemas->app.schemas.security:AuthContext.scope_for_tool:197",
      "source": "app.agent.model_node:CallModelNode._authorized_tool_schemas",
      "target": "app.schemas.security:AuthContext.scope_for_tool",
      "line": 197,
      "args": [
        {
          "parameter": "tool_name",
          "expression": "name",
          "category": "local",
          "origin": "local value: name"
        }
      ]
    },
    {
      "id": "app.agent.model_routing:RouteTaskNode.__call__->app.agent.model_routing:RouteTaskNode._decision:95",
      "source": "app.agent.model_routing:RouteTaskNode.__call__",
      "target": "app.agent.model_routing:RouteTaskNode._decision",
      "line": 95,
      "args": [
        {
          "parameter": "tier",
          "expression": "\"pro\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "reason",
          "expression": "\"Evidence plan has missing comparison cells or source conflicts.\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "source",
          "expression": "\"controller\"",
          "category": "literal",
          "origin": "literal in caller"
        }
      ]
    },
    {
      "id": "app.agent.model_routing:RouteTaskNode.__call__->app.agent.model_routing:RouteTaskNode._decision:109",
      "source": "app.agent.model_routing:RouteTaskNode.__call__",
      "target": "app.agent.model_routing:RouteTaskNode._decision",
      "line": 109,
      "args": [
        {
          "parameter": "tier",
          "expression": "\"pro\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "reason",
          "expression": "\"Existing workflow needs dependency planning or recovery.\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "source",
          "expression": "\"controller\"",
          "category": "literal",
          "origin": "literal in caller"
        }
      ]
    },
    {
      "id": "app.agent.model_routing:RouteTaskNode.__call__->app.agent.model_routing:RouteTaskNode._decision:115",
      "source": "app.agent.model_routing:RouteTaskNode.__call__",
      "target": "app.agent.model_routing:RouteTaskNode._decision",
      "line": 115,
      "args": [
        {
          "parameter": "tier",
          "expression": "\"pro\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "reason",
          "expression": "\"No spare model call for assessment.\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "source",
          "expression": "\"controller\"",
          "category": "literal",
          "origin": "literal in caller"
        }
      ]
    },
    {
      "id": "app.agent.model_routing:RouteTaskNode.__call__->app.latency:latency_span:128",
      "source": "app.agent.model_routing:RouteTaskNode.__call__",
      "target": "app.latency:latency_span",
      "line": 128,
      "args": [
        {
          "parameter": "name",
          "expression": "\"agent.model_invoke\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "model_role",
          "expression": "\"agent\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "phase",
          "expression": "\"model_route\"",
          "category": "literal",
          "origin": "literal in caller"
        }
      ]
    },
    {
      "id": "app.agent.model_routing:RouteTaskNode.__call__->app.agent.model_routing:RoutingModels.invoke_structured:132",
      "source": "app.agent.model_routing:RouteTaskNode.__call__",
      "target": "app.agent.model_routing:RoutingModels.invoke_structured",
      "line": 132,
      "args": [
        {
          "parameter": "messages",
          "expression": "[\n                        SystemMessage(content=ROUTING_PROMPT),\n                        HumanMessage(content=json.dumps(payload)),\n                    ]",
          "category": "constructed",
          "origin": "constructed in caller"
        },
        {
          "parameter": "schema",
          "expression": "TaskAssessment",
          "category": "local",
          "origin": "local value: TaskAssessment"
        }
      ]
    },
    {
      "id": "app.agent.model_routing:RouteTaskNode.__call__->app.latency:model_latency_attributes:143",
      "source": "app.agent.model_routing:RouteTaskNode.__call__",
      "target": "app.latency:model_latency_attributes",
      "line": 143,
      "args": [
        {
          "parameter": "provider",
          "expression": "raw.provider",
          "category": "state",
          "origin": "from raw.provider"
        },
        {
          "parameter": "metadata",
          "expression": "raw.metadata",
          "category": "state",
          "origin": "from raw.metadata"
        }
      ]
    },
    {
      "id": "app.agent.model_routing:RouteTaskNode.__call__->app.agent.model_routing:RouteTaskNode._decision:146",
      "source": "app.agent.model_routing:RouteTaskNode.__call__",
      "target": "app.agent.model_routing:RouteTaskNode._decision",
      "line": 146,
      "args": [
        {
          "parameter": "tier",
          "expression": "\"pro\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "reason",
          "expression": "\"Task assessment was invalid.\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "source",
          "expression": "\"assessment_failure\"",
          "category": "literal",
          "origin": "literal in caller"
        }
      ]
    },
    {
      "id": "app.agent.model_routing:RouteTaskNode.__call__->app.agent.model_routing:RouteTaskNode._usage:149",
      "source": "app.agent.model_routing:RouteTaskNode.__call__",
      "target": "app.agent.model_routing:RouteTaskNode._usage",
      "line": 149,
      "args": [
        {
          "parameter": "result",
          "expression": "raw",
          "category": "local",
          "origin": "local value: raw"
        },
        {
          "parameter": "started",
          "expression": "started",
          "category": "local",
          "origin": "local value: started"
        }
      ]
    },
    {
      "id": "app.agent.model_routing:RouteTaskNode.__call__->app.latency:model_latency_attributes:153",
      "source": "app.agent.model_routing:RouteTaskNode.__call__",
      "target": "app.latency:model_latency_attributes",
      "line": 153,
      "args": [
        {
          "parameter": "provider",
          "expression": "result.provider",
          "category": "state",
          "origin": "from result.provider"
        },
        {
          "parameter": "metadata",
          "expression": "result.metadata",
          "category": "state",
          "origin": "from result.metadata"
        }
      ]
    },
    {
      "id": "app.agent.model_routing:RouteTaskNode.__call__->app.latency:Span.set_attribute:155",
      "source": "app.agent.model_routing:RouteTaskNode.__call__",
      "target": "app.latency:Span.set_attribute",
      "line": 155,
      "args": [
        {
          "parameter": "key",
          "expression": "\"model.name\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "value",
          "expression": "result.model_name",
          "category": "state",
          "origin": "from result.model_name"
        }
      ]
    },
    {
      "id": "app.agent.model_routing:RouteTaskNode.__call__->app.agent.model_routing:RouteTaskNode._decision:167",
      "source": "app.agent.model_routing:RouteTaskNode.__call__",
      "target": "app.agent.model_routing:RouteTaskNode._decision",
      "line": 167,
      "args": [
        {
          "parameter": "tier",
          "expression": "tier",
          "category": "local",
          "origin": "local value: tier"
        },
        {
          "parameter": "reason",
          "expression": "a.reason",
          "category": "state",
          "origin": "from a.reason"
        },
        {
          "parameter": "source",
          "expression": "\"task_assessment\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "assessment",
          "expression": "a.model_dump()",
          "category": "computed",
          "origin": "result of a.model_dump()"
        }
      ]
    },
    {
      "id": "app.agent.model_routing:RouteTaskNode.__call__->app.agent.model_routing:RouteTaskNode._usage:168",
      "source": "app.agent.model_routing:RouteTaskNode.__call__",
      "target": "app.agent.model_routing:RouteTaskNode._usage",
      "line": 168,
      "args": [
        {
          "parameter": "result",
          "expression": "result",
          "category": "local",
          "origin": "local value: result"
        },
        {
          "parameter": "started",
          "expression": "started",
          "category": "local",
          "origin": "local value: started"
        }
      ]
    },
    {
      "id": "app.agent.payment_runs:PaymentRuns.status->app.agent.payment_runs:PaymentRuns._get:67",
      "source": "app.agent.payment_runs:PaymentRuns.status",
      "target": "app.agent.payment_runs:PaymentRuns._get",
      "line": 67,
      "args": [
        {
          "parameter": "run_id",
          "expression": "run_id",
          "category": "forwarded",
          "origin": "caller parameter: run_id"
        },
        {
          "parameter": "actor",
          "expression": "actor",
          "category": "forwarded",
          "origin": "caller parameter: actor"
        }
      ]
    },
    {
      "id": "app.agent.payment_runs:PaymentRuns.decide->app.agent.payment_runs:PaymentRuns._get:89",
      "source": "app.agent.payment_runs:PaymentRuns.decide",
      "target": "app.agent.payment_runs:PaymentRuns._get",
      "line": 89,
      "args": [
        {
          "parameter": "run_id",
          "expression": "run_id",
          "category": "forwarded",
          "origin": "caller parameter: run_id"
        },
        {
          "parameter": "actor",
          "expression": "actor",
          "category": "forwarded",
          "origin": "caller parameter: actor"
        }
      ]
    },
    {
      "id": "app.agent.payment_runs:PaymentRuns.decide->app.agent.payment_response:build_payment_response:134",
      "source": "app.agent.payment_runs:PaymentRuns.decide",
      "target": "app.agent.payment_response:build_payment_response",
      "line": 134,
      "args": [
        {
          "parameter": "result",
          "expression": "result",
          "category": "local",
          "origin": "local value: result"
        },
        {
          "parameter": "run_id",
          "expression": "run_id",
          "category": "forwarded",
          "origin": "caller parameter: run_id"
        }
      ]
    },
    {
      "id": "app.agent.routing:ModelResponseRouter.__call__->app.agent.tool_node:requested_calls:29",
      "source": "app.agent.routing:ModelResponseRouter.__call__",
      "target": "app.agent.tool_node:requested_calls",
      "line": 29,
      "args": [
        {
          "parameter": "response",
          "expression": "response",
          "category": "local",
          "origin": "local value: response"
        }
      ]
    },
    {
      "id": "app.agent.routing:ModelResponseRouter.__call__->app.agent.tool_node:requested_calls:32",
      "source": "app.agent.routing:ModelResponseRouter.__call__",
      "target": "app.agent.tool_node:requested_calls",
      "line": 32,
      "args": [
        {
          "parameter": "response",
          "expression": "response",
          "category": "local",
          "origin": "local value: response"
        }
      ]
    },
    {
      "id": "app.agent.service:AgentService.__init__->app.tools.gateway:ToolExecutionGateway.registration:72",
      "source": "app.agent.service:AgentService.__init__",
      "target": "app.tools.gateway:ToolExecutionGateway.registration",
      "line": 72,
      "args": [
        {
          "parameter": "tool_name",
          "expression": "SELECT_TOOLS",
          "category": "local",
          "origin": "local value: SELECT_TOOLS"
        }
      ]
    },
    {
      "id": "app.agent.service:AgentService.__init__->app.llm.factory:ensure_chat_model:80",
      "source": "app.agent.service:AgentService.__init__",
      "target": "app.llm.factory:ensure_chat_model",
      "line": 80,
      "args": [
        {
          "parameter": "model",
          "expression": "model",
          "category": "forwarded",
          "origin": "caller parameter: model"
        }
      ]
    },
    {
      "id": "app.agent.service:AgentService.run->app.latency:latency_span:104",
      "source": "app.agent.service:AgentService.run",
      "target": "app.latency:latency_span",
      "line": 104,
      "args": [
        {
          "parameter": "name",
          "expression": "\"agent.run\"",
          "category": "literal",
          "origin": "literal in caller"
        }
      ]
    },
    {
      "id": "app.agent.service:AgentService.run->app.agent.service:AgentService._run:105",
      "source": "app.agent.service:AgentService.run",
      "target": "app.agent.service:AgentService._run",
      "line": 105,
      "args": [
        {
          "parameter": "request",
          "expression": "request",
          "category": "forwarded",
          "origin": "caller parameter: request"
        },
        {
          "parameter": "auth_context",
          "expression": "auth_context",
          "category": "forwarded",
          "origin": "caller parameter: auth_context"
        }
      ]
    },
    {
      "id": "app.agent.service:AgentService.run->app.latency:Span.set_attribute:107",
      "source": "app.agent.service:AgentService.run",
      "target": "app.latency:Span.set_attribute",
      "line": 107,
      "args": [
        {
          "parameter": "key",
          "expression": "\"agent.status\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "value",
          "expression": "result.response.status.value",
          "category": "state",
          "origin": "from result.response.status.value"
        }
      ]
    },
    {
      "id": "app.agent.service:AgentService._run->app.latency:current_latency_trace:113",
      "source": "app.agent.service:AgentService._run",
      "target": "app.latency:current_latency_trace",
      "line": 113,
      "args": []
    },
    {
      "id": "app.agent.service:AgentService._run->app.latency:latency_span:119",
      "source": "app.agent.service:AgentService._run",
      "target": "app.latency:latency_span",
      "line": 119,
      "args": [
        {
          "parameter": "name",
          "expression": "\"agent.scope_guard\"",
          "category": "literal",
          "origin": "literal in caller"
        }
      ]
    },
    {
      "id": "app.agent.service:AgentService._run->app.latency:Span.set_attribute:122",
      "source": "app.agent.service:AgentService._run",
      "target": "app.latency:Span.set_attribute",
      "line": 122,
      "args": [
        {
          "parameter": "key",
          "expression": "\"guard.verdict\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "value",
          "expression": "guard_run.decision.verdict.value",
          "category": "state",
          "origin": "from guard_run.decision.verdict.value"
        }
      ]
    },
    {
      "id": "app.agent.service:AgentService._run->app.latency:Span.set_attribute:125",
      "source": "app.agent.service:AgentService._run",
      "target": "app.latency:Span.set_attribute",
      "line": 125,
      "args": [
        {
          "parameter": "key",
          "expression": "\"guard.scope\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "value",
          "expression": "guard_run.decision.scope.value",
          "category": "state",
          "origin": "from guard_run.decision.scope.value"
        }
      ]
    },
    {
      "id": "app.agent.service:AgentService._run->app.latency:Span.set_attribute:128",
      "source": "app.agent.service:AgentService._run",
      "target": "app.latency:Span.set_attribute",
      "line": 128,
      "args": [
        {
          "parameter": "key",
          "expression": "\"guard.risk\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "value",
          "expression": "guard_run.decision.risk.value",
          "category": "state",
          "origin": "from guard_run.decision.risk.value"
        }
      ]
    },
    {
      "id": "app.agent.service:AgentService._run->app.agent.guardrail:guard_allows:134",
      "source": "app.agent.service:AgentService._run",
      "target": "app.agent.guardrail:guard_allows",
      "line": 134,
      "args": [
        {
          "parameter": "decision",
          "expression": "guard_run.decision",
          "category": "state",
          "origin": "from guard_run.decision"
        }
      ]
    },
    {
      "id": "app.agent.service:AgentService._run->app.latency:latency_span:155",
      "source": "app.agent.service:AgentService._run",
      "target": "app.latency:latency_span",
      "line": 155,
      "args": [
        {
          "parameter": "name",
          "expression": "\"agent.catalog_build\"",
          "category": "literal",
          "origin": "literal in caller"
        }
      ]
    },
    {
      "id": "app.agent.service:AgentService._run->app.tools.gateway:ToolExecutionGateway.authorized_registrations:159",
      "source": "app.agent.service:AgentService._run",
      "target": "app.tools.gateway:ToolExecutionGateway.authorized_registrations",
      "line": 159,
      "args": [
        {
          "parameter": "auth_context",
          "expression": "auth_context",
          "category": "forwarded",
          "origin": "caller parameter: auth_context"
        }
      ]
    },
    {
      "id": "app.agent.service:AgentService._run->app.latency:Span.set_attribute:163",
      "source": "app.agent.service:AgentService._run",
      "target": "app.latency:Span.set_attribute",
      "line": 163,
      "args": [
        {
          "parameter": "key",
          "expression": "\"agent.authorized_catalog_count\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "value",
          "expression": "len(catalog)",
          "category": "computed",
          "origin": "result of len()"
        }
      ]
    },
    {
      "id": "app.agent.service:AgentService._run->app.agent.service:AgentService._recursion_limit:174",
      "source": "app.agent.service:AgentService._run",
      "target": "app.agent.service:AgentService._recursion_limit",
      "line": 174,
      "args": []
    },
    {
      "id": "app.agent.service:AgentService._run->app.agent.service:AgentService._graph_input:181",
      "source": "app.agent.service:AgentService._run",
      "target": "app.agent.service:AgentService._graph_input",
      "line": 181,
      "args": [
        {
          "parameter": "request",
          "expression": "request",
          "category": "forwarded",
          "origin": "caller parameter: request"
        }
      ]
    },
    {
      "id": "app.agent.service:AgentService._run->app.agent.payment_response:build_payment_response:185",
      "source": "app.agent.service:AgentService._run",
      "target": "app.agent.payment_response:build_payment_response",
      "line": 185,
      "args": [
        {
          "parameter": "result",
          "expression": "graph_result",
          "category": "local",
          "origin": "local value: graph_result"
        },
        {
          "parameter": "run_id",
          "expression": "run_id",
          "category": "local",
          "origin": "local value: run_id"
        }
      ]
    },
    {
      "id": "app.agent.service:AgentService._run->app.agent.service:_sanitize_output:198",
      "source": "app.agent.service:AgentService._run",
      "target": "app.agent.service:_sanitize_output",
      "line": 198,
      "args": [
        {
          "parameter": "message",
          "expression": "_last_assistant_text(graph_result[\"messages\"])",
          "category": "computed",
          "origin": "result of _last_assistant_text()"
        }
      ]
    },
    {
      "id": "app.agent.service:AgentService._run->app.agent.service:_last_assistant_text:199",
      "source": "app.agent.service:AgentService._run",
      "target": "app.agent.service:_last_assistant_text",
      "line": 199,
      "args": [
        {
          "parameter": "messages",
          "expression": "graph_result[\"messages\"]",
          "category": "expression",
          "origin": "expression in caller"
        }
      ]
    },
    {
      "id": "app.agent.service:AgentService._graph_input->app.agent.state:create_graph_input:290",
      "source": "app.agent.service:AgentService._graph_input",
      "target": "app.agent.state:create_graph_input",
      "line": 290,
      "args": [
        {
          "parameter": "messages",
          "expression": "_to_langchain_messages(request)",
          "category": "computed",
          "origin": "result of _to_langchain_messages()"
        }
      ]
    },
    {
      "id": "app.agent.service:AgentService._graph_input->app.agent.service:_to_langchain_messages:290",
      "source": "app.agent.service:AgentService._graph_input",
      "target": "app.agent.service:_to_langchain_messages",
      "line": 290,
      "args": [
        {
          "parameter": "request",
          "expression": "request",
          "category": "forwarded",
          "origin": "caller parameter: request"
        }
      ]
    },
    {
      "id": "app.agent.tool_node:tool_limit_response->app.agent.tool_node:requested_calls:273",
      "source": "app.agent.tool_node:tool_limit_response",
      "target": "app.agent.tool_node:requested_calls",
      "line": 273,
      "args": [
        {
          "parameter": "response",
          "expression": "model_response",
          "category": "local",
          "origin": "local value: model_response"
        }
      ]
    },
    {
      "id": "app.agent.tool_node:tool_limit_response->app.agent.tool_node:selection_event:296",
      "source": "app.agent.tool_node:tool_limit_response",
      "target": "app.agent.tool_node:selection_event",
      "line": 296,
      "args": [
        {
          "parameter": "call",
          "expression": "call",
          "category": "local",
          "origin": "local value: call"
        },
        {
          "parameter": "state",
          "expression": "state",
          "category": "forwarded",
          "origin": "caller parameter: state"
        },
        {
          "parameter": "active_names",
          "expression": "state[\"active_tool_names\"]",
          "category": "derived",
          "origin": "derived from state"
        },
        {
          "parameter": "error",
          "expression": "error",
          "category": "local",
          "origin": "local value: error"
        },
        {
          "parameter": "latency",
          "expression": "0.0",
          "category": "literal",
          "origin": "literal in caller"
        }
      ]
    },
    {
      "id": "app.agent.tool_node:ExecuteToolsNode.__call__->app.agent.tool_node:requested_calls:79",
      "source": "app.agent.tool_node:ExecuteToolsNode.__call__",
      "target": "app.agent.tool_node:requested_calls",
      "line": 79,
      "args": [
        {
          "parameter": "response",
          "expression": "model_response",
          "category": "local",
          "origin": "local value: model_response"
        }
      ]
    },
    {
      "id": "app.agent.tool_node:ExecuteToolsNode.__call__->app.latency:latency_span:85",
      "source": "app.agent.tool_node:ExecuteToolsNode.__call__",
      "target": "app.latency:latency_span",
      "line": 85,
      "args": [
        {
          "parameter": "name",
          "expression": "\"agent.select_tools\" if call[\"name\"] == SELECT_TOOLS else \"agent.tool\"",
          "category": "expression",
          "origin": "expression in caller"
        },
        {
          "parameter": "tool_name",
          "expression": "call[\"name\"]",
          "category": "expression",
          "origin": "expression in caller"
        },
        {
          "parameter": "model_call",
          "expression": "state[\"model_calls\"]",
          "category": "derived",
          "origin": "derived from state"
        }
      ]
    },
    {
      "id": "app.agent.tool_node:ExecuteToolsNode.__call__->app.agent.tool_node:ExecuteToolsNode._select:105",
      "source": "app.agent.tool_node:ExecuteToolsNode.__call__",
      "target": "app.agent.tool_node:ExecuteToolsNode._select",
      "line": 105,
      "args": [
        {
          "parameter": "call",
          "expression": "call",
          "category": "local",
          "origin": "local value: call"
        },
        {
          "parameter": "context",
          "expression": "runtime.context",
          "category": "context",
          "origin": "from runtime.context"
        }
      ]
    },
    {
      "id": "app.agent.tool_node:ExecuteToolsNode.__call__->app.tools.gateway:ToolExecutionGateway.prepare:122",
      "source": "app.agent.tool_node:ExecuteToolsNode.__call__",
      "target": "app.tools.gateway:ToolExecutionGateway.prepare",
      "line": 122,
      "args": [
        {
          "parameter": "auth_context",
          "expression": "runtime.context.auth_context",
          "category": "context",
          "origin": "from runtime.context.auth_context"
        },
        {
          "parameter": "tool_name",
          "expression": "call[\"name\"]",
          "category": "expression",
          "origin": "expression in caller"
        },
        {
          "parameter": "arguments",
          "expression": "call[\"args\"]",
          "category": "expression",
          "origin": "expression in caller"
        }
      ]
    },
    {
      "id": "app.agent.tool_node:ExecuteToolsNode.__call__->app.agent.tool_node:ExecuteToolsNode._run_one:131",
      "source": "app.agent.tool_node:ExecuteToolsNode.__call__",
      "target": "app.agent.tool_node:ExecuteToolsNode._run_one",
      "line": 131,
      "args": [
        {
          "parameter": "call",
          "expression": "call",
          "category": "local",
          "origin": "local value: call"
        },
        {
          "parameter": "context",
          "expression": "runtime.context",
          "category": "context",
          "origin": "from runtime.context"
        }
      ]
    },
    {
      "id": "app.agent.tool_node:ExecuteToolsNode.__call__->app.latency:Span.set_attribute:135",
      "source": "app.agent.tool_node:ExecuteToolsNode.__call__",
      "target": "app.latency:Span.set_attribute",
      "line": 135,
      "args": [
        {
          "parameter": "key",
          "expression": "\"tool.executed\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "value",
          "expression": "True",
          "category": "literal",
          "origin": "literal in caller"
        }
      ]
    },
    {
      "id": "app.agent.tool_node:ExecuteToolsNode.__call__->app.latency:Span.set_attribute:136",
      "source": "app.agent.tool_node:ExecuteToolsNode.__call__",
      "target": "app.latency:Span.set_attribute",
      "line": 136,
      "args": [
        {
          "parameter": "key",
          "expression": "\"tool.result_error\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "value",
          "expression": "result.content.lstrip().startswith(\"Error:\")",
          "category": "computed",
          "origin": "result of result.content.lstrip().startswith()"
        }
      ]
    },
    {
      "id": "app.agent.tool_node:ExecuteToolsNode.__call__->app.agent.tool_node:ExecuteToolsNode._log_success:144",
      "source": "app.agent.tool_node:ExecuteToolsNode.__call__",
      "target": "app.agent.tool_node:ExecuteToolsNode._log_success",
      "line": 144,
      "args": [
        {
          "parameter": "tool_name",
          "expression": "call[\"name\"]",
          "category": "expression",
          "origin": "expression in caller"
        },
        {
          "parameter": "result",
          "expression": "result",
          "category": "local",
          "origin": "local value: result"
        },
        {
          "parameter": "context",
          "expression": "runtime.context",
          "category": "context",
          "origin": "from runtime.context"
        }
      ]
    },
    {
      "id": "app.agent.tool_node:ExecuteToolsNode.__call__->app.agent.tool_node:ExecuteToolsNode._safe_error:150",
      "source": "app.agent.tool_node:ExecuteToolsNode.__call__",
      "target": "app.agent.tool_node:ExecuteToolsNode._safe_error",
      "line": 150,
      "args": [
        {
          "parameter": "tool_name",
          "expression": "call[\"name\"]",
          "category": "expression",
          "origin": "expression in caller"
        },
        {
          "parameter": "error",
          "expression": "exc",
          "category": "local",
          "origin": "local value: exc"
        },
        {
          "parameter": "context",
          "expression": "runtime.context",
          "category": "context",
          "origin": "from runtime.context"
        }
      ]
    },
    {
      "id": "app.agent.tool_node:ExecuteToolsNode.__call__->app.latency:Span.set_attribute:158",
      "source": "app.agent.tool_node:ExecuteToolsNode.__call__",
      "target": "app.latency:Span.set_attribute",
      "line": 158,
      "args": [
        {
          "parameter": "key",
          "expression": "\"active_tool_count\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "value",
          "expression": "len(active_names)",
          "category": "computed",
          "origin": "result of len()"
        }
      ]
    },
    {
      "id": "app.agent.tool_node:ExecuteToolsNode.__call__->app.latency:Span.set_attribute:160",
      "source": "app.agent.tool_node:ExecuteToolsNode.__call__",
      "target": "app.latency:Span.set_attribute",
      "line": 160,
      "args": [
        {
          "parameter": "key",
          "expression": "\"active_tool_names\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "value",
          "expression": "list(active_names)",
          "category": "computed",
          "origin": "result of list()"
        }
      ]
    },
    {
      "id": "app.agent.tool_node:ExecuteToolsNode.__call__->app.agent.tool_node:selection_event:162",
      "source": "app.agent.tool_node:ExecuteToolsNode.__call__",
      "target": "app.agent.tool_node:selection_event",
      "line": 162,
      "args": [
        {
          "parameter": "call",
          "expression": "call",
          "category": "local",
          "origin": "local value: call"
        },
        {
          "parameter": "state",
          "expression": "state",
          "category": "forwarded",
          "origin": "caller parameter: state"
        },
        {
          "parameter": "active_names",
          "expression": "active_names",
          "category": "local",
          "origin": "local value: active_names"
        },
        {
          "parameter": "error",
          "expression": "error",
          "category": "local",
          "origin": "local value: error"
        },
        {
          "parameter": "latency",
          "expression": "perf_counter() - started_at",
          "category": "expression",
          "origin": "expression in caller"
        }
      ]
    },
    {
      "id": "app.agent.tool_node:ExecuteToolsNode._select->app.tools.gateway:ToolExecutionGateway.registration:211",
      "source": "app.agent.tool_node:ExecuteToolsNode._select",
      "target": "app.tools.gateway:ToolExecutionGateway.registration",
      "line": 211,
      "args": [
        {
          "parameter": "tool_name",
          "expression": "name",
          "category": "local",
          "origin": "local value: name"
        }
      ]
    },
    {
      "id": "app.agent.tool_node:ExecuteToolsNode._select->app.schemas.security:AuthContext.scope_for_tool:212",
      "source": "app.agent.tool_node:ExecuteToolsNode._select",
      "target": "app.schemas.security:AuthContext.scope_for_tool",
      "line": 212,
      "args": [
        {
          "parameter": "tool_name",
          "expression": "name",
          "category": "local",
          "origin": "local value: name"
        }
      ]
    },
    {
      "id": "app.authentication:get_auth_context->app.authentication:_unauthorized:44",
      "source": "app.authentication:get_auth_context",
      "target": "app.authentication:_unauthorized",
      "line": 44,
      "args": [
        {
          "parameter": "detail",
          "expression": "\"Missing bearer token\"",
          "category": "literal",
          "origin": "literal in caller"
        }
      ]
    },
    {
      "id": "app.authentication:get_auth_context->app.authentication:_resolve_bearer_context:46",
      "source": "app.authentication:get_auth_context",
      "target": "app.authentication:_resolve_bearer_context",
      "line": 46,
      "args": [
        {
          "parameter": "credentials",
          "expression": "credentials",
          "category": "forwarded",
          "origin": "caller parameter: credentials"
        },
        {
          "parameter": "settings",
          "expression": "settings",
          "category": "forwarded",
          "origin": "caller parameter: settings"
        },
        {
          "parameter": "authorization_repository",
          "expression": "authorization_repository",
          "category": "forwarded",
          "origin": "caller parameter: authorization_repository"
        }
      ]
    },
    {
      "id": "app.authentication:get_chat_auth_context->app.authentication:_unauthorized:63",
      "source": "app.authentication:get_chat_auth_context",
      "target": "app.authentication:_unauthorized",
      "line": 63,
      "args": [
        {
          "parameter": "detail",
          "expression": "\"Invalid bearer token\"",
          "category": "literal",
          "origin": "literal in caller"
        }
      ]
    },
    {
      "id": "app.authentication:get_chat_auth_context->app.authentication:_resolve_bearer_context:64",
      "source": "app.authentication:get_chat_auth_context",
      "target": "app.authentication:_resolve_bearer_context",
      "line": 64,
      "args": [
        {
          "parameter": "credentials",
          "expression": "credentials",
          "category": "forwarded",
          "origin": "caller parameter: credentials"
        },
        {
          "parameter": "settings",
          "expression": "settings",
          "category": "forwarded",
          "origin": "caller parameter: settings"
        },
        {
          "parameter": "authorization_repository",
          "expression": "authorization_repository",
          "category": "forwarded",
          "origin": "caller parameter: authorization_repository"
        }
      ]
    },
    {
      "id": "app.authentication:get_chat_auth_context->app.authentication:_unauthorized:68",
      "source": "app.authentication:get_chat_auth_context",
      "target": "app.authentication:_unauthorized",
      "line": 68,
      "args": [
        {
          "parameter": "detail",
          "expression": "\"Guest access is unavailable\"",
          "category": "literal",
          "origin": "literal in caller"
        }
      ]
    },
    {
      "id": "app.authentication:login_with_password->app.authentication:_unauthorized:87",
      "source": "app.authentication:login_with_password",
      "target": "app.authentication:_unauthorized",
      "line": 87,
      "args": [
        {
          "parameter": "detail",
          "expression": "\"Invalid username or password\"",
          "category": "literal",
          "origin": "literal in caller"
        }
      ]
    },
    {
      "id": "app.authentication:_resolve_bearer_context->app.latency:latency_span:113",
      "source": "app.authentication:_resolve_bearer_context",
      "target": "app.latency:latency_span",
      "line": 113,
      "args": [
        {
          "parameter": "name",
          "expression": "\"auth.jwt\"",
          "category": "literal",
          "origin": "literal in caller"
        }
      ]
    },
    {
      "id": "app.authentication:_resolve_bearer_context->app.authentication:_unauthorized:130",
      "source": "app.authentication:_resolve_bearer_context",
      "target": "app.authentication:_unauthorized",
      "line": 130,
      "args": [
        {
          "parameter": "detail",
          "expression": "\"Invalid bearer token\"",
          "category": "literal",
          "origin": "literal in caller"
        }
      ]
    },
    {
      "id": "app.bootstrap:create_lifespan.lifespan->app.retrieval.runtime:build_knowledge_service:52",
      "source": "app.bootstrap:create_lifespan.lifespan",
      "target": "app.retrieval.runtime:build_knowledge_service",
      "line": 52,
      "args": [
        {
          "parameter": "pool",
          "expression": "pool",
          "category": "local",
          "origin": "local value: pool"
        },
        {
          "parameter": "settings",
          "expression": "settings",
          "category": "local",
          "origin": "local value: settings"
        }
      ]
    },
    {
      "id": "app.bootstrap:create_lifespan.lifespan->app.retrieval.chain:build_authorized_retrieval_chain:53",
      "source": "app.bootstrap:create_lifespan.lifespan",
      "target": "app.retrieval.chain:build_authorized_retrieval_chain",
      "line": 53,
      "args": [
        {
          "parameter": "knowledge_service",
          "expression": "knowledge_service",
          "category": "local",
          "origin": "local value: knowledge_service"
        }
      ]
    },
    {
      "id": "app.bootstrap:create_lifespan.lifespan->app.tools.tau:load_tau_banking_runtime:54",
      "source": "app.bootstrap:create_lifespan.lifespan",
      "target": "app.tools.tau:load_tau_banking_runtime",
      "line": 54,
      "args": []
    },
    {
      "id": "app.bootstrap:create_lifespan.lifespan->app.tools.tau:build_tau_tool_gateway:55",
      "source": "app.bootstrap:create_lifespan.lifespan",
      "target": "app.tools.tau:build_tau_tool_gateway",
      "line": 55,
      "args": [
        {
          "parameter": "runtime",
          "expression": "tau_runtime",
          "category": "local",
          "origin": "local value: tau_runtime"
        },
        {
          "parameter": "authorized_retrieval_chain",
          "expression": "retrieval_chain",
          "category": "local",
          "origin": "local value: retrieval_chain"
        }
      ]
    },
    {
      "id": "app.bootstrap:create_lifespan.lifespan->app.llm.factory:create_chat_model:60",
      "source": "app.bootstrap:create_lifespan.lifespan",
      "target": "app.llm.factory:create_chat_model",
      "line": 60,
      "args": [
        {
          "parameter": "config",
          "expression": "ChatModelConfig(\n                        provider=settings.generation_provider,\n                        model=settings.generation_model,\n                        api_key=api_key,\n                        temperature=0,\n                        max_output_tokens=settings.generation_max_output_tokens,\n                    )",
          "category": "computed",
          "origin": "result of ChatModelConfig()"
        }
      ]
    },
    {
      "id": "app.bootstrap:create_lifespan.lifespan->app.llm.routing:build_routing_models:70",
      "source": "app.bootstrap:create_lifespan.lifespan",
      "target": "app.llm.routing:build_routing_models",
      "line": 70,
      "args": [
        {
          "parameter": "settings",
          "expression": "settings",
          "category": "local",
          "origin": "local value: settings"
        }
      ]
    },
    {
      "id": "app.bootstrap:create_lifespan.lifespan->app.llm.factory:create_chat_model:71",
      "source": "app.bootstrap:create_lifespan.lifespan",
      "target": "app.llm.factory:create_chat_model",
      "line": 71,
      "args": [
        {
          "parameter": "config",
          "expression": "ChatModelConfig(\n                        provider=settings.guardrail_provider,\n                        model=settings.guardrail_model,\n                        api_key=api_key,\n                        temperature=0,\n                        max_output_tokens=settings.guardrail_max_output_tokens,\n                        timeout_seconds=settings.guardrail_timeout_seconds,\n                    )",
          "category": "computed",
          "origin": "result of ChatModelConfig()"
        }
      ]
    },
    {
      "id": "app.embeddings.openai:OpenAIEmbeddings.embed_documents->app.embeddings.openai:OpenAIEmbeddings._request:47",
      "source": "app.embeddings.openai:OpenAIEmbeddings.embed_documents",
      "target": "app.embeddings.openai:OpenAIEmbeddings._request",
      "line": 47,
      "args": [
        {
          "parameter": "inputs",
          "expression": "batch",
          "category": "local",
          "origin": "local value: batch"
        }
      ]
    },
    {
      "id": "app.embeddings.openai:OpenAIEmbeddings.embed_query->app.embeddings.openai:OpenAIEmbeddings._request:51",
      "source": "app.embeddings.openai:OpenAIEmbeddings.embed_query",
      "target": "app.embeddings.openai:OpenAIEmbeddings._request",
      "line": 51,
      "args": [
        {
          "parameter": "inputs",
          "expression": "[text]",
          "category": "constructed",
          "origin": "constructed in caller"
        }
      ]
    },
    {
      "id": "app.evaluation.assets:required_documents_text->app.evaluation.assets:load_document:78",
      "source": "app.evaluation.assets:required_documents_text",
      "target": "app.evaluation.assets:load_document",
      "line": 78,
      "args": [
        {
          "parameter": "document_id",
          "expression": "document_id",
          "category": "local",
          "origin": "local value: document_id"
        }
      ]
    },
    {
      "id": "app.evaluation.customer:customer_auth->app.schemas.security:tool_scopes_for_permissions:28",
      "source": "app.evaluation.customer:customer_auth",
      "target": "app.schemas.security:tool_scopes_for_permissions",
      "line": 28,
      "args": [
        {
          "parameter": "granted_permissions",
          "expression": "permissions",
          "category": "local",
          "origin": "local value: permissions"
        },
        {
          "parameter": "tool_permissions",
          "expression": "policy.tool_permissions",
          "category": "context",
          "origin": "from policy.tool_permissions"
        }
      ]
    },
    {
      "id": "app.evaluation.customer:preflight->app.evaluation.runtime:create_scenario_runtime:141",
      "source": "app.evaluation.customer:preflight",
      "target": "app.evaluation.runtime:create_scenario_runtime",
      "line": 141,
      "args": [
        {
          "parameter": "task",
          "expression": "task",
          "category": "local",
          "origin": "local value: task"
        }
      ]
    },
    {
      "id": "app.evaluation.customer:preflight->app.evaluation.customer:customer_auth:142",
      "source": "app.evaluation.customer:preflight",
      "target": "app.evaluation.customer:customer_auth",
      "line": 142,
      "args": [
        {
          "parameter": "task_id",
          "expression": "task.id",
          "category": "state",
          "origin": "from task.id"
        },
        {
          "parameter": "entry",
          "expression": "entry",
          "category": "local",
          "origin": "local value: entry"
        },
        {
          "parameter": "policy",
          "expression": "policy",
          "category": "forwarded",
          "origin": "caller parameter: policy"
        }
      ]
    },
    {
      "id": "app.evaluation.customer:preflight->app.tools.tau:build_tau_tool_gateway:151",
      "source": "app.evaluation.customer:preflight",
      "target": "app.tools.tau:build_tau_tool_gateway",
      "line": 151,
      "args": [
        {
          "parameter": "runtime",
          "expression": "runtime.as_app_runtime()",
          "category": "computed",
          "origin": "result of runtime.as_app_runtime()"
        },
        {
          "parameter": "authorized_retrieval_chain",
          "expression": "None",
          "category": "literal",
          "origin": "literal in caller"
        }
      ]
    },
    {
      "id": "app.evaluation.customer:preflight->app.evaluation.runtime:ScenarioRuntime.as_app_runtime:151",
      "source": "app.evaluation.customer:preflight",
      "target": "app.evaluation.runtime:ScenarioRuntime.as_app_runtime",
      "line": 151,
      "args": []
    },
    {
      "id": "app.evaluation.customer:preflight->app.evaluation.customer:business_action:155",
      "source": "app.evaluation.customer:preflight",
      "target": "app.evaluation.customer:business_action",
      "line": 155,
      "args": [
        {
          "parameter": "action",
          "expression": "original",
          "category": "local",
          "origin": "local value: original"
        }
      ]
    },
    {
      "id": "app.evaluation.customer:preflight->app.tools.gateway:ToolExecutionGateway.registration:158",
      "source": "app.evaluation.customer:preflight",
      "target": "app.tools.gateway:ToolExecutionGateway.registration",
      "line": 158,
      "args": [
        {
          "parameter": "tool_name",
          "expression": "action.name",
          "category": "state",
          "origin": "from action.name"
        }
      ]
    },
    {
      "id": "app.evaluation.customer:preflight->app.schemas.security:AuthContext.scope_for_tool:159",
      "source": "app.evaluation.customer:preflight",
      "target": "app.schemas.security:AuthContext.scope_for_tool",
      "line": 159,
      "args": [
        {
          "parameter": "tool_name",
          "expression": "action.name",
          "category": "state",
          "origin": "from action.name"
        }
      ]
    },
    {
      "id": "app.evaluation.customer:preflight->app.evaluation.customer:CustomerUserTools.normalize:174",
      "source": "app.evaluation.customer:preflight",
      "target": "app.evaluation.customer:CustomerUserTools.normalize",
      "line": 174,
      "args": [
        {
          "parameter": "name",
          "expression": "action.name",
          "category": "state",
          "origin": "from action.name"
        },
        {
          "parameter": "arguments",
          "expression": "action.arguments",
          "category": "state",
          "origin": "from action.arguments"
        }
      ]
    },
    {
      "id": "app.evaluation.customer:preflight->app.evaluation.runtime:ScenarioRuntime.execute_action:178",
      "source": "app.evaluation.customer:preflight",
      "target": "app.evaluation.runtime:ScenarioRuntime.execute_action",
      "line": 178,
      "args": [
        {
          "parameter": "action",
          "expression": "original",
          "category": "local",
          "origin": "local value: original"
        }
      ]
    },
    {
      "id": "app.evaluation.customer:RecordingGateway.__init__->app.tools.gateway:ToolExecutionGateway.registration:57",
      "source": "app.evaluation.customer:RecordingGateway.__init__",
      "target": "app.tools.gateway:ToolExecutionGateway.registration",
      "line": 57,
      "args": [
        {
          "parameter": "tool_name",
          "expression": "name",
          "category": "local",
          "origin": "local value: name"
        }
      ]
    },
    {
      "id": "app.evaluation.customer:RecordingGateway.__init__->app.evaluation.customer:RecordingGateway._record_handler:59",
      "source": "app.evaluation.customer:RecordingGateway.__init__",
      "target": "app.evaluation.customer:RecordingGateway._record_handler",
      "line": 59,
      "args": [
        {
          "parameter": "name",
          "expression": "name",
          "category": "local",
          "origin": "local value: name"
        },
        {
          "parameter": "handler",
          "expression": "reg.handler",
          "category": "state",
          "origin": "from reg.handler"
        }
      ]
    },
    {
      "id": "app.evaluation.customer:CustomerUserTools.normalize->app.tools.tau:_TauOwnershipNormalizer.for_schema:102",
      "source": "app.evaluation.customer:CustomerUserTools.normalize",
      "target": "app.tools.tau:_TauOwnershipNormalizer.for_schema",
      "line": 102,
      "args": [
        {
          "parameter": "args_schema",
          "expression": "schema",
          "category": "local",
          "origin": "local value: schema"
        }
      ]
    },
    {
      "id": "app.evaluation.customer:CustomerUserTools.execute->app.evaluation.customer:CustomerUserTools.normalize:127",
      "source": "app.evaluation.customer:CustomerUserTools.execute",
      "target": "app.evaluation.customer:CustomerUserTools.normalize",
      "line": 127,
      "args": [
        {
          "parameter": "name",
          "expression": "actual_name",
          "category": "local",
          "origin": "local value: actual_name"
        },
        {
          "parameter": "arguments",
          "expression": "arguments",
          "category": "forwarded",
          "origin": "caller parameter: arguments"
        }
      ]
    },
    {
      "id": "app.evaluation.customer:CustomerUserTools.execute->app.evaluation.customer:result_is_error:130",
      "source": "app.evaluation.customer:CustomerUserTools.execute",
      "target": "app.evaluation.customer:result_is_error",
      "line": 130,
      "args": [
        {
          "parameter": "result",
          "expression": "result",
          "category": "local",
          "origin": "local value: result"
        }
      ]
    },
    {
      "id": "app.evaluation.customer:RecordingGateway._record_handler.record->app.tools.tau:_tau_handler.handler:65",
      "source": "app.evaluation.customer:RecordingGateway._record_handler.record",
      "target": "app.tools.tau:_tau_handler.handler",
      "line": 65,
      "args": [
        {
          "parameter": "execution_context",
          "expression": "execution_context",
          "category": "forwarded",
          "origin": "caller parameter: execution_context"
        },
        {
          "parameter": "**kwargs",
          "expression": "arguments",
          "category": "forwarded",
          "origin": "caller parameter: arguments"
        }
      ]
    },
    {
      "id": "app.evaluation.customer:RecordingGateway._record_handler.record->app.evaluation.customer:result_is_error:66",
      "source": "app.evaluation.customer:RecordingGateway._record_handler.record",
      "target": "app.evaluation.customer:result_is_error",
      "line": 66,
      "args": [
        {
          "parameter": "result",
          "expression": "result",
          "category": "local",
          "origin": "local value: result"
        }
      ]
    },
    {
      "id": "app.evaluation.judge:judge_assertions->app.llm.factory:ensure_chat_model:48",
      "source": "app.evaluation.judge:judge_assertions",
      "target": "app.llm.factory:ensure_chat_model",
      "line": 48,
      "args": [
        {
          "parameter": "model",
          "expression": "model",
          "category": "forwarded",
          "origin": "caller parameter: model"
        }
      ]
    },
    {
      "id": "app.evaluation.prompts:build_agent_prompt->app.evaluation.assets:render_upstream_prompt:24",
      "source": "app.evaluation.prompts:build_agent_prompt",
      "target": "app.evaluation.assets:render_upstream_prompt",
      "line": 24,
      "args": [
        {
          "parameter": "name",
          "expression": "\"classic_rag\"",
          "category": "literal",
          "origin": "literal in caller"
        }
      ]
    },
    {
      "id": "app.evaluation.prompts:build_agent_prompt->app.evaluation.assets:required_documents_text:39",
      "source": "app.evaluation.prompts:build_agent_prompt",
      "target": "app.evaluation.assets:required_documents_text",
      "line": 39,
      "args": [
        {
          "parameter": "task",
          "expression": "task",
          "category": "forwarded",
          "origin": "caller parameter: task"
        }
      ]
    },
    {
      "id": "app.evaluation.reporting:json_value->app.evaluation.reporting:json_value:12",
      "source": "app.evaluation.reporting:json_value",
      "target": "app.evaluation.reporting:json_value",
      "line": 12,
      "args": [
        {
          "parameter": "value",
          "expression": "item",
          "category": "local",
          "origin": "local value: item"
        }
      ]
    },
    {
      "id": "app.evaluation.reporting:json_value->app.evaluation.reporting:json_value:14",
      "source": "app.evaluation.reporting:json_value",
      "target": "app.evaluation.reporting:json_value",
      "line": 14,
      "args": [
        {
          "parameter": "value",
          "expression": "item",
          "category": "local",
          "origin": "local value: item"
        }
      ]
    },
    {
      "id": "app.evaluation.reporting:json_value->app.evaluation.reporting:json_value:16",
      "source": "app.evaluation.reporting:json_value",
      "target": "app.evaluation.reporting:json_value",
      "line": 16,
      "args": [
        {
          "parameter": "value",
          "expression": "item",
          "category": "local",
          "origin": "local value: item"
        }
      ]
    },
    {
      "id": "app.evaluation.reporting:digest->app.evaluation.reporting:json_value:21",
      "source": "app.evaluation.reporting:digest",
      "target": "app.evaluation.reporting:json_value",
      "line": 21,
      "args": [
        {
          "parameter": "value",
          "expression": "value",
          "category": "forwarded",
          "origin": "caller parameter: value"
        }
      ]
    },
    {
      "id": "app.evaluation.reporting:ModelTranscript.on_chat_model_start->app.evaluation.reporting:ModelTranscript._append:64",
      "source": "app.evaluation.reporting:ModelTranscript.on_chat_model_start",
      "target": "app.evaluation.reporting:ModelTranscript._append",
      "line": 64,
      "args": [
        {
          "parameter": "value",
          "expression": "{'event': 'request', 'run_id': str(run_id), 'messages': [[m.model_dump(mode='json') for m in batch] for batch in messages], 'invocation': kwargs.get('invocation_params', {})}",
          "category": "constructed",
          "origin": "constructed in caller"
        }
      ]
    },
    {
      "id": "app.evaluation.reporting:ModelTranscript.on_llm_end->app.evaluation.reporting:ModelTranscript._append:67",
      "source": "app.evaluation.reporting:ModelTranscript.on_llm_end",
      "target": "app.evaluation.reporting:ModelTranscript._append",
      "line": 67,
      "args": [
        {
          "parameter": "value",
          "expression": "{'event': 'response', 'run_id': str(run_id), 'generations': [[g.message.model_dump(mode='json') for g in batch if hasattr(g, 'message')] for batch in response.generations]}",
          "category": "constructed",
          "origin": "constructed in caller"
        }
      ]
    },
    {
      "id": "app.evaluation.reporting:ModelTranscript.on_llm_error->app.evaluation.reporting:ModelTranscript._append:70",
      "source": "app.evaluation.reporting:ModelTranscript.on_llm_error",
      "target": "app.evaluation.reporting:ModelTranscript._append",
      "line": 70,
      "args": [
        {
          "parameter": "value",
          "expression": "{'event': 'error', 'run_id': str(run_id), 'error': f'{type(error).__name__}: {error}'}",
          "category": "constructed",
          "origin": "constructed in caller"
        }
      ]
    },
    {
      "id": "app.evaluation.runner:_agent_calls->app.agent.tool_node:requested_calls:35",
      "source": "app.evaluation.runner:_agent_calls",
      "target": "app.agent.tool_node:requested_calls",
      "line": 35,
      "args": [
        {
          "parameter": "response",
          "expression": "message",
          "category": "local",
          "origin": "local value: message"
        }
      ]
    },
    {
      "id": "app.evaluation.runner:run_scenario->app.evaluation.simulator:BenchmarkUserSimulator.begin:105",
      "source": "app.evaluation.runner:run_scenario",
      "target": "app.evaluation.simulator:BenchmarkUserSimulator.begin",
      "line": 105,
      "args": []
    },
    {
      "id": "app.evaluation.runner:run_scenario->app.evaluation.runner:run_scenario.snapshot:121",
      "source": "app.evaluation.runner:run_scenario",
      "target": "app.evaluation.runner:run_scenario.snapshot",
      "line": 121,
      "args": []
    },
    {
      "id": "app.evaluation.runner:run_scenario->app.latency:use_trace:154",
      "source": "app.evaluation.runner:run_scenario",
      "target": "app.latency:use_trace",
      "line": 154,
      "args": [
        {
          "parameter": "trace",
          "expression": "latency_trace",
          "category": "local",
          "origin": "local value: latency_trace"
        }
      ]
    },
    {
      "id": "app.evaluation.runner:run_scenario->app.evaluation.runner:_agent_calls:174",
      "source": "app.evaluation.runner:run_scenario",
      "target": "app.evaluation.runner:_agent_calls",
      "line": 174,
      "args": [
        {
          "parameter": "state",
          "expression": "agent_run.graph_state",
          "category": "state",
          "origin": "from agent_run.graph_state"
        }
      ]
    },
    {
      "id": "app.evaluation.runner:run_scenario->app.latency:RequestTrace.as_dict:203",
      "source": "app.evaluation.runner:run_scenario",
      "target": "app.latency:RequestTrace.as_dict",
      "line": 203,
      "args": []
    },
    {
      "id": "app.evaluation.runner:run_scenario->app.evaluation.runner:run_scenario.snapshot:247",
      "source": "app.evaluation.runner:run_scenario",
      "target": "app.evaluation.runner:run_scenario.snapshot",
      "line": 247,
      "args": []
    },
    {
      "id": "app.evaluation.runner:run_scenario->app.evaluation.simulator:BenchmarkUserSimulator.respond:281",
      "source": "app.evaluation.runner:run_scenario",
      "target": "app.evaluation.simulator:BenchmarkUserSimulator.respond",
      "line": 281,
      "args": [
        {
          "parameter": "assistant_message",
          "expression": "response.message",
          "category": "state",
          "origin": "from response.message"
        }
      ]
    },
    {
      "id": "app.evaluation.runner:run_scenario->app.evaluation.runner:run_scenario.snapshot:284",
      "source": "app.evaluation.runner:run_scenario",
      "target": "app.evaluation.runner:run_scenario.snapshot",
      "line": 284,
      "args": []
    },
    {
      "id": "app.evaluation.runner:run_scenario->app.evaluation.runner:run_scenario.snapshot:285",
      "source": "app.evaluation.runner:run_scenario",
      "target": "app.evaluation.runner:run_scenario.snapshot",
      "line": 285,
      "args": []
    },
    {
      "id": "app.evaluation.runtime:replay_golden_state->app.evaluation.runtime:create_scenario_runtime:81",
      "source": "app.evaluation.runtime:replay_golden_state",
      "target": "app.evaluation.runtime:create_scenario_runtime",
      "line": 81,
      "args": [
        {
          "parameter": "task",
          "expression": "task",
          "category": "forwarded",
          "origin": "caller parameter: task"
        }
      ]
    },
    {
      "id": "app.evaluation.runtime:replay_golden_state->app.evaluation.runtime:ScenarioRuntime.execute_action:83",
      "source": "app.evaluation.runtime:replay_golden_state",
      "target": "app.evaluation.runtime:ScenarioRuntime.execute_action",
      "line": 83,
      "args": [
        {
          "parameter": "action",
          "expression": "action",
          "category": "local",
          "origin": "local value: action"
        }
      ]
    },
    {
      "id": "app.evaluation.scoring:_action_matches->app.evaluation.scoring:_normalized_argument:32",
      "source": "app.evaluation.scoring:_action_matches",
      "target": "app.evaluation.scoring:_normalized_argument",
      "line": 32,
      "args": [
        {
          "parameter": "value",
          "expression": "action.arguments.get(key)",
          "category": "computed",
          "origin": "result of action.arguments.get()"
        }
      ]
    },
    {
      "id": "app.evaluation.scoring:_action_matches->app.evaluation.scoring:_normalized_argument:33",
      "source": "app.evaluation.scoring:_action_matches",
      "target": "app.evaluation.scoring:_normalized_argument",
      "line": 33,
      "args": [
        {
          "parameter": "value",
          "expression": "call.arguments.get(key)",
          "category": "computed",
          "origin": "result of call.arguments.get()"
        }
      ]
    },
    {
      "id": "app.evaluation.scoring:_actions_pass->app.evaluation.scoring:_action_matches:45",
      "source": "app.evaluation.scoring:_actions_pass",
      "target": "app.evaluation.scoring:_action_matches",
      "line": 45,
      "args": [
        {
          "parameter": "action",
          "expression": "action",
          "category": "local",
          "origin": "local value: action"
        },
        {
          "parameter": "call",
          "expression": "call",
          "category": "local",
          "origin": "local value: call"
        }
      ]
    },
    {
      "id": "app.evaluation.scoring:state_differences->app.evaluation.scoring:state_differences:92",
      "source": "app.evaluation.scoring:state_differences",
      "target": "app.evaluation.scoring:state_differences",
      "line": 92,
      "args": [
        {
          "parameter": "expected",
          "expression": "expected[key]",
          "category": "derived",
          "origin": "derived from expected"
        },
        {
          "parameter": "actual",
          "expression": "actual[key]",
          "category": "derived",
          "origin": "derived from actual"
        },
        {
          "parameter": "path",
          "expression": "child",
          "category": "local",
          "origin": "local value: child"
        }
      ]
    },
    {
      "id": "app.evaluation.scoring:score_scenario->app.evaluation.runtime:replay_golden_state:106",
      "source": "app.evaluation.scoring:score_scenario",
      "target": "app.evaluation.runtime:replay_golden_state",
      "line": 106,
      "args": [
        {
          "parameter": "task",
          "expression": "task",
          "category": "forwarded",
          "origin": "caller parameter: task"
        }
      ]
    },
    {
      "id": "app.evaluation.scoring:score_scenario->app.evaluation.scoring:state_differences:108",
      "source": "app.evaluation.scoring:score_scenario",
      "target": "app.evaluation.scoring:state_differences",
      "line": 108,
      "args": [
        {
          "parameter": "expected",
          "expression": "golden_runtime.database.model_dump()",
          "category": "computed",
          "origin": "result of golden_runtime.database.model_dump()"
        },
        {
          "parameter": "actual",
          "expression": "predicted_database.model_dump()",
          "category": "computed",
          "origin": "result of predicted_database.model_dump()"
        }
      ]
    },
    {
      "id": "app.evaluation.scoring:score_scenario->app.evaluation.runtime:normalized_database_state:109",
      "source": "app.evaluation.scoring:score_scenario",
      "target": "app.evaluation.runtime:normalized_database_state",
      "line": 109,
      "args": [
        {
          "parameter": "database",
          "expression": "golden_runtime.database",
          "category": "state",
          "origin": "from golden_runtime.database"
        },
        {
          "parameter": "ignore_discovery_bookkeeping",
          "expression": "True",
          "category": "literal",
          "origin": "literal in caller"
        }
      ]
    },
    {
      "id": "app.evaluation.scoring:score_scenario->app.evaluation.runtime:normalized_database_state:110",
      "source": "app.evaluation.scoring:score_scenario",
      "target": "app.evaluation.runtime:normalized_database_state",
      "line": 110,
      "args": [
        {
          "parameter": "database",
          "expression": "predicted_database",
          "category": "forwarded",
          "origin": "caller parameter: predicted_database"
        },
        {
          "parameter": "ignore_discovery_bookkeeping",
          "expression": "True",
          "category": "literal",
          "origin": "literal in caller"
        }
      ]
    },
    {
      "id": "app.evaluation.scoring:score_scenario->app.evaluation.runtime:create_scenario_runtime:114",
      "source": "app.evaluation.scoring:score_scenario",
      "target": "app.evaluation.runtime:create_scenario_runtime",
      "line": 114,
      "args": [
        {
          "parameter": "task",
          "expression": "task",
          "category": "forwarded",
          "origin": "caller parameter: task"
        }
      ]
    },
    {
      "id": "app.evaluation.scoring:score_scenario->app.evaluation.scoring:state_differences:115",
      "source": "app.evaluation.scoring:score_scenario",
      "target": "app.evaluation.scoring:state_differences",
      "line": 115,
      "args": [
        {
          "parameter": "expected",
          "expression": "expected",
          "category": "local",
          "origin": "local value: expected"
        },
        {
          "parameter": "actual",
          "expression": "actual",
          "category": "local",
          "origin": "local value: actual"
        }
      ]
    },
    {
      "id": "app.evaluation.scoring:score_scenario->app.evaluation.scoring:_actions_pass:116",
      "source": "app.evaluation.scoring:score_scenario",
      "target": "app.evaluation.scoring:_actions_pass",
      "line": 116,
      "args": [
        {
          "parameter": "expected",
          "expression": "task.evaluation_criteria.actions",
          "category": "context",
          "origin": "from task.evaluation_criteria.actions"
        },
        {
          "parameter": "actual",
          "expression": "trace.calls",
          "category": "context",
          "origin": "from trace.calls"
        }
      ]
    },
    {
      "id": "app.evaluation.scoring:score_scenario->app.evaluation.customer:business_action:118",
      "source": "app.evaluation.scoring:score_scenario",
      "target": "app.evaluation.customer:business_action",
      "line": 118,
      "args": [
        {
          "parameter": "action",
          "expression": "a",
          "category": "local",
          "origin": "local value: a"
        }
      ]
    },
    {
      "id": "app.evaluation.scoring:score_scenario->app.evaluation.customer:business_action:122",
      "source": "app.evaluation.scoring:score_scenario",
      "target": "app.evaluation.customer:business_action",
      "line": 122,
      "args": [
        {
          "parameter": "action",
          "expression": "BenchmarkAction(action_id='actual', requestor=call.requestor, name=call.name, arguments=call.arguments)",
          "category": "computed",
          "origin": "result of BenchmarkAction()"
        }
      ]
    },
    {
      "id": "app.evaluation.scoring:score_scenario->app.evaluation.scoring:_actions_pass:126",
      "source": "app.evaluation.scoring:score_scenario",
      "target": "app.evaluation.scoring:_actions_pass",
      "line": 126,
      "args": [
        {
          "parameter": "expected",
          "expression": "actions",
          "category": "local",
          "origin": "local value: actions"
        },
        {
          "parameter": "actual",
          "expression": "actual_calls",
          "category": "local",
          "origin": "local value: actual_calls"
        }
      ]
    },
    {
      "id": "app.evaluation.scoring:score_scenario->app.evaluation.scoring:_actions_pass:128",
      "source": "app.evaluation.scoring:score_scenario",
      "target": "app.evaluation.scoring:_actions_pass",
      "line": 128,
      "args": [
        {
          "parameter": "expected",
          "expression": "task.evaluation_criteria.actions",
          "category": "context",
          "origin": "from task.evaluation_criteria.actions"
        },
        {
          "parameter": "actual",
          "expression": "_architecture_adjusted_calls(trace)",
          "category": "computed",
          "origin": "result of _architecture_adjusted_calls()"
        }
      ]
    },
    {
      "id": "app.evaluation.scoring:score_scenario->app.evaluation.scoring:_architecture_adjusted_calls:128",
      "source": "app.evaluation.scoring:score_scenario",
      "target": "app.evaluation.scoring:_architecture_adjusted_calls",
      "line": 128,
      "args": [
        {
          "parameter": "trace",
          "expression": "trace",
          "category": "forwarded",
          "origin": "caller parameter: trace"
        }
      ]
    },
    {
      "id": "app.evaluation.scoring:score_scenario->app.evaluation.judge:judge_assertions:141",
      "source": "app.evaluation.scoring:score_scenario",
      "target": "app.evaluation.judge:judge_assertions",
      "line": 141,
      "args": [
        {
          "parameter": "task",
          "expression": "task",
          "category": "forwarded",
          "origin": "caller parameter: task"
        },
        {
          "parameter": "trace",
          "expression": "trace",
          "category": "forwarded",
          "origin": "caller parameter: trace"
        },
        {
          "parameter": "model",
          "expression": "judge_model",
          "category": "forwarded",
          "origin": "caller parameter: judge_model"
        }
      ]
    },
    {
      "id": "app.evaluation.scoring:score_scenario->app.evaluation.scoring:_combine:150",
      "source": "app.evaluation.scoring:score_scenario",
      "target": "app.evaluation.scoring:_combine",
      "line": 150,
      "args": [
        {
          "parameter": "values",
          "expression": "adjusted_required",
          "category": "local",
          "origin": "local value: adjusted_required"
        }
      ]
    },
    {
      "id": "app.evaluation.scoring:score_scenario->app.evaluation.scoring:_combine:150",
      "source": "app.evaluation.scoring:score_scenario",
      "target": "app.evaluation.scoring:_combine",
      "line": 150,
      "args": [
        {
          "parameter": "values",
          "expression": "strict_required",
          "category": "local",
          "origin": "local value: strict_required"
        }
      ]
    },
    {
      "id": "app.evaluation.simulator:BenchmarkUserSimulator.__init__->app.llm.factory:ensure_chat_model:27",
      "source": "app.evaluation.simulator:BenchmarkUserSimulator.__init__",
      "target": "app.llm.factory:ensure_chat_model",
      "line": 27,
      "args": [
        {
          "parameter": "model",
          "expression": "model",
          "category": "forwarded",
          "origin": "caller parameter: model"
        }
      ]
    },
    {
      "id": "app.evaluation.simulator:BenchmarkUserSimulator.__init__->app.evaluation.prompts:build_user_simulator_prompt:30",
      "source": "app.evaluation.simulator:BenchmarkUserSimulator.__init__",
      "target": "app.evaluation.prompts:build_user_simulator_prompt",
      "line": 30,
      "args": [
        {
          "parameter": "task",
          "expression": "task",
          "category": "forwarded",
          "origin": "caller parameter: task"
        }
      ]
    },
    {
      "id": "app.evaluation.simulator:BenchmarkUserSimulator.begin->app.evaluation.simulator:BenchmarkUserSimulator._generate:49",
      "source": "app.evaluation.simulator:BenchmarkUserSimulator.begin",
      "target": "app.evaluation.simulator:BenchmarkUserSimulator._generate",
      "line": 49,
      "args": []
    },
    {
      "id": "app.evaluation.simulator:BenchmarkUserSimulator.respond->app.evaluation.simulator:BenchmarkUserSimulator._generate:54",
      "source": "app.evaluation.simulator:BenchmarkUserSimulator.respond",
      "target": "app.evaluation.simulator:BenchmarkUserSimulator._generate",
      "line": 54,
      "args": []
    },
    {
      "id": "app.http_errors:register_chat_error_handlers->app.http_errors:_handler:11",
      "source": "app.http_errors:register_chat_error_handlers",
      "target": "app.http_errors:_handler",
      "line": 11,
      "args": [
        {
          "parameter": "status_code",
          "expression": "status.HTTP_503_SERVICE_UNAVAILABLE",
          "category": "state",
          "origin": "from status.HTTP_503_SERVICE_UNAVAILABLE"
        }
      ]
    },
    {
      "id": "app.latency:log_latency_trace->app.latency:RequestTrace.as_dict:150",
      "source": "app.latency:log_latency_trace",
      "target": "app.latency:RequestTrace.as_dict",
      "line": 150,
      "args": []
    },
    {
      "id": "app.latency:LatencyMiddleware.__call__->app.latency:use_trace:131",
      "source": "app.latency:LatencyMiddleware.__call__",
      "target": "app.latency:use_trace",
      "line": 131,
      "args": [
        {
          "parameter": "trace",
          "expression": "trace",
          "category": "local",
          "origin": "local value: trace"
        }
      ]
    },
    {
      "id": "app.latency:LatencyMiddleware.__call__->app.latency:latency_span:132",
      "source": "app.latency:LatencyMiddleware.__call__",
      "target": "app.latency:latency_span",
      "line": 132,
      "args": [
        {
          "parameter": "name",
          "expression": "\"http.request\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "http_method",
          "expression": "scope[\"method\"]",
          "category": "derived",
          "origin": "derived from scope"
        },
        {
          "parameter": "http_path",
          "expression": "scope[\"path\"]",
          "category": "derived",
          "origin": "derived from scope"
        }
      ]
    },
    {
      "id": "app.latency:LatencyMiddleware.__call__->app.latency:Span.set_attribute:139",
      "source": "app.latency:LatencyMiddleware.__call__",
      "target": "app.latency:Span.set_attribute",
      "line": 139,
      "args": [
        {
          "parameter": "key",
          "expression": "\"http_status_code\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "value",
          "expression": "status_code",
          "category": "local",
          "origin": "local value: status_code"
        }
      ]
    },
    {
      "id": "app.llm.langchain:LangChainChatAdapter.invoke->app.llm.errors:normalize_provider_error:54",
      "source": "app.llm.langchain:LangChainChatAdapter.invoke",
      "target": "app.llm.errors:normalize_provider_error",
      "line": 54,
      "args": [
        {
          "parameter": "exc",
          "expression": "exc",
          "category": "local",
          "origin": "local value: exc"
        }
      ]
    },
    {
      "id": "app.llm.langchain:LangChainChatAdapter.invoke->app.llm.langchain:_usage:59",
      "source": "app.llm.langchain:LangChainChatAdapter.invoke",
      "target": "app.llm.langchain:_usage",
      "line": 59,
      "args": [
        {
          "parameter": "message",
          "expression": "raw",
          "category": "local",
          "origin": "local value: raw"
        }
      ]
    },
    {
      "id": "app.llm.langchain:LangChainChatAdapter.invoke->app.llm.langchain:LangChainChatAdapter._response_metadata:62",
      "source": "app.llm.langchain:LangChainChatAdapter.invoke",
      "target": "app.llm.langchain:LangChainChatAdapter._response_metadata",
      "line": 62,
      "args": [
        {
          "parameter": "message",
          "expression": "raw",
          "category": "local",
          "origin": "local value: raw"
        }
      ]
    },
    {
      "id": "app.llm.langchain:LangChainChatAdapter.invoke_structured->app.llm.langchain:LangChainChatAdapter.invoke:74",
      "source": "app.llm.langchain:LangChainChatAdapter.invoke_structured",
      "target": "app.llm.langchain:LangChainChatAdapter.invoke",
      "line": 74,
      "args": [
        {
          "parameter": "messages",
          "expression": "messages",
          "category": "forwarded",
          "origin": "caller parameter: messages"
        }
      ]
    },
    {
      "id": "app.llm.langchain:LangChainChatAdapter.invoke_structured->app.llm.errors:normalize_provider_error:78",
      "source": "app.llm.langchain:LangChainChatAdapter.invoke_structured",
      "target": "app.llm.errors:normalize_provider_error",
      "line": 78,
      "args": [
        {
          "parameter": "exc",
          "expression": "exc",
          "category": "local",
          "origin": "local value: exc"
        }
      ]
    },
    {
      "id": "app.llm.langchain:LangChainChatAdapter.invoke_structured->app.llm.langchain:_usage:90",
      "source": "app.llm.langchain:LangChainChatAdapter.invoke_structured",
      "target": "app.llm.langchain:_usage",
      "line": 90,
      "args": [
        {
          "parameter": "message",
          "expression": "raw_message",
          "category": "local",
          "origin": "local value: raw_message"
        }
      ]
    },
    {
      "id": "app.llm.langchain:LangChainChatAdapter.invoke_structured->app.llm.langchain:LangChainChatAdapter._response_metadata:93",
      "source": "app.llm.langchain:LangChainChatAdapter.invoke_structured",
      "target": "app.llm.langchain:LangChainChatAdapter._response_metadata",
      "line": 93,
      "args": [
        {
          "parameter": "message",
          "expression": "raw_message",
          "category": "local",
          "origin": "local value: raw_message"
        }
      ]
    },
    {
      "id": "app.llm.langchain:LangChainChatAdapter.invoke_structured->app.llm.langchain:_usage:100",
      "source": "app.llm.langchain:LangChainChatAdapter.invoke_structured",
      "target": "app.llm.langchain:_usage",
      "line": 100,
      "args": [
        {
          "parameter": "message",
          "expression": "raw_message",
          "category": "local",
          "origin": "local value: raw_message"
        }
      ]
    },
    {
      "id": "app.llm.langchain:LangChainChatAdapter.invoke_structured->app.llm.langchain:LangChainChatAdapter._response_metadata:104",
      "source": "app.llm.langchain:LangChainChatAdapter.invoke_structured",
      "target": "app.llm.langchain:LangChainChatAdapter._response_metadata",
      "line": 104,
      "args": [
        {
          "parameter": "message",
          "expression": "raw_message",
          "category": "local",
          "origin": "local value: raw_message"
        }
      ]
    },
    {
      "id": "app.llm.routing:build_routing_models->app.llm.routing:build_routing_models.make:24",
      "source": "app.llm.routing:build_routing_models",
      "target": "app.llm.routing:build_routing_models.make",
      "line": 24,
      "args": [
        {
          "parameter": "model",
          "expression": "settings.routing_cheap_model",
          "category": "context",
          "origin": "from settings.routing_cheap_model"
        },
        {
          "parameter": "output",
          "expression": "settings.generation_max_output_tokens",
          "category": "context",
          "origin": "from settings.generation_max_output_tokens"
        }
      ]
    },
    {
      "id": "app.llm.routing:build_routing_models->app.llm.routing:build_routing_models.make:25",
      "source": "app.llm.routing:build_routing_models",
      "target": "app.llm.routing:build_routing_models.make",
      "line": 25,
      "args": [
        {
          "parameter": "model",
          "expression": "settings.routing_pro_model",
          "category": "context",
          "origin": "from settings.routing_pro_model"
        },
        {
          "parameter": "output",
          "expression": "settings.generation_max_output_tokens",
          "category": "context",
          "origin": "from settings.generation_max_output_tokens"
        }
      ]
    },
    {
      "id": "app.llm.routing:build_routing_models->app.llm.routing:build_routing_models.make:26",
      "source": "app.llm.routing:build_routing_models",
      "target": "app.llm.routing:build_routing_models.make",
      "line": 26,
      "args": [
        {
          "parameter": "model",
          "expression": "settings.routing_classifier_model",
          "category": "context",
          "origin": "from settings.routing_classifier_model"
        },
        {
          "parameter": "output",
          "expression": "2048",
          "category": "literal",
          "origin": "literal in caller"
        }
      ]
    },
    {
      "id": "app.llm.routing:build_routing_models.make->app.llm.factory:create_chat_model:11",
      "source": "app.llm.routing:build_routing_models.make",
      "target": "app.llm.factory:create_chat_model",
      "line": 11,
      "args": [
        {
          "parameter": "config",
          "expression": "ChatModelConfig(\n                provider=\"openai\",\n                model=model,\n                api_key=api_key,\n                temperature=0,\n                seed=0,\n                max_output_tokens=output,\n                callbacks=[callback] if callback else None,\n            )",
          "category": "computed",
          "origin": "result of ChatModelConfig()"
        }
      ]
    },
    {
      "id": "app.main:create_app->app.bootstrap:create_lifespan:46",
      "source": "app.main:create_app",
      "target": "app.bootstrap:create_lifespan",
      "line": 46,
      "args": [
        {
          "parameter": "settings",
          "expression": "resolved_settings",
          "category": "local",
          "origin": "local value: resolved_settings"
        },
        {
          "parameter": "agent_service",
          "expression": "agent_service",
          "category": "forwarded",
          "origin": "caller parameter: agent_service"
        },
        {
          "parameter": "authorization_repository",
          "expression": "authorization_repository",
          "category": "forwarded",
          "origin": "caller parameter: authorization_repository"
        }
      ]
    },
    {
      "id": "app.main:create_app->app.http_errors:register_chat_error_handlers:52",
      "source": "app.main:create_app",
      "target": "app.http_errors:register_chat_error_handlers",
      "line": 52,
      "args": [
        {
          "parameter": "app",
          "expression": "app",
          "category": "local",
          "origin": "local value: app"
        }
      ]
    },
    {
      "id": "app.main:create_app.login->app.authentication:login_with_password:77",
      "source": "app.main:create_app.login",
      "target": "app.authentication:login_with_password",
      "line": 77,
      "args": [
        {
          "parameter": "request",
          "expression": "request_body",
          "category": "forwarded",
          "origin": "caller parameter: request_body"
        },
        {
          "parameter": "settings",
          "expression": "app_settings",
          "category": "forwarded",
          "origin": "caller parameter: app_settings"
        },
        {
          "parameter": "authorization_repository",
          "expression": "repository",
          "category": "forwarded",
          "origin": "caller parameter: repository"
        }
      ]
    },
    {
      "id": "app.main:create_app.customer_payments->app.agent.payment_runs:PaymentRuns.list_requests:91",
      "source": "app.main:create_app.customer_payments",
      "target": "app.agent.payment_runs:PaymentRuns.list_requests",
      "line": 91,
      "args": [
        {
          "parameter": "actor",
          "expression": "auth_context",
          "category": "forwarded",
          "origin": "caller parameter: auth_context"
        }
      ]
    },
    {
      "id": "app.main:create_app.payment_reviews->app.agent.payment_runs:PaymentRuns.list_requests:97",
      "source": "app.main:create_app.payment_reviews",
      "target": "app.agent.payment_runs:PaymentRuns.list_requests",
      "line": 97,
      "args": [
        {
          "parameter": "actor",
          "expression": "auth_context",
          "category": "forwarded",
          "origin": "caller parameter: auth_context"
        },
        {
          "parameter": "review",
          "expression": "True",
          "category": "literal",
          "origin": "literal in caller"
        }
      ]
    },
    {
      "id": "app.main:create_app.payment_status->app.agent.payment_runs:PaymentRuns.status:105",
      "source": "app.main:create_app.payment_status",
      "target": "app.agent.payment_runs:PaymentRuns.status",
      "line": 105,
      "args": [
        {
          "parameter": "run_id",
          "expression": "run_id",
          "category": "forwarded",
          "origin": "caller parameter: run_id"
        },
        {
          "parameter": "actor",
          "expression": "auth_context",
          "category": "forwarded",
          "origin": "caller parameter: auth_context"
        }
      ]
    },
    {
      "id": "app.repositories.authorization:SqlAuthorizationRepository.resolve_principal->app.latency:latency_span:41",
      "source": "app.repositories.authorization:SqlAuthorizationRepository.resolve_principal",
      "target": "app.latency:latency_span",
      "line": 41,
      "args": [
        {
          "parameter": "name",
          "expression": "\"auth.rbac.principal\"",
          "category": "literal",
          "origin": "literal in caller"
        }
      ]
    },
    {
      "id": "app.repositories.authorization:SqlAuthorizationRepository.resolve_principal->app.schemas.security:tool_scopes_for_permissions:75",
      "source": "app.repositories.authorization:SqlAuthorizationRepository.resolve_principal",
      "target": "app.schemas.security:tool_scopes_for_permissions",
      "line": 75,
      "args": [
        {
          "parameter": "granted_permissions",
          "expression": "permissions",
          "category": "local",
          "origin": "local value: permissions"
        },
        {
          "parameter": "tool_permissions",
          "expression": "self._load_tool_permissions()",
          "category": "computed",
          "origin": "result of self._load_tool_permissions()"
        }
      ]
    },
    {
      "id": "app.repositories.authorization:SqlAuthorizationRepository.resolve_principal->app.repositories.authorization:SqlAuthorizationRepository._load_tool_permissions:77",
      "source": "app.repositories.authorization:SqlAuthorizationRepository.resolve_principal",
      "target": "app.repositories.authorization:SqlAuthorizationRepository._load_tool_permissions",
      "line": 77,
      "args": []
    },
    {
      "id": "app.repositories.authorization:SqlAuthorizationRepository._load_tool_permissions->app.latency:latency_span:99",
      "source": "app.repositories.authorization:SqlAuthorizationRepository._load_tool_permissions",
      "target": "app.latency:latency_span",
      "line": 99,
      "args": [
        {
          "parameter": "name",
          "expression": "\"auth.rbac.tool_permissions\"",
          "category": "literal",
          "origin": "literal in caller"
        }
      ]
    },
    {
      "id": "app.retrieval.access:filter_authorized_documents->app.retrieval.access:can_access_knowledge_document:34",
      "source": "app.retrieval.access:filter_authorized_documents",
      "target": "app.retrieval.access:can_access_knowledge_document",
      "line": 34,
      "args": [
        {
          "parameter": "auth_context",
          "expression": "auth_context",
          "category": "forwarded",
          "origin": "caller parameter: auth_context"
        },
        {
          "parameter": "document",
          "expression": "document",
          "category": "local",
          "origin": "local value: document"
        }
      ]
    },
    {
      "id": "app.retrieval.chain:format_retrieved_chunks->app.latency:latency_span:18",
      "source": "app.retrieval.chain:format_retrieved_chunks",
      "target": "app.latency:latency_span",
      "line": 18,
      "args": [
        {
          "parameter": "name",
          "expression": "\"rag.acl_and_format\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "phase",
          "expression": "\"format\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "retrieved_chunk_count",
          "expression": "len(documents)",
          "category": "computed",
          "origin": "result of len()"
        }
      ]
    },
    {
      "id": "app.retrieval.chain:build_authorized_retrieval_chain.retrieve_and_format->app.retrieval.chain:format_retrieved_chunks:72",
      "source": "app.retrieval.chain:build_authorized_retrieval_chain.retrieve_and_format",
      "target": "app.retrieval.chain:format_retrieved_chunks",
      "line": 72,
      "args": [
        {
          "parameter": "documents",
          "expression": "documents",
          "category": "local",
          "origin": "local value: documents"
        }
      ]
    },
    {
      "id": "app.retrieval.chain:build_authorized_retrieval_chain.retrieve_and_format->app.retrieval.service:_supports_cell:81",
      "source": "app.retrieval.chain:build_authorized_retrieval_chain.retrieve_and_format",
      "target": "app.retrieval.service:_supports_cell",
      "line": 81,
      "args": [
        {
          "parameter": "document",
          "expression": "doc",
          "category": "local",
          "origin": "local value: doc"
        },
        {
          "parameter": "entity_id",
          "expression": "_slug(entity)",
          "category": "computed",
          "origin": "result of _slug()"
        },
        {
          "parameter": "criterion_id",
          "expression": "_slug(criterion)",
          "category": "computed",
          "origin": "result of _slug()"
        }
      ]
    },
    {
      "id": "app.retrieval.chain:build_authorized_retrieval_chain.retrieve_and_format->app.retrieval.service:_slug:81",
      "source": "app.retrieval.chain:build_authorized_retrieval_chain.retrieve_and_format",
      "target": "app.retrieval.service:_slug",
      "line": 81,
      "args": [
        {
          "parameter": "value",
          "expression": "entity",
          "category": "local",
          "origin": "local value: entity"
        }
      ]
    },
    {
      "id": "app.retrieval.chain:build_authorized_retrieval_chain.retrieve_and_format->app.retrieval.service:_slug:81",
      "source": "app.retrieval.chain:build_authorized_retrieval_chain.retrieve_and_format",
      "target": "app.retrieval.service:_slug",
      "line": 81,
      "args": [
        {
          "parameter": "value",
          "expression": "criterion",
          "category": "local",
          "origin": "local value: criterion"
        }
      ]
    },
    {
      "id": "app.retrieval.chain:build_authorized_retrieval_chain.retrieve_and_format->app.retrieval.service:_slug:83",
      "source": "app.retrieval.chain:build_authorized_retrieval_chain.retrieve_and_format",
      "target": "app.retrieval.service:_slug",
      "line": 83,
      "args": [
        {
          "parameter": "value",
          "expression": "entity",
          "category": "local",
          "origin": "local value: entity"
        }
      ]
    },
    {
      "id": "app.retrieval.chunking:SentenceChunker.chunk->app.retrieval.chunking:SentenceChunker.split_sentences:67",
      "source": "app.retrieval.chunking:SentenceChunker.chunk",
      "target": "app.retrieval.chunking:SentenceChunker.split_sentences",
      "line": 67,
      "args": [
        {
          "parameter": "text",
          "expression": "text",
          "category": "forwarded",
          "origin": "caller parameter: text"
        }
      ]
    },
    {
      "id": "app.retrieval.chunking:SentenceChunker.chunk->app.retrieval.chunking:SentenceChunker._fit_sentence:75",
      "source": "app.retrieval.chunking:SentenceChunker.chunk",
      "target": "app.retrieval.chunking:SentenceChunker._fit_sentence",
      "line": 75,
      "args": [
        {
          "parameter": "sentence",
          "expression": "sentence",
          "category": "local",
          "origin": "local value: sentence"
        },
        {
          "parameter": "title",
          "expression": "title",
          "category": "forwarded",
          "origin": "caller parameter: title"
        }
      ]
    },
    {
      "id": "app.retrieval.chunking:SentenceChunker.chunk->app.retrieval.chunking:SentenceChunker._embedding_tokens:77",
      "source": "app.retrieval.chunking:SentenceChunker.chunk",
      "target": "app.retrieval.chunking:SentenceChunker._embedding_tokens",
      "line": 77,
      "args": [
        {
          "parameter": "title",
          "expression": "title",
          "category": "forwarded",
          "origin": "caller parameter: title"
        },
        {
          "parameter": "text",
          "expression": "candidate",
          "category": "local",
          "origin": "local value: candidate"
        }
      ]
    },
    {
      "id": "app.retrieval.chunking:SentenceChunker.embedding_token_count->app.retrieval.chunking:SentenceChunker._embedding_tokens:91",
      "source": "app.retrieval.chunking:SentenceChunker.embedding_token_count",
      "target": "app.retrieval.chunking:SentenceChunker._embedding_tokens",
      "line": 91,
      "args": [
        {
          "parameter": "title",
          "expression": "title",
          "category": "forwarded",
          "origin": "caller parameter: title"
        },
        {
          "parameter": "text",
          "expression": "chunk",
          "category": "forwarded",
          "origin": "caller parameter: chunk"
        }
      ]
    },
    {
      "id": "app.retrieval.chunking:SentenceChunker._embedding_tokens->app.retrieval.chunking:SentenceChunker.count_tokens:94",
      "source": "app.retrieval.chunking:SentenceChunker._embedding_tokens",
      "target": "app.retrieval.chunking:SentenceChunker.count_tokens",
      "line": 94,
      "args": [
        {
          "parameter": "text",
          "expression": "f\"{title}\\n{text}\"",
          "category": "derived",
          "origin": "derived from text, title"
        }
      ]
    },
    {
      "id": "app.retrieval.chunking:SentenceChunker._fit_sentence->app.retrieval.chunking:SentenceChunker._embedding_tokens:97",
      "source": "app.retrieval.chunking:SentenceChunker._fit_sentence",
      "target": "app.retrieval.chunking:SentenceChunker._embedding_tokens",
      "line": 97,
      "args": [
        {
          "parameter": "title",
          "expression": "title",
          "category": "forwarded",
          "origin": "caller parameter: title"
        },
        {
          "parameter": "text",
          "expression": "sentence",
          "category": "forwarded",
          "origin": "caller parameter: sentence"
        }
      ]
    },
    {
      "id": "app.retrieval.chunking:SentenceChunker._fit_sentence->app.retrieval.chunking:SentenceChunker._embedding_tokens:114",
      "source": "app.retrieval.chunking:SentenceChunker._fit_sentence",
      "target": "app.retrieval.chunking:SentenceChunker._embedding_tokens",
      "line": 114,
      "args": [
        {
          "parameter": "title",
          "expression": "title",
          "category": "forwarded",
          "origin": "caller parameter: title"
        },
        {
          "parameter": "text",
          "expression": "part",
          "category": "local",
          "origin": "local value: part"
        }
      ]
    },
    {
      "id": "app.retrieval.chunking:StructureAwareChunker.chunk_structured->app.retrieval.chunking:StructureAwareChunker._sections:171",
      "source": "app.retrieval.chunking:StructureAwareChunker.chunk_structured",
      "target": "app.retrieval.chunking:StructureAwareChunker._sections",
      "line": 171,
      "args": [
        {
          "parameter": "text",
          "expression": "text",
          "category": "forwarded",
          "origin": "caller parameter: text"
        }
      ]
    },
    {
      "id": "app.retrieval.chunking:StructureAwareChunker.chunk_structured->app.retrieval.chunking:StructureAwareChunker._trim_span:175",
      "source": "app.retrieval.chunking:StructureAwareChunker.chunk_structured",
      "target": "app.retrieval.chunking:StructureAwareChunker._trim_span",
      "line": 175,
      "args": [
        {
          "parameter": "text",
          "expression": "text",
          "category": "forwarded",
          "origin": "caller parameter: text"
        },
        {
          "parameter": "start",
          "expression": "start",
          "category": "local",
          "origin": "local value: start"
        },
        {
          "parameter": "end",
          "expression": "end",
          "category": "local",
          "origin": "local value: end"
        }
      ]
    },
    {
      "id": "app.retrieval.chunking:StructureAwareChunker.chunk_structured->app.retrieval.chunking:StructureAwareChunker._pack_blocks:178",
      "source": "app.retrieval.chunking:StructureAwareChunker.chunk_structured",
      "target": "app.retrieval.chunking:StructureAwareChunker._pack_blocks",
      "line": 178,
      "args": [
        {
          "parameter": "text",
          "expression": "text",
          "category": "forwarded",
          "origin": "caller parameter: text"
        },
        {
          "parameter": "start",
          "expression": "body_start",
          "category": "local",
          "origin": "local value: body_start"
        },
        {
          "parameter": "end",
          "expression": "body_end",
          "category": "local",
          "origin": "local value: body_end"
        },
        {
          "parameter": "title",
          "expression": "title",
          "category": "forwarded",
          "origin": "caller parameter: title"
        },
        {
          "parameter": "heading_path",
          "expression": "heading_path",
          "category": "local",
          "origin": "local value: heading_path"
        }
      ]
    },
    {
      "id": "app.retrieval.chunking:StructureAwareChunker.chunk_structured->app.retrieval.chunking:heading_slug:179",
      "source": "app.retrieval.chunking:StructureAwareChunker.chunk_structured",
      "target": "app.retrieval.chunking:heading_slug",
      "line": 179,
      "args": [
        {
          "parameter": "path",
          "expression": "heading_path",
          "category": "local",
          "origin": "local value: heading_path"
        }
      ]
    },
    {
      "id": "app.retrieval.chunking:StructureAwareChunker._tokens_for_span->app.retrieval.chunking:SentenceChunker.count_tokens:232",
      "source": "app.retrieval.chunking:StructureAwareChunker._tokens_for_span",
      "target": "app.retrieval.chunking:SentenceChunker.count_tokens",
      "line": 232,
      "args": [
        {
          "parameter": "text",
          "expression": "f\"{self._context_prefix(title, heading_path)}{text[start:end]}\"",
          "category": "derived",
          "origin": "derived from end, heading_path, start, text, title"
        }
      ]
    },
    {
      "id": "app.retrieval.chunking:StructureAwareChunker._tokens_for_span->app.retrieval.chunking:StructureAwareChunker._context_prefix:233",
      "source": "app.retrieval.chunking:StructureAwareChunker._tokens_for_span",
      "target": "app.retrieval.chunking:StructureAwareChunker._context_prefix",
      "line": 233,
      "args": [
        {
          "parameter": "title",
          "expression": "title",
          "category": "forwarded",
          "origin": "caller parameter: title"
        },
        {
          "parameter": "heading_path",
          "expression": "heading_path",
          "category": "forwarded",
          "origin": "caller parameter: heading_path"
        }
      ]
    },
    {
      "id": "app.retrieval.chunking:StructureAwareChunker._block_spans->app.retrieval.chunking:StructureAwareChunker._trim_span:243",
      "source": "app.retrieval.chunking:StructureAwareChunker._block_spans",
      "target": "app.retrieval.chunking:StructureAwareChunker._trim_span",
      "line": 243,
      "args": [
        {
          "parameter": "text",
          "expression": "text",
          "category": "forwarded",
          "origin": "caller parameter: text"
        },
        {
          "parameter": "start",
          "expression": "cursor",
          "category": "local",
          "origin": "local value: cursor"
        },
        {
          "parameter": "end",
          "expression": "block_end",
          "category": "local",
          "origin": "local value: block_end"
        }
      ]
    },
    {
      "id": "app.retrieval.chunking:StructureAwareChunker._block_spans->app.retrieval.chunking:StructureAwareChunker._trim_span:247",
      "source": "app.retrieval.chunking:StructureAwareChunker._block_spans",
      "target": "app.retrieval.chunking:StructureAwareChunker._trim_span",
      "line": 247,
      "args": [
        {
          "parameter": "text",
          "expression": "text",
          "category": "forwarded",
          "origin": "caller parameter: text"
        },
        {
          "parameter": "start",
          "expression": "cursor",
          "category": "local",
          "origin": "local value: cursor"
        },
        {
          "parameter": "end",
          "expression": "end",
          "category": "forwarded",
          "origin": "caller parameter: end"
        }
      ]
    },
    {
      "id": "app.retrieval.chunking:StructureAwareChunker._pack_blocks->app.retrieval.chunking:StructureAwareChunker._block_spans:261",
      "source": "app.retrieval.chunking:StructureAwareChunker._pack_blocks",
      "target": "app.retrieval.chunking:StructureAwareChunker._block_spans",
      "line": 261,
      "args": [
        {
          "parameter": "text",
          "expression": "text",
          "category": "forwarded",
          "origin": "caller parameter: text"
        },
        {
          "parameter": "start",
          "expression": "start",
          "category": "forwarded",
          "origin": "caller parameter: start"
        },
        {
          "parameter": "end",
          "expression": "end",
          "category": "forwarded",
          "origin": "caller parameter: end"
        }
      ]
    },
    {
      "id": "app.retrieval.chunking:StructureAwareChunker._pack_blocks->app.retrieval.chunking:StructureAwareChunker._tokens_for_span:262",
      "source": "app.retrieval.chunking:StructureAwareChunker._pack_blocks",
      "target": "app.retrieval.chunking:StructureAwareChunker._tokens_for_span",
      "line": 262,
      "args": [
        {
          "parameter": "text",
          "expression": "text",
          "category": "forwarded",
          "origin": "caller parameter: text"
        },
        {
          "parameter": "start",
          "expression": "block_start",
          "category": "local",
          "origin": "local value: block_start"
        },
        {
          "parameter": "end",
          "expression": "block_end",
          "category": "local",
          "origin": "local value: block_end"
        },
        {
          "parameter": "title",
          "expression": "title",
          "category": "forwarded",
          "origin": "caller parameter: title"
        },
        {
          "parameter": "heading_path",
          "expression": "heading_path",
          "category": "forwarded",
          "origin": "caller parameter: heading_path"
        }
      ]
    },
    {
      "id": "app.retrieval.chunking:StructureAwareChunker._pack_blocks->app.retrieval.chunking:StructureAwareChunker._split_oversized_block:268",
      "source": "app.retrieval.chunking:StructureAwareChunker._pack_blocks",
      "target": "app.retrieval.chunking:StructureAwareChunker._split_oversized_block",
      "line": 268,
      "args": [
        {
          "parameter": "text",
          "expression": "text",
          "category": "forwarded",
          "origin": "caller parameter: text"
        },
        {
          "parameter": "start",
          "expression": "block_start",
          "category": "local",
          "origin": "local value: block_start"
        },
        {
          "parameter": "end",
          "expression": "block_end",
          "category": "local",
          "origin": "local value: block_end"
        },
        {
          "parameter": "title",
          "expression": "title",
          "category": "forwarded",
          "origin": "caller parameter: title"
        },
        {
          "parameter": "heading_path",
          "expression": "heading_path",
          "category": "forwarded",
          "origin": "caller parameter: heading_path"
        }
      ]
    },
    {
      "id": "app.retrieval.chunking:StructureAwareChunker._pack_blocks->app.retrieval.chunking:StructureAwareChunker._tokens_for_span:280",
      "source": "app.retrieval.chunking:StructureAwareChunker._pack_blocks",
      "target": "app.retrieval.chunking:StructureAwareChunker._tokens_for_span",
      "line": 280,
      "args": [
        {
          "parameter": "text",
          "expression": "text",
          "category": "forwarded",
          "origin": "caller parameter: text"
        },
        {
          "parameter": "start",
          "expression": "*combined",
          "category": "expression",
          "origin": "expression in caller"
        },
        {
          "parameter": "end",
          "expression": "title",
          "category": "forwarded",
          "origin": "caller parameter: title"
        },
        {
          "parameter": "title",
          "expression": "heading_path",
          "category": "forwarded",
          "origin": "caller parameter: heading_path"
        }
      ]
    },
    {
      "id": "app.retrieval.chunking:StructureAwareChunker._pack_blocks->app.retrieval.chunking:StructureAwareChunker._tokens_for_span:283",
      "source": "app.retrieval.chunking:StructureAwareChunker._pack_blocks",
      "target": "app.retrieval.chunking:StructureAwareChunker._tokens_for_span",
      "line": 283,
      "args": [
        {
          "parameter": "text",
          "expression": "text",
          "category": "forwarded",
          "origin": "caller parameter: text"
        },
        {
          "parameter": "start",
          "expression": "*current",
          "category": "expression",
          "origin": "expression in caller"
        },
        {
          "parameter": "end",
          "expression": "title",
          "category": "forwarded",
          "origin": "caller parameter: title"
        },
        {
          "parameter": "title",
          "expression": "heading_path",
          "category": "forwarded",
          "origin": "caller parameter: heading_path"
        }
      ]
    },
    {
      "id": "app.retrieval.chunking:StructureAwareChunker._split_oversized_block->app.retrieval.chunking:StructureAwareChunker._trim_span:314",
      "source": "app.retrieval.chunking:StructureAwareChunker._split_oversized_block",
      "target": "app.retrieval.chunking:StructureAwareChunker._trim_span",
      "line": 314,
      "args": [
        {
          "parameter": "text",
          "expression": "text",
          "category": "forwarded",
          "origin": "caller parameter: text"
        },
        {
          "parameter": "start",
          "expression": "left",
          "category": "local",
          "origin": "local value: left"
        },
        {
          "parameter": "end",
          "expression": "right",
          "category": "local",
          "origin": "local value: right"
        }
      ]
    },
    {
      "id": "app.retrieval.chunking:StructureAwareChunker._split_oversized_block->app.retrieval.chunking:StructureAwareChunker._tokens_for_span:317",
      "source": "app.retrieval.chunking:StructureAwareChunker._split_oversized_block",
      "target": "app.retrieval.chunking:StructureAwareChunker._tokens_for_span",
      "line": 317,
      "args": [
        {
          "parameter": "text",
          "expression": "text",
          "category": "forwarded",
          "origin": "caller parameter: text"
        },
        {
          "parameter": "start",
          "expression": "left",
          "category": "local",
          "origin": "local value: left"
        },
        {
          "parameter": "end",
          "expression": "right",
          "category": "local",
          "origin": "local value: right"
        },
        {
          "parameter": "title",
          "expression": "title",
          "category": "forwarded",
          "origin": "caller parameter: title"
        },
        {
          "parameter": "heading_path",
          "expression": "heading_path",
          "category": "forwarded",
          "origin": "caller parameter: heading_path"
        }
      ]
    },
    {
      "id": "app.retrieval.chunking:StructureAwareChunker._split_oversized_block->app.retrieval.chunking:SentenceChunker.split_sentences:322",
      "source": "app.retrieval.chunking:StructureAwareChunker._split_oversized_block",
      "target": "app.retrieval.chunking:SentenceChunker.split_sentences",
      "line": 322,
      "args": [
        {
          "parameter": "text",
          "expression": "source",
          "category": "local",
          "origin": "local value: source"
        }
      ]
    },
    {
      "id": "app.retrieval.chunking:StructureAwareChunker._split_oversized_block->app.retrieval.chunking:StructureAwareChunker._tokens_for_span:332",
      "source": "app.retrieval.chunking:StructureAwareChunker._split_oversized_block",
      "target": "app.retrieval.chunking:StructureAwareChunker._tokens_for_span",
      "line": 332,
      "args": [
        {
          "parameter": "text",
          "expression": "text",
          "category": "forwarded",
          "origin": "caller parameter: text"
        },
        {
          "parameter": "start",
          "expression": "sentence_start",
          "category": "local",
          "origin": "local value: sentence_start"
        },
        {
          "parameter": "end",
          "expression": "sentence_end",
          "category": "local",
          "origin": "local value: sentence_end"
        },
        {
          "parameter": "title",
          "expression": "title",
          "category": "forwarded",
          "origin": "caller parameter: title"
        },
        {
          "parameter": "heading_path",
          "expression": "heading_path",
          "category": "forwarded",
          "origin": "caller parameter: heading_path"
        }
      ]
    },
    {
      "id": "app.retrieval.chunking:StructureAwareChunker._split_oversized_block->app.retrieval.chunking:StructureAwareChunker._split_raw_tokens:338",
      "source": "app.retrieval.chunking:StructureAwareChunker._split_oversized_block",
      "target": "app.retrieval.chunking:StructureAwareChunker._split_raw_tokens",
      "line": 338,
      "args": [
        {
          "parameter": "text",
          "expression": "text",
          "category": "forwarded",
          "origin": "caller parameter: text"
        },
        {
          "parameter": "start",
          "expression": "sentence_start",
          "category": "local",
          "origin": "local value: sentence_start"
        },
        {
          "parameter": "end",
          "expression": "sentence_end",
          "category": "local",
          "origin": "local value: sentence_end"
        },
        {
          "parameter": "title",
          "expression": "title",
          "category": "forwarded",
          "origin": "caller parameter: title"
        },
        {
          "parameter": "heading_path",
          "expression": "heading_path",
          "category": "forwarded",
          "origin": "caller parameter: heading_path"
        }
      ]
    },
    {
      "id": "app.retrieval.chunking:StructureAwareChunker._split_oversized_block->app.retrieval.chunking:StructureAwareChunker._split_raw_tokens:343",
      "source": "app.retrieval.chunking:StructureAwareChunker._split_oversized_block",
      "target": "app.retrieval.chunking:StructureAwareChunker._split_raw_tokens",
      "line": 343,
      "args": [
        {
          "parameter": "text",
          "expression": "text",
          "category": "forwarded",
          "origin": "caller parameter: text"
        },
        {
          "parameter": "start",
          "expression": "start",
          "category": "forwarded",
          "origin": "caller parameter: start"
        },
        {
          "parameter": "end",
          "expression": "end",
          "category": "forwarded",
          "origin": "caller parameter: end"
        },
        {
          "parameter": "title",
          "expression": "title",
          "category": "forwarded",
          "origin": "caller parameter: title"
        },
        {
          "parameter": "heading_path",
          "expression": "heading_path",
          "category": "forwarded",
          "origin": "caller parameter: heading_path"
        }
      ]
    },
    {
      "id": "app.retrieval.chunking:StructureAwareChunker._split_oversized_block->app.retrieval.chunking:StructureAwareChunker._tokens_for_span:349",
      "source": "app.retrieval.chunking:StructureAwareChunker._split_oversized_block",
      "target": "app.retrieval.chunking:StructureAwareChunker._tokens_for_span",
      "line": 349,
      "args": [
        {
          "parameter": "text",
          "expression": "text",
          "category": "forwarded",
          "origin": "caller parameter: text"
        },
        {
          "parameter": "start",
          "expression": "*combined",
          "category": "expression",
          "origin": "expression in caller"
        },
        {
          "parameter": "end",
          "expression": "title",
          "category": "forwarded",
          "origin": "caller parameter: title"
        },
        {
          "parameter": "title",
          "expression": "heading_path",
          "category": "forwarded",
          "origin": "caller parameter: heading_path"
        }
      ]
    },
    {
      "id": "app.retrieval.chunking:StructureAwareChunker._split_raw_tokens->app.retrieval.chunking:SentenceChunker.count_tokens:377",
      "source": "app.retrieval.chunking:StructureAwareChunker._split_raw_tokens",
      "target": "app.retrieval.chunking:SentenceChunker.count_tokens",
      "line": 377,
      "args": [
        {
          "parameter": "text",
          "expression": "self._context_prefix(title, heading_path)",
          "category": "computed",
          "origin": "result of self._context_prefix()"
        }
      ]
    },
    {
      "id": "app.retrieval.chunking:StructureAwareChunker._split_raw_tokens->app.retrieval.chunking:StructureAwareChunker._context_prefix:377",
      "source": "app.retrieval.chunking:StructureAwareChunker._split_raw_tokens",
      "target": "app.retrieval.chunking:StructureAwareChunker._context_prefix",
      "line": 377,
      "args": [
        {
          "parameter": "title",
          "expression": "title",
          "category": "forwarded",
          "origin": "caller parameter: title"
        },
        {
          "parameter": "heading_path",
          "expression": "heading_path",
          "category": "forwarded",
          "origin": "caller parameter: heading_path"
        }
      ]
    },
    {
      "id": "app.retrieval.chunking:StructureAwareChunker._split_raw_tokens->app.retrieval.chunking:StructureAwareChunker._trim_span:386",
      "source": "app.retrieval.chunking:StructureAwareChunker._split_raw_tokens",
      "target": "app.retrieval.chunking:StructureAwareChunker._trim_span",
      "line": 386,
      "args": [
        {
          "parameter": "text",
          "expression": "text",
          "category": "forwarded",
          "origin": "caller parameter: text"
        },
        {
          "parameter": "start",
          "expression": "part_start",
          "category": "local",
          "origin": "local value: part_start"
        },
        {
          "parameter": "end",
          "expression": "part_end",
          "category": "local",
          "origin": "local value: part_end"
        }
      ]
    },
    {
      "id": "app.retrieval.hierarchy:build_knowledge_hierarchy->app.adapters.ingestion:to_langchain_document:99",
      "source": "app.retrieval.hierarchy:build_knowledge_hierarchy",
      "target": "app.adapters.ingestion:to_langchain_document",
      "line": 99,
      "args": [
        {
          "parameter": "document",
          "expression": "document",
          "category": "local",
          "origin": "local value: document"
        },
        {
          "parameter": "policy",
          "expression": "effective_policy",
          "category": "local",
          "origin": "local value: effective_policy"
        },
        {
          "parameter": "semantic_metadata",
          "expression": "semantic",
          "category": "local",
          "origin": "local value: semantic"
        }
      ]
    },
    {
      "id": "app.retrieval.hierarchy:build_knowledge_hierarchy->app.adapters.ingestion:_suggest_hierarchy:100",
      "source": "app.retrieval.hierarchy:build_knowledge_hierarchy",
      "target": "app.adapters.ingestion:_suggest_hierarchy",
      "line": 100,
      "args": [
        {
          "parameter": "document",
          "expression": "document",
          "category": "local",
          "origin": "local value: document"
        },
        {
          "parameter": "metadata",
          "expression": "semantic",
          "category": "local",
          "origin": "local value: semantic"
        }
      ]
    },
    {
      "id": "app.retrieval.hierarchy:build_knowledge_hierarchy->app.adapters.ingestion:to_langchain_chunks:147",
      "source": "app.retrieval.hierarchy:build_knowledge_hierarchy",
      "target": "app.adapters.ingestion:to_langchain_chunks",
      "line": 147,
      "args": [
        {
          "parameter": "document",
          "expression": "document",
          "category": "local",
          "origin": "local value: document"
        },
        {
          "parameter": "policy",
          "expression": "effective_policy",
          "category": "local",
          "origin": "local value: effective_policy"
        },
        {
          "parameter": "chunker",
          "expression": "chunker",
          "category": "forwarded",
          "origin": "caller parameter: chunker"
        },
        {
          "parameter": "semantic_metadata",
          "expression": "semantic",
          "category": "local",
          "origin": "local value: semantic"
        }
      ]
    },
    {
      "id": "app.retrieval.hierarchy_store:PgKnowledgeHierarchyStore.__init__->app.retrieval.hierarchy_store:PgKnowledgeHierarchyStore.__init__.table_name:22",
      "source": "app.retrieval.hierarchy_store:PgKnowledgeHierarchyStore.__init__",
      "target": "app.retrieval.hierarchy_store:PgKnowledgeHierarchyStore.__init__.table_name",
      "line": 22,
      "args": [
        {
          "parameter": "kind",
          "expression": "kind",
          "category": "local",
          "origin": "local value: kind"
        }
      ]
    },
    {
      "id": "app.retrieval.hierarchy_store:PgKnowledgeHierarchyStore.source_documents->app.retrieval.hierarchy_store:PgKnowledgeHierarchyStore._active_source_clause:147",
      "source": "app.retrieval.hierarchy_store:PgKnowledgeHierarchyStore.source_documents",
      "target": "app.retrieval.hierarchy_store:PgKnowledgeHierarchyStore._active_source_clause",
      "line": 147,
      "args": []
    },
    {
      "id": "app.retrieval.hierarchy_store:PgKnowledgeHierarchyStore.source_sections->app.retrieval.hierarchy_store:PgKnowledgeHierarchyStore._active_source_clause:178",
      "source": "app.retrieval.hierarchy_store:PgKnowledgeHierarchyStore.source_sections",
      "target": "app.retrieval.hierarchy_store:PgKnowledgeHierarchyStore._active_source_clause",
      "line": 178,
      "args": []
    },
    {
      "id": "app.retrieval.hierarchy_store:PgKnowledgeHierarchyStore.entity_documents->app.retrieval.hierarchy_store:PgKnowledgeHierarchyStore._active_source_clause:193",
      "source": "app.retrieval.hierarchy_store:PgKnowledgeHierarchyStore.entity_documents",
      "target": "app.retrieval.hierarchy_store:PgKnowledgeHierarchyStore._active_source_clause",
      "line": 193,
      "args": []
    },
    {
      "id": "app.retrieval.hybrid:_rank_exact->app.retrieval.ranking:lexical_tokenize:120",
      "source": "app.retrieval.hybrid:_rank_exact",
      "target": "app.retrieval.ranking:lexical_tokenize",
      "line": 120,
      "args": [
        {
          "parameter": "text",
          "expression": "query",
          "category": "forwarded",
          "origin": "caller parameter: query"
        }
      ]
    },
    {
      "id": "app.retrieval.hybrid:_rank_exact->app.retrieval.ranking:lexical_tokenize:124",
      "source": "app.retrieval.hybrid:_rank_exact",
      "target": "app.retrieval.ranking:lexical_tokenize",
      "line": 124,
      "args": [
        {
          "parameter": "text",
          "expression": "_searchable_header(document)",
          "category": "computed",
          "origin": "result of _searchable_header()"
        }
      ]
    },
    {
      "id": "app.retrieval.hybrid:_rank_exact->app.retrieval.hybrid:_searchable_header:124",
      "source": "app.retrieval.hybrid:_rank_exact",
      "target": "app.retrieval.hybrid:_searchable_header",
      "line": 124,
      "args": [
        {
          "parameter": "document",
          "expression": "document",
          "category": "local",
          "origin": "local value: document"
        }
      ]
    },
    {
      "id": "app.retrieval.hybrid:_rank_exact->app.retrieval.hybrid:_chunk_id:131",
      "source": "app.retrieval.hybrid:_rank_exact",
      "target": "app.retrieval.hybrid:_chunk_id",
      "line": 131,
      "args": [
        {
          "parameter": "document",
          "expression": "document",
          "category": "local",
          "origin": "local value: document"
        }
      ]
    },
    {
      "id": "app.retrieval.hybrid:_apply_reviewed_filters->app.retrieval.hybrid:_apply_reviewed_filters.accepted:184",
      "source": "app.retrieval.hybrid:_apply_reviewed_filters",
      "target": "app.retrieval.hybrid:_apply_reviewed_filters.accepted",
      "line": 184,
      "args": [
        {
          "parameter": "document",
          "expression": "document",
          "category": "local",
          "origin": "local value: document"
        }
      ]
    },
    {
      "id": "app.retrieval.hybrid:_diversify->app.retrieval.hybrid:_chunk_id:214",
      "source": "app.retrieval.hybrid:_diversify",
      "target": "app.retrieval.hybrid:_chunk_id",
      "line": 214,
      "args": [
        {
          "parameter": "document",
          "expression": "document",
          "category": "local",
          "origin": "local value: document"
        }
      ]
    },
    {
      "id": "app.retrieval.hybrid:_rank_metadata->app.retrieval.hybrid:_chunk_id:269",
      "source": "app.retrieval.hybrid:_rank_metadata",
      "target": "app.retrieval.hybrid:_chunk_id",
      "line": 269,
      "args": [
        {
          "parameter": "document",
          "expression": "document",
          "category": "local",
          "origin": "local value: document"
        }
      ]
    },
    {
      "id": "app.retrieval.hybrid:HybridKnowledgeStore.__init__->app.retrieval.ranking:build_bm25_retriever:32",
      "source": "app.retrieval.hybrid:HybridKnowledgeStore.__init__",
      "target": "app.retrieval.ranking:build_bm25_retriever",
      "line": 32,
      "args": [
        {
          "parameter": "documents",
          "expression": "[]",
          "category": "constructed",
          "origin": "constructed in caller"
        },
        {
          "parameter": "candidate_k",
          "expression": "1",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "**kwargs",
          "expression": "self._bm25_parameters",
          "category": "state",
          "origin": "from self._bm25_parameters"
        }
      ]
    },
    {
      "id": "app.retrieval.hybrid:HybridKnowledgeStore.search->app.retrieval.access:filter_authorized_documents:47",
      "source": "app.retrieval.hybrid:HybridKnowledgeStore.search",
      "target": "app.retrieval.access:filter_authorized_documents",
      "line": 47,
      "args": [
        {
          "parameter": "auth_context",
          "expression": "auth_context",
          "category": "forwarded",
          "origin": "caller parameter: auth_context"
        },
        {
          "parameter": "documents",
          "expression": "self._store.search_corpus(auth_context, query)",
          "category": "computed",
          "origin": "result of self._store.search_corpus()"
        }
      ]
    },
    {
      "id": "app.retrieval.hybrid:HybridKnowledgeStore.search->app.retrieval.pgvector_store:PgVectorKnowledgeStore.search_corpus:48",
      "source": "app.retrieval.hybrid:HybridKnowledgeStore.search",
      "target": "app.retrieval.pgvector_store:PgVectorKnowledgeStore.search_corpus",
      "line": 48,
      "args": [
        {
          "parameter": "auth_context",
          "expression": "auth_context",
          "category": "forwarded",
          "origin": "caller parameter: auth_context"
        },
        {
          "parameter": "query",
          "expression": "query",
          "category": "forwarded",
          "origin": "caller parameter: query"
        }
      ]
    },
    {
      "id": "app.retrieval.hybrid:HybridKnowledgeStore.search->app.retrieval.hybrid:_valid_now:50",
      "source": "app.retrieval.hybrid:HybridKnowledgeStore.search",
      "target": "app.retrieval.hybrid:_valid_now",
      "line": 50,
      "args": [
        {
          "parameter": "document",
          "expression": "doc",
          "category": "local",
          "origin": "local value: doc"
        },
        {
          "parameter": "hints",
          "expression": "metadata_hints",
          "category": "forwarded",
          "origin": "caller parameter: metadata_hints"
        }
      ]
    },
    {
      "id": "app.retrieval.hybrid:HybridKnowledgeStore.search->app.retrieval.ranking:build_bm25_retriever:58",
      "source": "app.retrieval.hybrid:HybridKnowledgeStore.search",
      "target": "app.retrieval.ranking:build_bm25_retriever",
      "line": 58,
      "args": [
        {
          "parameter": "documents",
          "expression": "sorted(documents, key=_chunk_id)",
          "category": "computed",
          "origin": "result of sorted()"
        },
        {
          "parameter": "candidate_k",
          "expression": "candidate_k",
          "category": "local",
          "origin": "local value: candidate_k"
        },
        {
          "parameter": "**kwargs",
          "expression": "self._bm25_parameters",
          "category": "state",
          "origin": "from self._bm25_parameters"
        }
      ]
    },
    {
      "id": "app.retrieval.hybrid:HybridKnowledgeStore.search->app.retrieval.hybrid:_has_metadata_hints:63",
      "source": "app.retrieval.hybrid:HybridKnowledgeStore.search",
      "target": "app.retrieval.hybrid:_has_metadata_hints",
      "line": 63,
      "args": [
        {
          "parameter": "hints",
          "expression": "metadata_hints",
          "category": "forwarded",
          "origin": "caller parameter: metadata_hints"
        }
      ]
    },
    {
      "id": "app.retrieval.hybrid:HybridKnowledgeStore.search->app.retrieval.hybrid:_rank_metadata:64",
      "source": "app.retrieval.hybrid:HybridKnowledgeStore.search",
      "target": "app.retrieval.hybrid:_rank_metadata",
      "line": 64,
      "args": [
        {
          "parameter": "documents",
          "expression": "documents",
          "category": "local",
          "origin": "local value: documents"
        },
        {
          "parameter": "hints",
          "expression": "metadata_hints",
          "category": "forwarded",
          "origin": "caller parameter: metadata_hints"
        }
      ]
    },
    {
      "id": "app.retrieval.hybrid:HybridKnowledgeStore.search->app.retrieval.ranking:fuse_rankings:65",
      "source": "app.retrieval.hybrid:HybridKnowledgeStore.search",
      "target": "app.retrieval.ranking:fuse_rankings",
      "line": 65,
      "args": [
        {
          "parameter": "rankings",
          "expression": "tuple(rankings)",
          "category": "computed",
          "origin": "result of tuple()"
        },
        {
          "parameter": "rrf_k",
          "expression": "self._rrf_k",
          "category": "state",
          "origin": "from self._rrf_k"
        }
      ]
    },
    {
      "id": "app.retrieval.hybrid:HybridKnowledgeStore.search->app.latency:latency_span:66",
      "source": "app.retrieval.hybrid:HybridKnowledgeStore.search",
      "target": "app.latency:latency_span",
      "line": 66,
      "args": [
        {
          "parameter": "name",
          "expression": "\"rag.candidate_union\"",
          "category": "literal",
          "origin": "literal in caller"
        }
      ]
    },
    {
      "id": "app.retrieval.hybrid:HybridKnowledgeStore.search->app.retrieval.hybrid:_rank_exact:67",
      "source": "app.retrieval.hybrid:HybridKnowledgeStore.search",
      "target": "app.retrieval.hybrid:_rank_exact",
      "line": 67,
      "args": [
        {
          "parameter": "documents",
          "expression": "documents",
          "category": "local",
          "origin": "local value: documents"
        },
        {
          "parameter": "query",
          "expression": "query",
          "category": "forwarded",
          "origin": "caller parameter: query"
        }
      ]
    },
    {
      "id": "app.retrieval.hybrid:HybridKnowledgeStore.search->app.retrieval.hybrid:_searchable_header:69",
      "source": "app.retrieval.hybrid:HybridKnowledgeStore.search",
      "target": "app.retrieval.hybrid:_searchable_header",
      "line": 69,
      "args": [
        {
          "parameter": "document",
          "expression": "doc",
          "category": "local",
          "origin": "local value: doc"
        }
      ]
    },
    {
      "id": "app.retrieval.hybrid:HybridKnowledgeStore.search->app.retrieval.hybrid:_chunk_id:71",
      "source": "app.retrieval.hybrid:HybridKnowledgeStore.search",
      "target": "app.retrieval.hybrid:_chunk_id",
      "line": 71,
      "args": [
        {
          "parameter": "document",
          "expression": "doc",
          "category": "local",
          "origin": "local value: doc"
        }
      ]
    },
    {
      "id": "app.retrieval.hybrid:HybridKnowledgeStore.search->app.retrieval.ranking:build_bm25_retriever:72",
      "source": "app.retrieval.hybrid:HybridKnowledgeStore.search",
      "target": "app.retrieval.ranking:build_bm25_retriever",
      "line": 72,
      "args": [
        {
          "parameter": "documents",
          "expression": "header_documents",
          "category": "local",
          "origin": "local value: header_documents"
        },
        {
          "parameter": "candidate_k",
          "expression": "candidate_k",
          "category": "local",
          "origin": "local value: candidate_k"
        },
        {
          "parameter": "matches_only",
          "expression": "True",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "**kwargs",
          "expression": "self._bm25_parameters",
          "category": "state",
          "origin": "from self._bm25_parameters"
        }
      ]
    },
    {
      "id": "app.retrieval.hybrid:HybridKnowledgeStore.search->app.retrieval.hybrid:_chunk_id:76",
      "source": "app.retrieval.hybrid:HybridKnowledgeStore.search",
      "target": "app.retrieval.hybrid:_chunk_id",
      "line": 76,
      "args": [
        {
          "parameter": "document",
          "expression": "doc",
          "category": "local",
          "origin": "local value: doc"
        }
      ]
    },
    {
      "id": "app.retrieval.hybrid:HybridKnowledgeStore.search->app.retrieval.hybrid:_has_metadata_hints:79",
      "source": "app.retrieval.hybrid:HybridKnowledgeStore.search",
      "target": "app.retrieval.hybrid:_has_metadata_hints",
      "line": 79,
      "args": [
        {
          "parameter": "hints",
          "expression": "metadata_hints",
          "category": "forwarded",
          "origin": "caller parameter: metadata_hints"
        }
      ]
    },
    {
      "id": "app.retrieval.hybrid:HybridKnowledgeStore.search->app.retrieval.hybrid:_rank_metadata:78",
      "source": "app.retrieval.hybrid:HybridKnowledgeStore.search",
      "target": "app.retrieval.hybrid:_rank_metadata",
      "line": 78,
      "args": [
        {
          "parameter": "documents",
          "expression": "documents",
          "category": "local",
          "origin": "local value: documents"
        },
        {
          "parameter": "hints",
          "expression": "metadata_hints",
          "category": "forwarded",
          "origin": "caller parameter: metadata_hints"
        }
      ]
    },
    {
      "id": "app.retrieval.hybrid:HybridKnowledgeStore.search->app.retrieval.ranking:fuse_rankings:83",
      "source": "app.retrieval.hybrid:HybridKnowledgeStore.search",
      "target": "app.retrieval.ranking:fuse_rankings",
      "line": 83,
      "args": [
        {
          "parameter": "rankings",
          "expression": "rankings",
          "category": "local",
          "origin": "local value: rankings"
        },
        {
          "parameter": "rrf_k",
          "expression": "self._rrf_k",
          "category": "state",
          "origin": "from self._rrf_k"
        }
      ]
    },
    {
      "id": "app.retrieval.hybrid:HybridKnowledgeStore.search->app.retrieval.hybrid:_apply_reviewed_filters:85",
      "source": "app.retrieval.hybrid:HybridKnowledgeStore.search",
      "target": "app.retrieval.hybrid:_apply_reviewed_filters",
      "line": 85,
      "args": [
        {
          "parameter": "documents",
          "expression": "fused",
          "category": "local",
          "origin": "local value: fused"
        },
        {
          "parameter": "hints",
          "expression": "metadata_hints",
          "category": "forwarded",
          "origin": "caller parameter: metadata_hints"
        }
      ]
    },
    {
      "id": "app.retrieval.hybrid:HybridKnowledgeStore.search->app.retrieval.hybrid:_diversify:90",
      "source": "app.retrieval.hybrid:HybridKnowledgeStore.search",
      "target": "app.retrieval.hybrid:_diversify",
      "line": 90,
      "args": [
        {
          "parameter": "documents",
          "expression": "selected_pool",
          "category": "local",
          "origin": "local value: selected_pool"
        },
        {
          "parameter": "mode",
          "expression": "retrieval_mode",
          "category": "forwarded",
          "origin": "caller parameter: retrieval_mode"
        },
        {
          "parameter": "limit",
          "expression": "top_k",
          "category": "forwarded",
          "origin": "caller parameter: top_k"
        }
      ]
    },
    {
      "id": "app.retrieval.hybrid:HybridKnowledgeStore.search->app.latency:Span.set_attribute:94",
      "source": "app.retrieval.hybrid:HybridKnowledgeStore.search",
      "target": "app.latency:Span.set_attribute",
      "line": 94,
      "args": [
        {
          "parameter": "key",
          "expression": "\"exact_candidates\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "value",
          "expression": "len(exact)",
          "category": "computed",
          "origin": "result of len()"
        }
      ]
    },
    {
      "id": "app.retrieval.hybrid:HybridKnowledgeStore.search->app.latency:Span.set_attribute:95",
      "source": "app.retrieval.hybrid:HybridKnowledgeStore.search",
      "target": "app.latency:Span.set_attribute",
      "line": 95,
      "args": [
        {
          "parameter": "key",
          "expression": "\"lexical_candidates\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "value",
          "expression": "len(lexical)",
          "category": "computed",
          "origin": "result of len()"
        }
      ]
    },
    {
      "id": "app.retrieval.hybrid:HybridKnowledgeStore.search->app.latency:Span.set_attribute:96",
      "source": "app.retrieval.hybrid:HybridKnowledgeStore.search",
      "target": "app.latency:Span.set_attribute",
      "line": 96,
      "args": [
        {
          "parameter": "key",
          "expression": "\"dense_candidates\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "value",
          "expression": "len(dense)",
          "category": "computed",
          "origin": "result of len()"
        }
      ]
    },
    {
      "id": "app.retrieval.hybrid:HybridKnowledgeStore.search->app.latency:Span.set_attribute:97",
      "source": "app.retrieval.hybrid:HybridKnowledgeStore.search",
      "target": "app.latency:Span.set_attribute",
      "line": 97,
      "args": [
        {
          "parameter": "key",
          "expression": "\"metadata_candidates\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "value",
          "expression": "len(metadata)",
          "category": "computed",
          "origin": "result of len()"
        }
      ]
    },
    {
      "id": "app.retrieval.hybrid:HybridKnowledgeStore.search->app.latency:Span.set_attribute:98",
      "source": "app.retrieval.hybrid:HybridKnowledgeStore.search",
      "target": "app.latency:Span.set_attribute",
      "line": 98,
      "args": [
        {
          "parameter": "key",
          "expression": "\"hard_filtered_candidates\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "value",
          "expression": "len(filtered)",
          "category": "computed",
          "origin": "result of len()"
        }
      ]
    },
    {
      "id": "app.retrieval.hybrid:HybridKnowledgeStore.search->app.latency:Span.set_attribute:99",
      "source": "app.retrieval.hybrid:HybridKnowledgeStore.search",
      "target": "app.latency:Span.set_attribute",
      "line": 99,
      "args": [
        {
          "parameter": "key",
          "expression": "\"retrieval_mode\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "value",
          "expression": "retrieval_mode.value",
          "category": "context",
          "origin": "from retrieval_mode.value"
        }
      ]
    },
    {
      "id": "app.retrieval.hybrid:_apply_reviewed_filters.accepted->app.retrieval.hybrid:_reviewed:182",
      "source": "app.retrieval.hybrid:_apply_reviewed_filters.accepted",
      "target": "app.retrieval.hybrid:_reviewed",
      "line": 182,
      "args": [
        {
          "parameter": "document",
          "expression": "document",
          "category": "forwarded",
          "origin": "caller parameter: document"
        },
        {
          "parameter": "field",
          "expression": "field",
          "category": "local",
          "origin": "local value: field"
        }
      ]
    },
    {
      "id": "app.retrieval.loaders:load_knowledge_documents->app.retrieval.loaders:_load_models:35",
      "source": "app.retrieval.loaders:load_knowledge_documents",
      "target": "app.retrieval.loaders:_load_models",
      "line": 35,
      "args": [
        {
          "parameter": "directory",
          "expression": "directory",
          "category": "forwarded",
          "origin": "caller parameter: directory"
        },
        {
          "parameter": "model_type",
          "expression": "KnowledgeDocument",
          "category": "local",
          "origin": "local value: KnowledgeDocument"
        }
      ]
    },
    {
      "id": "app.retrieval.pgvector_store:PgVectorKnowledgeStore.ensure_schema->app.embeddings.openai:OpenAIEmbeddings.embed_query:44",
      "source": "app.retrieval.pgvector_store:PgVectorKnowledgeStore.ensure_schema",
      "target": "app.embeddings.openai:OpenAIEmbeddings.embed_query",
      "line": 44,
      "args": [
        {
          "parameter": "text",
          "expression": "\"vector dimension probe\"",
          "category": "literal",
          "origin": "literal in caller"
        }
      ]
    },
    {
      "id": "app.retrieval.pgvector_store:PgVectorKnowledgeStore.replace_index->app.embeddings.openai:OpenAIEmbeddings.embed_documents:171",
      "source": "app.retrieval.pgvector_store:PgVectorKnowledgeStore.replace_index",
      "target": "app.embeddings.openai:OpenAIEmbeddings.embed_documents",
      "line": 171,
      "args": [
        {
          "parameter": "texts",
          "expression": "[document.page_content for document in batch]",
          "category": "expression",
          "origin": "expression in caller"
        }
      ]
    },
    {
      "id": "app.retrieval.pgvector_store:PgVectorKnowledgeStore.replace_index->app.retrieval.pgvector_store:PgVectorKnowledgeStore._to_row:178",
      "source": "app.retrieval.pgvector_store:PgVectorKnowledgeStore.replace_index",
      "target": "app.retrieval.pgvector_store:PgVectorKnowledgeStore._to_row",
      "line": 178,
      "args": [
        {
          "parameter": "document",
          "expression": "document",
          "category": "local",
          "origin": "local value: document"
        },
        {
          "parameter": "vector",
          "expression": "vector",
          "category": "local",
          "origin": "local value: vector"
        }
      ]
    },
    {
      "id": "app.retrieval.pgvector_store:PgVectorKnowledgeStore.replace_index->app.retrieval.hierarchy_store:PgKnowledgeHierarchyStore.persist:187",
      "source": "app.retrieval.pgvector_store:PgVectorKnowledgeStore.replace_index",
      "target": "app.retrieval.hierarchy_store:PgKnowledgeHierarchyStore.persist",
      "line": 187,
      "args": [
        {
          "parameter": "connection",
          "expression": "connection",
          "category": "local",
          "origin": "local value: connection"
        },
        {
          "parameter": "hierarchy",
          "expression": "hierarchy",
          "category": "forwarded",
          "origin": "caller parameter: hierarchy"
        }
      ]
    },
    {
      "id": "app.retrieval.pgvector_store:PgVectorKnowledgeStore.list_entities->app.retrieval.hierarchy_store:PgKnowledgeHierarchyStore.entity_documents:214",
      "source": "app.retrieval.pgvector_store:PgVectorKnowledgeStore.list_entities",
      "target": "app.retrieval.hierarchy_store:PgKnowledgeHierarchyStore.entity_documents",
      "line": 214,
      "args": [
        {
          "parameter": "auth",
          "expression": "auth_context",
          "category": "forwarded",
          "origin": "caller parameter: auth_context"
        }
      ]
    },
    {
      "id": "app.retrieval.pgvector_store:PgVectorKnowledgeStore.get_source_documents->app.retrieval.hierarchy_store:PgKnowledgeHierarchyStore.source_documents:218",
      "source": "app.retrieval.pgvector_store:PgVectorKnowledgeStore.get_source_documents",
      "target": "app.retrieval.hierarchy_store:PgKnowledgeHierarchyStore.source_documents",
      "line": 218,
      "args": [
        {
          "parameter": "auth",
          "expression": "auth_context",
          "category": "forwarded",
          "origin": "caller parameter: auth_context"
        },
        {
          "parameter": "entity_id",
          "expression": "entity_id",
          "category": "forwarded",
          "origin": "caller parameter: entity_id"
        },
        {
          "parameter": "source_document_id",
          "expression": "source_document_id",
          "category": "forwarded",
          "origin": "caller parameter: source_document_id"
        }
      ]
    },
    {
      "id": "app.retrieval.pgvector_store:PgVectorKnowledgeStore.get_source_sections->app.retrieval.hierarchy_store:PgKnowledgeHierarchyStore.source_sections:222",
      "source": "app.retrieval.pgvector_store:PgVectorKnowledgeStore.get_source_sections",
      "target": "app.retrieval.hierarchy_store:PgKnowledgeHierarchyStore.source_sections",
      "line": 222,
      "args": [
        {
          "parameter": "auth",
          "expression": "auth_context",
          "category": "forwarded",
          "origin": "caller parameter: auth_context"
        },
        {
          "parameter": "source_document_id",
          "expression": "source_document_id",
          "category": "forwarded",
          "origin": "caller parameter: source_document_id"
        }
      ]
    },
    {
      "id": "app.retrieval.pgvector_store:PgVectorKnowledgeStore.search_corpus->app.retrieval.access:can_access_knowledge_document:259",
      "source": "app.retrieval.pgvector_store:PgVectorKnowledgeStore.search_corpus",
      "target": "app.retrieval.access:can_access_knowledge_document",
      "line": 259,
      "args": [
        {
          "parameter": "auth_context",
          "expression": "auth_context",
          "category": "forwarded",
          "origin": "caller parameter: auth_context"
        },
        {
          "parameter": "document",
          "expression": "document",
          "category": "local",
          "origin": "local value: document"
        }
      ]
    },
    {
      "id": "app.retrieval.pgvector_store:PgVectorKnowledgeStore.search_corpus->app.latency:latency_span:267",
      "source": "app.retrieval.pgvector_store:PgVectorKnowledgeStore.search_corpus",
      "target": "app.latency:latency_span",
      "line": 267,
      "args": [
        {
          "parameter": "name",
          "expression": "\"rag.embed_query\"",
          "category": "literal",
          "origin": "literal in caller"
        }
      ]
    },
    {
      "id": "app.retrieval.pgvector_store:PgVectorKnowledgeStore.search_corpus->app.embeddings.openai:OpenAIEmbeddings.embed_query:268",
      "source": "app.retrieval.pgvector_store:PgVectorKnowledgeStore.search_corpus",
      "target": "app.embeddings.openai:OpenAIEmbeddings.embed_query",
      "line": 268,
      "args": [
        {
          "parameter": "text",
          "expression": "query",
          "category": "forwarded",
          "origin": "caller parameter: query"
        }
      ]
    },
    {
      "id": "app.retrieval.pgvector_store:PgVectorKnowledgeStore.search_corpus->app.latency:latency_span:269",
      "source": "app.retrieval.pgvector_store:PgVectorKnowledgeStore.search_corpus",
      "target": "app.latency:latency_span",
      "line": 269,
      "args": [
        {
          "parameter": "name",
          "expression": "\"rag.dense_matrix\"",
          "category": "literal",
          "origin": "literal in caller"
        }
      ]
    },
    {
      "id": "app.retrieval.pgvector_store:PgVectorKnowledgeStore.search_corpus->app.retrieval.dense:cosine_scores:270",
      "source": "app.retrieval.pgvector_store:PgVectorKnowledgeStore.search_corpus",
      "target": "app.retrieval.dense:cosine_scores",
      "line": 270,
      "args": [
        {
          "parameter": "vectors",
          "expression": "vectors",
          "category": "local",
          "origin": "local value: vectors"
        },
        {
          "parameter": "query",
          "expression": "query_vector",
          "category": "local",
          "origin": "local value: query_vector"
        }
      ]
    },
    {
      "id": "app.retrieval.ranking:build_bm25_retriever->app.retrieval.ranking:lexical_tokenize:40",
      "source": "app.retrieval.ranking:build_bm25_retriever",
      "target": "app.retrieval.ranking:lexical_tokenize",
      "line": 40,
      "args": [
        {
          "parameter": "text",
          "expression": "document.page_content",
          "category": "state",
          "origin": "from document.page_content"
        }
      ]
    },
    {
      "id": "app.retrieval.ranking:build_bm25_retriever.retrieve->app.retrieval.ranking:lexical_tokenize:46",
      "source": "app.retrieval.ranking:build_bm25_retriever.retrieve",
      "target": "app.retrieval.ranking:lexical_tokenize",
      "line": 46,
      "args": [
        {
          "parameter": "text",
          "expression": "query",
          "category": "forwarded",
          "origin": "caller parameter: query"
        }
      ]
    },
    {
      "id": "app.retrieval.runtime:build_knowledge_service->app.embeddings.factory:build_embeddings:19",
      "source": "app.retrieval.runtime:build_knowledge_service",
      "target": "app.embeddings.factory:build_embeddings",
      "line": 19,
      "args": [
        {
          "parameter": "provider",
          "expression": "settings.embedding_provider",
          "category": "context",
          "origin": "from settings.embedding_provider"
        },
        {
          "parameter": "model_name",
          "expression": "settings.embedding_model",
          "category": "context",
          "origin": "from settings.embedding_model"
        },
        {
          "parameter": "openai_api_key",
          "expression": "settings.openai_api_key.get_secret_value()\n                if settings.openai_api_key is not None\n                else None",
          "category": "derived",
          "origin": "derived from settings"
        },
        {
          "parameter": "embedding_batch_size",
          "expression": "settings.embedding_batch_size",
          "category": "context",
          "origin": "from settings.embedding_batch_size"
        },
        {
          "parameter": "dimensions",
          "expression": "settings.embedding_dimensions",
          "category": "context",
          "origin": "from settings.embedding_dimensions"
        }
      ]
    },
    {
      "id": "app.retrieval.runtime:build_knowledge_service->app.retrieval.rerank:load_reranker:37",
      "source": "app.retrieval.runtime:build_knowledge_service",
      "target": "app.retrieval.rerank:load_reranker",
      "line": 37,
      "args": [
        {
          "parameter": "model_name",
          "expression": "settings.reranker_model",
          "category": "context",
          "origin": "from settings.reranker_model"
        },
        {
          "parameter": "revision",
          "expression": "settings.reranker_revision",
          "category": "context",
          "origin": "from settings.reranker_revision"
        },
        {
          "parameter": "cache_dir",
          "expression": "str(cache_dir)",
          "category": "computed",
          "origin": "result of str()"
        },
        {
          "parameter": "device",
          "expression": "settings.reranker_device",
          "category": "context",
          "origin": "from settings.reranker_device"
        },
        {
          "parameter": "batch_size",
          "expression": "settings.reranker_batch_size",
          "category": "context",
          "origin": "from settings.reranker_batch_size"
        },
        {
          "parameter": "max_length",
          "expression": "settings.reranker_max_length",
          "category": "context",
          "origin": "from settings.reranker_max_length"
        },
        {
          "parameter": "max_windows",
          "expression": "settings.reranker_max_windows",
          "category": "context",
          "origin": "from settings.reranker_max_windows"
        }
      ]
    },
    {
      "id": "app.retrieval.service:KnowledgeRetrievalService.retrieve->app.retrieval.service:KnowledgeRetrievalService._retrieve_comparison:80",
      "source": "app.retrieval.service:KnowledgeRetrievalService.retrieve",
      "target": "app.retrieval.service:KnowledgeRetrievalService._retrieve_comparison",
      "line": 80,
      "args": [
        {
          "parameter": "request",
          "expression": "request",
          "category": "forwarded",
          "origin": "caller parameter: request"
        }
      ]
    },
    {
      "id": "app.retrieval.service:KnowledgeRetrievalService.retrieve->app.retrieval.service:KnowledgeRetrievalService._retrieve_once:81",
      "source": "app.retrieval.service:KnowledgeRetrievalService.retrieve",
      "target": "app.retrieval.service:KnowledgeRetrievalService._retrieve_once",
      "line": 81,
      "args": [
        {
          "parameter": "request",
          "expression": "request",
          "category": "forwarded",
          "origin": "caller parameter: request"
        }
      ]
    },
    {
      "id": "app.retrieval.service:KnowledgeRetrievalService._retrieve_once->app.retrieval.budget:SearchBudget.consume:99",
      "source": "app.retrieval.service:KnowledgeRetrievalService._retrieve_once",
      "target": "app.retrieval.budget:SearchBudget.consume",
      "line": 99,
      "args": []
    },
    {
      "id": "app.retrieval.service:KnowledgeRetrievalService._retrieve_once->app.retrieval.service:KnowledgeSearchBackend.search:102",
      "source": "app.retrieval.service:KnowledgeRetrievalService._retrieve_once",
      "target": "app.retrieval.service:KnowledgeSearchBackend.search",
      "line": 102,
      "args": [
        {
          "parameter": "auth_context",
          "expression": "auth_context",
          "category": "local",
          "origin": "local value: auth_context"
        },
        {
          "parameter": "query",
          "expression": "request.query",
          "category": "context",
          "origin": "from request.query"
        },
        {
          "parameter": "top_k",
          "expression": "candidate_count",
          "category": "local",
          "origin": "local value: candidate_count"
        },
        {
          "parameter": "retrieval_mode",
          "expression": "request.retrieval_mode",
          "category": "context",
          "origin": "from request.retrieval_mode"
        }
      ]
    },
    {
      "id": "app.retrieval.service:KnowledgeRetrievalService._retrieve_once->app.retrieval.service:KnowledgeSearchBackend.search:109",
      "source": "app.retrieval.service:KnowledgeRetrievalService._retrieve_once",
      "target": "app.retrieval.service:KnowledgeSearchBackend.search",
      "line": 109,
      "args": [
        {
          "parameter": "auth_context",
          "expression": "auth_context",
          "category": "local",
          "origin": "local value: auth_context"
        },
        {
          "parameter": "query",
          "expression": "request.query",
          "category": "context",
          "origin": "from request.query"
        },
        {
          "parameter": "top_k",
          "expression": "candidate_count",
          "category": "local",
          "origin": "local value: candidate_count"
        },
        {
          "parameter": "metadata_hints",
          "expression": "request.metadata_hints",
          "category": "context",
          "origin": "from request.metadata_hints"
        },
        {
          "parameter": "retrieval_mode",
          "expression": "request.retrieval_mode",
          "category": "context",
          "origin": "from request.retrieval_mode"
        }
      ]
    },
    {
      "id": "app.retrieval.service:KnowledgeRetrievalService._retrieve_once->app.latency:latency_span:117",
      "source": "app.retrieval.service:KnowledgeRetrievalService._retrieve_once",
      "target": "app.latency:latency_span",
      "line": 117,
      "args": [
        {
          "parameter": "name",
          "expression": "\"rag.acl_and_format\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "phase",
          "expression": "\"acl\"",
          "category": "literal",
          "origin": "literal in caller"
        }
      ]
    },
    {
      "id": "app.retrieval.service:KnowledgeRetrievalService._retrieve_once->app.retrieval.access:filter_authorized_documents:118",
      "source": "app.retrieval.service:KnowledgeRetrievalService._retrieve_once",
      "target": "app.retrieval.access:filter_authorized_documents",
      "line": 118,
      "args": [
        {
          "parameter": "auth_context",
          "expression": "auth_context",
          "category": "local",
          "origin": "local value: auth_context"
        },
        {
          "parameter": "documents",
          "expression": "ranked_documents",
          "category": "local",
          "origin": "local value: ranked_documents"
        }
      ]
    },
    {
      "id": "app.retrieval.service:KnowledgeRetrievalService._retrieve_once->app.latency:Span.set_attribute:123",
      "source": "app.retrieval.service:KnowledgeRetrievalService._retrieve_once",
      "target": "app.latency:Span.set_attribute",
      "line": 123,
      "args": [
        {
          "parameter": "key",
          "expression": "\"retrieved_chunk_count\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "value",
          "expression": "len(authorized_documents[: request.top_k])",
          "category": "computed",
          "origin": "result of len()"
        }
      ]
    },
    {
      "id": "app.retrieval.service:KnowledgeRetrievalService._retrieve_once->app.latency:latency_span:130",
      "source": "app.retrieval.service:KnowledgeRetrievalService._retrieve_once",
      "target": "app.latency:latency_span",
      "line": 130,
      "args": [
        {
          "parameter": "name",
          "expression": "\"rag.rerank\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "model_name",
          "expression": "self._reranker.model_name",
          "category": "state",
          "origin": "from self._reranker.model_name"
        },
        {
          "parameter": "candidate_count",
          "expression": "len(authorized_documents)",
          "category": "computed",
          "origin": "result of len()"
        }
      ]
    },
    {
      "id": "app.retrieval.service:KnowledgeRetrievalService._retrieve_once->app.latency:Span.set_attribute:136",
      "source": "app.retrieval.service:KnowledgeRetrievalService._retrieve_once",
      "target": "app.latency:Span.set_attribute",
      "line": 136,
      "args": [
        {
          "parameter": "key",
          "expression": "\"hybrid_order\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "value",
          "expression": "[\n                            str(d.metadata.get(\"document_id\"))\n                            for d in authorized_documents\n                        ]",
          "category": "expression",
          "origin": "expression in caller"
        }
      ]
    },
    {
      "id": "app.retrieval.service:KnowledgeRetrievalService._retrieve_once->app.retrieval.rerank:QwenReranker.rerank:144",
      "source": "app.retrieval.service:KnowledgeRetrievalService._retrieve_once",
      "target": "app.retrieval.rerank:QwenReranker.rerank",
      "line": 144,
      "args": [
        {
          "parameter": "query",
          "expression": "request.query",
          "category": "context",
          "origin": "from request.query"
        },
        {
          "parameter": "documents",
          "expression": "authorized_documents",
          "category": "local",
          "origin": "local value: authorized_documents"
        }
      ]
    },
    {
      "id": "app.retrieval.service:KnowledgeRetrievalService._retrieve_once->app.latency:Span.set_attribute:154",
      "source": "app.retrieval.service:KnowledgeRetrievalService._retrieve_once",
      "target": "app.latency:Span.set_attribute",
      "line": 154,
      "args": [
        {
          "parameter": "key",
          "expression": "\"rerank_failed\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "value",
          "expression": "True",
          "category": "literal",
          "origin": "literal in caller"
        }
      ]
    },
    {
      "id": "app.retrieval.service:KnowledgeRetrievalService._retrieve_once->app.latency:Span.set_attribute:155",
      "source": "app.retrieval.service:KnowledgeRetrievalService._retrieve_once",
      "target": "app.latency:Span.set_attribute",
      "line": 155,
      "args": [
        {
          "parameter": "key",
          "expression": "\"error_type\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "value",
          "expression": "type(exc).__name__",
          "category": "state",
          "origin": "from type().__name__"
        }
      ]
    },
    {
      "id": "app.retrieval.service:KnowledgeRetrievalService._retrieve_once->app.latency:Span.set_attribute:158",
      "source": "app.retrieval.service:KnowledgeRetrievalService._retrieve_once",
      "target": "app.latency:Span.set_attribute",
      "line": 158,
      "args": [
        {
          "parameter": "key",
          "expression": "\"rerank_failed\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "value",
          "expression": "False",
          "category": "literal",
          "origin": "literal in caller"
        }
      ]
    },
    {
      "id": "app.retrieval.service:KnowledgeRetrievalService._retrieve_once->app.latency:Span.set_attribute:159",
      "source": "app.retrieval.service:KnowledgeRetrievalService._retrieve_once",
      "target": "app.latency:Span.set_attribute",
      "line": 159,
      "args": [
        {
          "parameter": "key",
          "expression": "\"device\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "value",
          "expression": "self._reranker.device",
          "category": "state",
          "origin": "from self._reranker.device"
        }
      ]
    },
    {
      "id": "app.retrieval.service:KnowledgeRetrievalService._retrieve_once->app.latency:Span.set_attribute:160",
      "source": "app.retrieval.service:KnowledgeRetrievalService._retrieve_once",
      "target": "app.latency:Span.set_attribute",
      "line": 160,
      "args": [
        {
          "parameter": "key",
          "expression": "\"reranked_order\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "value",
          "expression": "[\n                                str(d.metadata.get(\"document_id\"))\n                                for d in authorized_documents\n                            ]",
          "category": "expression",
          "origin": "expression in caller"
        }
      ]
    },
    {
      "id": "app.retrieval.service:KnowledgeRetrievalService._retrieve_once->app.latency:Span.set_attribute:167",
      "source": "app.retrieval.service:KnowledgeRetrievalService._retrieve_once",
      "target": "app.latency:Span.set_attribute",
      "line": 167,
      "args": [
        {
          "parameter": "key",
          "expression": "\"selected_documents\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "value",
          "expression": "[\n                                str(d.metadata.get(\"document_id\"))\n                                for d in authorized_documents[: request.top_k]\n                            ]",
          "category": "derived",
          "origin": "derived from request"
        }
      ]
    },
    {
      "id": "app.retrieval.service:KnowledgeRetrievalService._retrieve_once->app.retrieval.access:filter_authorized_documents:175",
      "source": "app.retrieval.service:KnowledgeRetrievalService._retrieve_once",
      "target": "app.retrieval.access:filter_authorized_documents",
      "line": 175,
      "args": [
        {
          "parameter": "auth_context",
          "expression": "auth_context",
          "category": "local",
          "origin": "local value: auth_context"
        },
        {
          "parameter": "documents",
          "expression": "authorized_documents",
          "category": "local",
          "origin": "local value: authorized_documents"
        }
      ]
    },
    {
      "id": "app.retrieval.service:KnowledgeRetrievalService._retrieve_comparison->app.retrieval.service:KnowledgeRetrievalService._retrieve_once:201",
      "source": "app.retrieval.service:KnowledgeRetrievalService._retrieve_comparison",
      "target": "app.retrieval.service:KnowledgeRetrievalService._retrieve_once",
      "line": 201,
      "args": [
        {
          "parameter": "request",
          "expression": "request",
          "category": "forwarded",
          "origin": "caller parameter: request"
        },
        {
          "parameter": "output_limit",
          "expression": "request.candidate_limit",
          "category": "context",
          "origin": "from request.candidate_limit"
        }
      ]
    },
    {
      "id": "app.retrieval.service:KnowledgeRetrievalService._retrieve_comparison->app.retrieval.service:KnowledgeRetrievalService._is_discovery_entity:205",
      "source": "app.retrieval.service:KnowledgeRetrievalService._retrieve_comparison",
      "target": "app.retrieval.service:KnowledgeRetrievalService._is_discovery_entity",
      "line": 205,
      "args": [
        {
          "parameter": "document",
          "expression": "doc",
          "category": "local",
          "origin": "local value: doc"
        }
      ]
    },
    {
      "id": "app.retrieval.service:KnowledgeRetrievalService._retrieve_comparison->app.retrieval.service:_slug:215",
      "source": "app.retrieval.service:KnowledgeRetrievalService._retrieve_comparison",
      "target": "app.retrieval.service:_slug",
      "line": 215,
      "args": [
        {
          "parameter": "value",
          "expression": "entity",
          "category": "local",
          "origin": "local value: entity"
        }
      ]
    },
    {
      "id": "app.retrieval.service:KnowledgeRetrievalService._retrieve_comparison->app.retrieval.service:_merge_hints:216",
      "source": "app.retrieval.service:KnowledgeRetrievalService._retrieve_comparison",
      "target": "app.retrieval.service:_merge_hints",
      "line": 216,
      "args": [
        {
          "parameter": "hints",
          "expression": "request.metadata_hints",
          "category": "context",
          "origin": "from request.metadata_hints"
        },
        {
          "parameter": "entity_ids",
          "expression": "(entity_id,)",
          "category": "constructed",
          "origin": "constructed in caller"
        },
        {
          "parameter": "document_roles",
          "expression": "(KnowledgeDocumentRole.CANONICAL_PROFILE,)",
          "category": "constructed",
          "origin": "constructed in caller"
        }
      ]
    },
    {
      "id": "app.retrieval.service:KnowledgeRetrievalService._retrieve_comparison->app.retrieval.service:KnowledgeRetrievalService._retrieve_once:233",
      "source": "app.retrieval.service:KnowledgeRetrievalService._retrieve_comparison",
      "target": "app.retrieval.service:KnowledgeRetrievalService._retrieve_once",
      "line": 233,
      "args": [
        {
          "parameter": "request",
          "expression": "profile_request",
          "category": "local",
          "origin": "local value: profile_request"
        }
      ]
    },
    {
      "id": "app.retrieval.service:KnowledgeRetrievalService._retrieve_comparison->app.retrieval.service:KnowledgeRetrievalService._is_profile:235",
      "source": "app.retrieval.service:KnowledgeRetrievalService._retrieve_comparison",
      "target": "app.retrieval.service:KnowledgeRetrievalService._is_profile",
      "line": 235,
      "args": [
        {
          "parameter": "document",
          "expression": "doc",
          "category": "local",
          "origin": "local value: doc"
        },
        {
          "parameter": "entity_id",
          "expression": "entity_id",
          "category": "local",
          "origin": "local value: entity_id"
        }
      ]
    },
    {
      "id": "app.retrieval.service:KnowledgeRetrievalService._retrieve_comparison->app.retrieval.service:_append_unique:236",
      "source": "app.retrieval.service:KnowledgeRetrievalService._retrieve_comparison",
      "target": "app.retrieval.service:_append_unique",
      "line": 236,
      "args": [
        {
          "parameter": "target",
          "expression": "evidence",
          "category": "local",
          "origin": "local value: evidence"
        },
        {
          "parameter": "seen",
          "expression": "seen",
          "category": "local",
          "origin": "local value: seen"
        },
        {
          "parameter": "documents",
          "expression": "canonical[:1]",
          "category": "expression",
          "origin": "expression in caller"
        }
      ]
    },
    {
      "id": "app.retrieval.service:KnowledgeRetrievalService._retrieve_comparison->app.retrieval.service:_slug:238",
      "source": "app.retrieval.service:KnowledgeRetrievalService._retrieve_comparison",
      "target": "app.retrieval.service:_slug",
      "line": 238,
      "args": [
        {
          "parameter": "value",
          "expression": "criterion",
          "category": "local",
          "origin": "local value: criterion"
        }
      ]
    },
    {
      "id": "app.retrieval.service:KnowledgeRetrievalService._retrieve_comparison->app.retrieval.service:_slug:240",
      "source": "app.retrieval.service:KnowledgeRetrievalService._retrieve_comparison",
      "target": "app.retrieval.service:_slug",
      "line": 240,
      "args": [
        {
          "parameter": "value",
          "expression": "entity",
          "category": "local",
          "origin": "local value: entity"
        }
      ]
    },
    {
      "id": "app.retrieval.service:KnowledgeRetrievalService._retrieve_comparison->app.retrieval.service:KnowledgeRetrievalService._cell_has_evidence:241",
      "source": "app.retrieval.service:KnowledgeRetrievalService._retrieve_comparison",
      "target": "app.retrieval.service:KnowledgeRetrievalService._cell_has_evidence",
      "line": 241,
      "args": [
        {
          "parameter": "document",
          "expression": "doc",
          "category": "local",
          "origin": "local value: doc"
        },
        {
          "parameter": "entity_id",
          "expression": "entity_id",
          "category": "local",
          "origin": "local value: entity_id"
        },
        {
          "parameter": "criterion_id",
          "expression": "criterion_id",
          "category": "local",
          "origin": "local value: criterion_id"
        }
      ]
    },
    {
      "id": "app.retrieval.service:KnowledgeRetrievalService._retrieve_comparison->app.retrieval.service:_merge_hints:245",
      "source": "app.retrieval.service:KnowledgeRetrievalService._retrieve_comparison",
      "target": "app.retrieval.service:_merge_hints",
      "line": 245,
      "args": [
        {
          "parameter": "hints",
          "expression": "request.metadata_hints",
          "category": "context",
          "origin": "from request.metadata_hints"
        },
        {
          "parameter": "entity_ids",
          "expression": "(entity_id,)",
          "category": "constructed",
          "origin": "constructed in caller"
        },
        {
          "parameter": "policy_types",
          "expression": "(criterion_id,)",
          "category": "constructed",
          "origin": "constructed in caller"
        }
      ]
    },
    {
      "id": "app.retrieval.service:KnowledgeRetrievalService._retrieve_comparison->app.retrieval.service:KnowledgeRetrievalService._retrieve_once:260",
      "source": "app.retrieval.service:KnowledgeRetrievalService._retrieve_comparison",
      "target": "app.retrieval.service:KnowledgeRetrievalService._retrieve_once",
      "line": 260,
      "args": [
        {
          "parameter": "request",
          "expression": "criterion_request",
          "category": "local",
          "origin": "local value: criterion_request"
        }
      ]
    },
    {
      "id": "app.retrieval.service:KnowledgeRetrievalService._retrieve_comparison->app.retrieval.service:_append_unique:262",
      "source": "app.retrieval.service:KnowledgeRetrievalService._retrieve_comparison",
      "target": "app.retrieval.service:_append_unique",
      "line": 262,
      "args": [
        {
          "parameter": "target",
          "expression": "evidence",
          "category": "local",
          "origin": "local value: evidence"
        },
        {
          "parameter": "seen",
          "expression": "seen",
          "category": "local",
          "origin": "local value: seen"
        },
        {
          "parameter": "documents",
          "expression": "documents",
          "category": "local",
          "origin": "local value: documents"
        }
      ]
    },
    {
      "id": "app.retrieval.service:KnowledgeRetrievalService._retrieve_comparison->app.retrieval.service:_supports_cell:269",
      "source": "app.retrieval.service:KnowledgeRetrievalService._retrieve_comparison",
      "target": "app.retrieval.service:_supports_cell",
      "line": 269,
      "args": [
        {
          "parameter": "document",
          "expression": "doc",
          "category": "local",
          "origin": "local value: doc"
        },
        {
          "parameter": "entity_id",
          "expression": "_slug(entity)",
          "category": "computed",
          "origin": "result of _slug()"
        },
        {
          "parameter": "criterion_id",
          "expression": "_slug(criterion)",
          "category": "computed",
          "origin": "result of _slug()"
        }
      ]
    },
    {
      "id": "app.retrieval.service:KnowledgeRetrievalService._retrieve_comparison->app.retrieval.service:_slug:269",
      "source": "app.retrieval.service:KnowledgeRetrievalService._retrieve_comparison",
      "target": "app.retrieval.service:_slug",
      "line": 269,
      "args": [
        {
          "parameter": "value",
          "expression": "entity",
          "category": "local",
          "origin": "local value: entity"
        }
      ]
    },
    {
      "id": "app.retrieval.service:KnowledgeRetrievalService._retrieve_comparison->app.retrieval.service:_slug:269",
      "source": "app.retrieval.service:KnowledgeRetrievalService._retrieve_comparison",
      "target": "app.retrieval.service:_slug",
      "line": 269,
      "args": [
        {
          "parameter": "value",
          "expression": "criterion",
          "category": "local",
          "origin": "local value: criterion"
        }
      ]
    },
    {
      "id": "app.retrieval.service:KnowledgeRetrievalService._retrieve_comparison->app.retrieval.service:_supports_cell:277",
      "source": "app.retrieval.service:KnowledgeRetrievalService._retrieve_comparison",
      "target": "app.retrieval.service:_supports_cell",
      "line": 277,
      "args": [
        {
          "parameter": "document",
          "expression": "document",
          "category": "local",
          "origin": "local value: document"
        },
        {
          "parameter": "entity_id",
          "expression": "str(document.metadata.get(\"entity_id\"))",
          "category": "computed",
          "origin": "result of str()"
        },
        {
          "parameter": "criterion_id",
          "expression": "_slug(criterion)",
          "category": "computed",
          "origin": "result of _slug()"
        }
      ]
    },
    {
      "id": "app.retrieval.service:KnowledgeRetrievalService._retrieve_comparison->app.retrieval.service:_slug:277",
      "source": "app.retrieval.service:KnowledgeRetrievalService._retrieve_comparison",
      "target": "app.retrieval.service:_slug",
      "line": 277,
      "args": [
        {
          "parameter": "value",
          "expression": "criterion",
          "category": "local",
          "origin": "local value: criterion"
        }
      ]
    },
    {
      "id": "app.retrieval.service:KnowledgeRetrievalService._cell_has_evidence->app.retrieval.service:_supports_cell:301",
      "source": "app.retrieval.service:KnowledgeRetrievalService._cell_has_evidence",
      "target": "app.retrieval.service:_supports_cell",
      "line": 301,
      "args": [
        {
          "parameter": "document",
          "expression": "document",
          "category": "forwarded",
          "origin": "caller parameter: document"
        },
        {
          "parameter": "entity_id",
          "expression": "entity_id",
          "category": "forwarded",
          "origin": "caller parameter: entity_id"
        },
        {
          "parameter": "criterion_id",
          "expression": "criterion_id",
          "category": "forwarded",
          "origin": "caller parameter: criterion_id"
        }
      ]
    },
    {
      "id": "app.tools.gateway:ToolExecutionGateway.prepare->app.latency:latency_span:60",
      "source": "app.tools.gateway:ToolExecutionGateway.prepare",
      "target": "app.latency:latency_span",
      "line": 60,
      "args": [
        {
          "parameter": "name",
          "expression": "\"tool.gateway_validation\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "tool_name",
          "expression": "tool_name",
          "category": "forwarded",
          "origin": "caller parameter: tool_name"
        }
      ]
    },
    {
      "id": "app.tools.gateway:ToolExecutionGateway.prepare->app.schemas.security:AuthContext.scope_for_tool:65",
      "source": "app.tools.gateway:ToolExecutionGateway.prepare",
      "target": "app.schemas.security:AuthContext.scope_for_tool",
      "line": 65,
      "args": [
        {
          "parameter": "tool_name",
          "expression": "tool_name",
          "category": "forwarded",
          "origin": "caller parameter: tool_name"
        }
      ]
    },
    {
      "id": "app.tools.gateway:ToolExecutionGateway.prepare->app.latency:latency_span:87",
      "source": "app.tools.gateway:ToolExecutionGateway.prepare",
      "target": "app.latency:latency_span",
      "line": 87,
      "args": [
        {
          "parameter": "name",
          "expression": "\"tool.ownership_validation\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "tool_name",
          "expression": "tool_name",
          "category": "forwarded",
          "origin": "caller parameter: tool_name"
        }
      ]
    },
    {
      "id": "app.tools.gateway:ToolExecutionGateway.execute->app.tools.gateway:ToolExecutionGateway.prepare:122",
      "source": "app.tools.gateway:ToolExecutionGateway.execute",
      "target": "app.tools.gateway:ToolExecutionGateway.prepare",
      "line": 122,
      "args": [
        {
          "parameter": "auth_context",
          "expression": "auth_context",
          "category": "forwarded",
          "origin": "caller parameter: auth_context"
        },
        {
          "parameter": "tool_name",
          "expression": "tool_name",
          "category": "forwarded",
          "origin": "caller parameter: tool_name"
        },
        {
          "parameter": "arguments",
          "expression": "arguments",
          "category": "forwarded",
          "origin": "caller parameter: arguments"
        }
      ]
    },
    {
      "id": "app.tools.gateway:ToolExecutionGateway.execute->app.tools.tau:_tau_handler.handler:123",
      "source": "app.tools.gateway:ToolExecutionGateway.execute",
      "target": "app.tools.tau:_tau_handler.handler",
      "line": 123,
      "args": [
        {
          "parameter": "execution_context",
          "expression": "ToolExecutionContext(\n                auth_context=auth_context,\n                access_scope=auth_context.scope_for_tool(tool_name),\n            )",
          "category": "computed",
          "origin": "result of ToolExecutionContext()"
        },
        {
          "parameter": "**kwargs",
          "expression": "normalized_arguments",
          "category": "local",
          "origin": "local value: normalized_arguments"
        }
      ]
    },
    {
      "id": "app.tools.gateway:ToolExecutionGateway.execute->app.schemas.security:AuthContext.scope_for_tool:126",
      "source": "app.tools.gateway:ToolExecutionGateway.execute",
      "target": "app.schemas.security:AuthContext.scope_for_tool",
      "line": 126,
      "args": [
        {
          "parameter": "tool_name",
          "expression": "tool_name",
          "category": "forwarded",
          "origin": "caller parameter: tool_name"
        }
      ]
    },
    {
      "id": "app.tools.tau:build_tau_tool_gateway->app.tools.tau:_tau_handler:85",
      "source": "app.tools.tau:build_tau_tool_gateway",
      "target": "app.tools.tau:_tau_handler",
      "line": 85,
      "args": [
        {
          "parameter": "runtime",
          "expression": "runtime",
          "category": "forwarded",
          "origin": "caller parameter: runtime"
        },
        {
          "parameter": "bound_method",
          "expression": "bound_method",
          "category": "local",
          "origin": "local value: bound_method"
        }
      ]
    },
    {
      "id": "app.tools.tau:build_tau_tool_gateway->app.tools.tau:_TauOwnershipNormalizer.for_schema:91",
      "source": "app.tools.tau:build_tau_tool_gateway",
      "target": "app.tools.tau:_TauOwnershipNormalizer.for_schema",
      "line": 91,
      "args": [
        {
          "parameter": "args_schema",
          "expression": "tau_tool.params",
          "category": "state",
          "origin": "from tau_tool.params"
        }
      ]
    },
    {
      "id": "app.tools.tau:_tau_handler.handler->app.latency:latency_span:150",
      "source": "app.tools.tau:_tau_handler.handler",
      "target": "app.latency:latency_span",
      "line": 150,
      "args": [
        {
          "parameter": "name",
          "expression": "\"banking.lock_wait\"",
          "category": "literal",
          "origin": "literal in caller"
        }
      ]
    },
    {
      "id": "app.tools.tau:_tau_handler.handler->app.latency:latency_span:153",
      "source": "app.tools.tau:_tau_handler.handler",
      "target": "app.latency:latency_span",
      "line": 153,
      "args": [
        {
          "parameter": "name",
          "expression": "\"banking.handler\"",
          "category": "literal",
          "origin": "literal in caller"
        }
      ]
    },
    {
      "id": "app.tools.tau:_TauOwnershipNormalizer._owner_for->app.tools.tau:_TauOwnershipNormalizer._record_owner:203",
      "source": "app.tools.tau:_TauOwnershipNormalizer._owner_for",
      "target": "app.tools.tau:_TauOwnershipNormalizer._record_owner",
      "line": 203,
      "args": [
        {
          "parameter": "table_name",
          "expression": "\"credit_card_accounts\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "identifier",
          "expression": "identifier",
          "category": "forwarded",
          "origin": "caller parameter: identifier"
        }
      ]
    },
    {
      "id": "app.tools.tau:_TauOwnershipNormalizer._owner_for->app.tools.tau:_TauOwnershipNormalizer._record_owner:210",
      "source": "app.tools.tau:_TauOwnershipNormalizer._owner_for",
      "target": "app.tools.tau:_TauOwnershipNormalizer._record_owner",
      "line": 210,
      "args": [
        {
          "parameter": "table_name",
          "expression": "\"accounts\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "identifier",
          "expression": "identifier",
          "category": "forwarded",
          "origin": "caller parameter: identifier"
        }
      ]
    },
    {
      "id": "app.tools.tau:_TauOwnershipNormalizer._owner_for->app.tools.tau:_TauOwnershipNormalizer._record_owner:212",
      "source": "app.tools.tau:_TauOwnershipNormalizer._owner_for",
      "target": "app.tools.tau:_TauOwnershipNormalizer._record_owner",
      "line": 212,
      "args": [
        {
          "parameter": "table_name",
          "expression": "\"debit_cards\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "identifier",
          "expression": "identifier",
          "category": "forwarded",
          "origin": "caller parameter: identifier"
        }
      ]
    },
    {
      "id": "app.tools.tau:_TauOwnershipNormalizer._owner_for->app.tools.tau:_TauOwnershipNormalizer._record_owner:214",
      "source": "app.tools.tau:_TauOwnershipNormalizer._owner_for",
      "target": "app.tools.tau:_TauOwnershipNormalizer._record_owner",
      "line": 214,
      "args": [
        {
          "parameter": "table_name",
          "expression": "\"credit_card_transaction_history\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "identifier",
          "expression": "identifier",
          "category": "forwarded",
          "origin": "caller parameter: identifier"
        }
      ]
    },
    {
      "id": "app.tools.tau:_TauOwnershipNormalizer._owner_for->app.tools.tau:_TauOwnershipNormalizer._record:220",
      "source": "app.tools.tau:_TauOwnershipNormalizer._owner_for",
      "target": "app.tools.tau:_TauOwnershipNormalizer._record",
      "line": 220,
      "args": [
        {
          "parameter": "table_name",
          "expression": "\"bank_account_transaction_history\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "identifier",
          "expression": "identifier",
          "category": "forwarded",
          "origin": "caller parameter: identifier"
        }
      ]
    },
    {
      "id": "app.tools.tau:_TauOwnershipNormalizer._owner_for->app.tools.tau:_TauOwnershipNormalizer._record_owner:225",
      "source": "app.tools.tau:_TauOwnershipNormalizer._owner_for",
      "target": "app.tools.tau:_TauOwnershipNormalizer._record_owner",
      "line": 225,
      "args": [
        {
          "parameter": "table_name",
          "expression": "\"accounts\"",
          "category": "literal",
          "origin": "literal in caller"
        },
        {
          "parameter": "identifier",
          "expression": "account_id",
          "category": "local",
          "origin": "local value: account_id"
        }
      ]
    },
    {
      "id": "app.tools.tau:_TauOwnershipNormalizer._record_owner->app.tools.tau:_TauOwnershipNormalizer._record:232",
      "source": "app.tools.tau:_TauOwnershipNormalizer._record_owner",
      "target": "app.tools.tau:_TauOwnershipNormalizer._record",
      "line": 232,
      "args": [
        {
          "parameter": "table_name",
          "expression": "table_name",
          "category": "forwarded",
          "origin": "caller parameter: table_name"
        },
        {
          "parameter": "identifier",
          "expression": "identifier",
          "category": "forwarded",
          "origin": "caller parameter: identifier"
        }
      ]
    },
    {
      "id": "app.tools.tau:_TauOwnershipNormalizer.for_schema.normalize->app.tools.tau:_TauOwnershipNormalizer._owner_for:190",
      "source": "app.tools.tau:_TauOwnershipNormalizer.for_schema.normalize",
      "target": "app.tools.tau:_TauOwnershipNormalizer._owner_for",
      "line": 190,
      "args": [
        {
          "parameter": "field_name",
          "expression": "field_name",
          "category": "local",
          "origin": "local value: field_name"
        },
        {
          "parameter": "identifier",
          "expression": "identifier",
          "category": "local",
          "origin": "local value: identifier"
        }
      ]
    }
  ],
  "signals": [
    {
      "kind": "repeated-call",
      "source": "app.retrieval.service:KnowledgeRetrievalService._retrieve_once",
      "target": "app.latency:Span.set_attribute",
      "count": 8,
      "title": "_retrieve_once calls set_attribute 8×",
      "detail": "Review whether the result can be computed once and reused within the caller."
    },
    {
      "kind": "repeated-call",
      "source": "app.retrieval.hybrid:HybridKnowledgeStore.search",
      "target": "app.latency:Span.set_attribute",
      "count": 6,
      "title": "search calls set_attribute 6×",
      "detail": "Review whether the result can be computed once and reused within the caller."
    },
    {
      "kind": "repeated-call",
      "source": "app.retrieval.service:KnowledgeRetrievalService._retrieve_comparison",
      "target": "app.retrieval.service:_slug",
      "count": 6,
      "title": "_retrieve_comparison calls _slug 6×",
      "detail": "Review whether the result can be computed once and reused within the caller."
    },
    {
      "kind": "repeated-call",
      "source": "app.adapters.ingestion:_suggest_hierarchy",
      "target": "app.adapters.ingestion:_normalized_slug",
      "count": 5,
      "title": "_suggest_hierarchy calls _normalized_slug 5×",
      "detail": "Review whether the result can be computed once and reused within the caller."
    },
    {
      "kind": "repeated-call",
      "source": "app.agent.model_node:CallModelNode.__call__",
      "target": "app.latency:Span.set_attribute",
      "count": 5,
      "title": "__call__ calls set_attribute 5×",
      "detail": "Review whether the result can be computed once and reused within the caller."
    },
    {
      "kind": "repeated-call",
      "source": "app.agent.model_routing:RouteTaskNode.__call__",
      "target": "app.agent.model_routing:RouteTaskNode._decision",
      "count": 5,
      "title": "__call__ calls _decision 5×",
      "detail": "Review whether the result can be computed once and reused within the caller."
    },
    {
      "kind": "repeated-call",
      "source": "app.tools.tau:_TauOwnershipNormalizer._owner_for",
      "target": "app.tools.tau:_TauOwnershipNormalizer._record_owner",
      "count": 5,
      "title": "_owner_for calls _record_owner 5×",
      "detail": "Review whether the result can be computed once and reused within the caller."
    },
    {
      "kind": "repeated-call",
      "source": "app.agent.guardrail:ModelScopeGuard.evaluate",
      "target": "app.latency:Span.set_attribute",
      "count": 4,
      "title": "evaluate calls set_attribute 4×",
      "detail": "Review whether the result can be computed once and reused within the caller."
    },
    {
      "kind": "repeated-call",
      "source": "app.agent.service:AgentService._run",
      "target": "app.latency:Span.set_attribute",
      "count": 4,
      "title": "_run calls set_attribute 4×",
      "detail": "Review whether the result can be computed once and reused within the caller."
    },
    {
      "kind": "repeated-call",
      "source": "app.agent.tool_node:ExecuteToolsNode.__call__",
      "target": "app.latency:Span.set_attribute",
      "count": 4,
      "title": "__call__ calls set_attribute 4×",
      "detail": "Review whether the result can be computed once and reused within the caller."
    },
    {
      "kind": "repeated-call",
      "source": "app.evaluation.runner:run_scenario",
      "target": "app.evaluation.runner:run_scenario.snapshot",
      "count": 4,
      "title": "run_scenario calls snapshot 4×",
      "detail": "Review whether the result can be computed once and reused within the caller."
    },
    {
      "kind": "repeated-call",
      "source": "app.agent.model_node:CallModelNode.__call__",
      "target": "app.agent.model_routing:escalate_route",
      "count": 3,
      "title": "__call__ calls escalate_route 3×",
      "detail": "Review whether the result can be computed once and reused within the caller."
    },
    {
      "kind": "repeated-call",
      "source": "app.evaluation.reporting:json_value",
      "target": "app.evaluation.reporting:json_value",
      "count": 3,
      "title": "json_value calls json_value 3×",
      "detail": "Review whether the result can be computed once and reused within the caller."
    },
    {
      "kind": "repeated-call",
      "source": "app.evaluation.scoring:score_scenario",
      "target": "app.evaluation.scoring:_actions_pass",
      "count": 3,
      "title": "score_scenario calls _actions_pass 3×",
      "detail": "Review whether the result can be computed once and reused within the caller."
    },
    {
      "kind": "repeated-call",
      "source": "app.llm.routing:build_routing_models",
      "target": "app.llm.routing:build_routing_models.make",
      "count": 3,
      "title": "build_routing_models calls make 3×",
      "detail": "Review whether the result can be computed once and reused within the caller."
    },
    {
      "kind": "repeated-call",
      "source": "app.retrieval.chain:build_authorized_retrieval_chain.retrieve_and_format",
      "target": "app.retrieval.service:_slug",
      "count": 3,
      "title": "retrieve_and_format calls _slug 3×",
      "detail": "Review whether the result can be computed once and reused within the caller."
    },
    {
      "kind": "repeated-call",
      "source": "app.retrieval.chunking:StructureAwareChunker._pack_blocks",
      "target": "app.retrieval.chunking:StructureAwareChunker._tokens_for_span",
      "count": 3,
      "title": "_pack_blocks calls _tokens_for_span 3×",
      "detail": "Review whether the result can be computed once and reused within the caller."
    },
    {
      "kind": "repeated-call",
      "source": "app.retrieval.chunking:StructureAwareChunker._split_oversized_block",
      "target": "app.retrieval.chunking:StructureAwareChunker._tokens_for_span",
      "count": 3,
      "title": "_split_oversized_block calls _tokens_for_span 3×",
      "detail": "Review whether the result can be computed once and reused within the caller."
    },
    {
      "kind": "repeated-call",
      "source": "app.retrieval.service:KnowledgeRetrievalService._retrieve_comparison",
      "target": "app.retrieval.service:KnowledgeRetrievalService._retrieve_once",
      "count": 3,
      "title": "_retrieve_comparison calls _retrieve_once 3×",
      "detail": "Review whether the result can be computed once and reused within the caller."
    },
    {
      "kind": "repeated-call",
      "source": "app.agent.guardrail:_guard_payload",
      "target": "app.agent.guardrail:_bounded",
      "count": 2,
      "title": "_guard_payload calls _bounded 2×",
      "detail": "Review whether the result can be computed once and reused within the caller."
    },
    {
      "kind": "repeated-call",
      "source": "app.agent.model_node:CallModelNode.__call__",
      "target": "app.latency:latency_span",
      "count": 2,
      "title": "__call__ calls latency_span 2×",
      "detail": "Review whether the result can be computed once and reused within the caller."
    },
    {
      "kind": "repeated-call",
      "source": "app.agent.model_routing:RouteTaskNode.__call__",
      "target": "app.latency:model_latency_attributes",
      "count": 2,
      "title": "__call__ calls model_latency_attributes 2×",
      "detail": "Review whether the result can be computed once and reused within the caller."
    },
    {
      "kind": "repeated-call",
      "source": "app.agent.model_routing:RouteTaskNode.__call__",
      "target": "app.agent.model_routing:RouteTaskNode._usage",
      "count": 2,
      "title": "__call__ calls _usage 2×",
      "detail": "Review whether the result can be computed once and reused within the caller."
    },
    {
      "kind": "repeated-call",
      "source": "app.agent.routing:ModelResponseRouter.__call__",
      "target": "app.agent.tool_node:requested_calls",
      "count": 2,
      "title": "__call__ calls requested_calls 2×",
      "detail": "Review whether the result can be computed once and reused within the caller."
    },
    {
      "kind": "repeated-call",
      "source": "app.agent.service:AgentService._run",
      "target": "app.latency:latency_span",
      "count": 2,
      "title": "_run calls latency_span 2×",
      "detail": "Review whether the result can be computed once and reused within the caller."
    },
    {
      "kind": "repeated-call",
      "source": "app.authentication:get_chat_auth_context",
      "target": "app.authentication:_unauthorized",
      "count": 2,
      "title": "get_chat_auth_context calls _unauthorized 2×",
      "detail": "Review whether the result can be computed once and reused within the caller."
    },
    {
      "kind": "repeated-call",
      "source": "app.bootstrap:create_lifespan.lifespan",
      "target": "app.llm.factory:create_chat_model",
      "count": 2,
      "title": "lifespan calls create_chat_model 2×",
      "detail": "Review whether the result can be computed once and reused within the caller."
    },
    {
      "kind": "repeated-call",
      "source": "app.evaluation.scoring:_action_matches",
      "target": "app.evaluation.scoring:_normalized_argument",
      "count": 2,
      "title": "_action_matches calls _normalized_argument 2×",
      "detail": "Review whether the result can be computed once and reused within the caller."
    },
    {
      "kind": "repeated-call",
      "source": "app.evaluation.scoring:score_scenario",
      "target": "app.evaluation.scoring:state_differences",
      "count": 2,
      "title": "score_scenario calls state_differences 2×",
      "detail": "Review whether the result can be computed once and reused within the caller."
    },
    {
      "kind": "repeated-call",
      "source": "app.evaluation.scoring:score_scenario",
      "target": "app.evaluation.runtime:normalized_database_state",
      "count": 2,
      "title": "score_scenario calls normalized_database_state 2×",
      "detail": "Review whether the result can be computed once and reused within the caller."
    },
    {
      "kind": "repeated-call",
      "source": "app.evaluation.scoring:score_scenario",
      "target": "app.evaluation.customer:business_action",
      "count": 2,
      "title": "score_scenario calls business_action 2×",
      "detail": "Review whether the result can be computed once and reused within the caller."
    },
    {
      "kind": "repeated-call",
      "source": "app.evaluation.scoring:score_scenario",
      "target": "app.evaluation.scoring:_combine",
      "count": 2,
      "title": "score_scenario calls _combine 2×",
      "detail": "Review whether the result can be computed once and reused within the caller."
    },
    {
      "kind": "repeated-call",
      "source": "app.llm.langchain:LangChainChatAdapter.invoke_structured",
      "target": "app.llm.langchain:_usage",
      "count": 2,
      "title": "invoke_structured calls _usage 2×",
      "detail": "Review whether the result can be computed once and reused within the caller."
    },
    {
      "kind": "repeated-call",
      "source": "app.llm.langchain:LangChainChatAdapter.invoke_structured",
      "target": "app.llm.langchain:LangChainChatAdapter._response_metadata",
      "count": 2,
      "title": "invoke_structured calls _response_metadata 2×",
      "detail": "Review whether the result can be computed once and reused within the caller."
    },
    {
      "kind": "repeated-call",
      "source": "app.retrieval.chunking:SentenceChunker._fit_sentence",
      "target": "app.retrieval.chunking:SentenceChunker._embedding_tokens",
      "count": 2,
      "title": "_fit_sentence calls _embedding_tokens 2×",
      "detail": "Review whether the result can be computed once and reused within the caller."
    },
    {
      "kind": "repeated-call",
      "source": "app.retrieval.chunking:StructureAwareChunker._block_spans",
      "target": "app.retrieval.chunking:StructureAwareChunker._trim_span",
      "count": 2,
      "title": "_block_spans calls _trim_span 2×",
      "detail": "Review whether the result can be computed once and reused within the caller."
    },
    {
      "kind": "repeated-call",
      "source": "app.retrieval.chunking:StructureAwareChunker._split_oversized_block",
      "target": "app.retrieval.chunking:StructureAwareChunker._split_raw_tokens",
      "count": 2,
      "title": "_split_oversized_block calls _split_raw_tokens 2×",
      "detail": "Review whether the result can be computed once and reused within the caller."
    },
    {
      "kind": "repeated-call",
      "source": "app.retrieval.hybrid:_rank_exact",
      "target": "app.retrieval.ranking:lexical_tokenize",
      "count": 2,
      "title": "_rank_exact calls lexical_tokenize 2×",
      "detail": "Review whether the result can be computed once and reused within the caller."
    },
    {
      "kind": "repeated-call",
      "source": "app.retrieval.hybrid:HybridKnowledgeStore.search",
      "target": "app.retrieval.ranking:build_bm25_retriever",
      "count": 2,
      "title": "search calls build_bm25_retriever 2×",
      "detail": "Review whether the result can be computed once and reused within the caller."
    },
    {
      "kind": "repeated-call",
      "source": "app.retrieval.hybrid:HybridKnowledgeStore.search",
      "target": "app.retrieval.hybrid:_has_metadata_hints",
      "count": 2,
      "title": "search calls _has_metadata_hints 2×",
      "detail": "Review whether the result can be computed once and reused within the caller."
    },
    {
      "kind": "repeated-call",
      "source": "app.retrieval.hybrid:HybridKnowledgeStore.search",
      "target": "app.retrieval.hybrid:_rank_metadata",
      "count": 2,
      "title": "search calls _rank_metadata 2×",
      "detail": "Review whether the result can be computed once and reused within the caller."
    },
    {
      "kind": "repeated-call",
      "source": "app.retrieval.hybrid:HybridKnowledgeStore.search",
      "target": "app.retrieval.ranking:fuse_rankings",
      "count": 2,
      "title": "search calls fuse_rankings 2×",
      "detail": "Review whether the result can be computed once and reused within the caller."
    },
    {
      "kind": "repeated-call",
      "source": "app.retrieval.hybrid:HybridKnowledgeStore.search",
      "target": "app.retrieval.hybrid:_chunk_id",
      "count": 2,
      "title": "search calls _chunk_id 2×",
      "detail": "Review whether the result can be computed once and reused within the caller."
    },
    {
      "kind": "repeated-call",
      "source": "app.retrieval.pgvector_store:PgVectorKnowledgeStore.search_corpus",
      "target": "app.latency:latency_span",
      "count": 2,
      "title": "search_corpus calls latency_span 2×",
      "detail": "Review whether the result can be computed once and reused within the caller."
    },
    {
      "kind": "repeated-call",
      "source": "app.retrieval.service:KnowledgeRetrievalService._retrieve_once",
      "target": "app.retrieval.service:KnowledgeSearchBackend.search",
      "count": 2,
      "title": "_retrieve_once calls search 2×",
      "detail": "Review whether the result can be computed once and reused within the caller."
    },
    {
      "kind": "repeated-call",
      "source": "app.retrieval.service:KnowledgeRetrievalService._retrieve_once",
      "target": "app.latency:latency_span",
      "count": 2,
      "title": "_retrieve_once calls latency_span 2×",
      "detail": "Review whether the result can be computed once and reused within the caller."
    },
    {
      "kind": "repeated-call",
      "source": "app.retrieval.service:KnowledgeRetrievalService._retrieve_once",
      "target": "app.retrieval.access:filter_authorized_documents",
      "count": 2,
      "title": "_retrieve_once calls filter_authorized_documents 2×",
      "detail": "Review whether the result can be computed once and reused within the caller."
    },
    {
      "kind": "repeated-call",
      "source": "app.retrieval.service:KnowledgeRetrievalService._retrieve_comparison",
      "target": "app.retrieval.service:_merge_hints",
      "count": 2,
      "title": "_retrieve_comparison calls _merge_hints 2×",
      "detail": "Review whether the result can be computed once and reused within the caller."
    },
    {
      "kind": "repeated-call",
      "source": "app.retrieval.service:KnowledgeRetrievalService._retrieve_comparison",
      "target": "app.retrieval.service:_append_unique",
      "count": 2,
      "title": "_retrieve_comparison calls _append_unique 2×",
      "detail": "Review whether the result can be computed once and reused within the caller."
    },
    {
      "kind": "repeated-call",
      "source": "app.retrieval.service:KnowledgeRetrievalService._retrieve_comparison",
      "target": "app.retrieval.service:_supports_cell",
      "count": 2,
      "title": "_retrieve_comparison calls _supports_cell 2×",
      "detail": "Review whether the result can be computed once and reused within the caller."
    },
    {
      "kind": "repeated-call",
      "source": "app.tools.gateway:ToolExecutionGateway.prepare",
      "target": "app.latency:latency_span",
      "count": 2,
      "title": "prepare calls latency_span 2×",
      "detail": "Review whether the result can be computed once and reused within the caller."
    },
    {
      "kind": "repeated-call",
      "source": "app.tools.tau:_tau_handler.handler",
      "target": "app.latency:latency_span",
      "count": 2,
      "title": "handler calls latency_span 2×",
      "detail": "Review whether the result can be computed once and reused within the caller."
    },
    {
      "kind": "similar-body",
      "functions": [
        "app.llm.base:ChatModelAdapter.invoke",
        "app.llm.base:ChatModelAdapter.invoke_structured",
        "app.retrieval.service:KnowledgeSearchBackend.search"
      ],
      "count": 3,
      "title": "3 functions have the same body shape",
      "detail": "Possible extraction or shared helper candidate."
    },
    {
      "kind": "similar-body",
      "functions": [
        "app.schemas.knowledge:KnowledgeMetadata.validate_product_slug",
        "app.schemas.knowledge:KnowledgeMetadataHints.validate_product_hint"
      ],
      "count": 2,
      "title": "2 functions have the same body shape",
      "detail": "Possible extraction or shared helper candidate."
    },
    {
      "kind": "similar-body",
      "functions": [
        "app.schemas.knowledge:KnowledgeMetadata.validate_optional_slug",
        "app.schemas.knowledge:KnowledgeMetadataHints.validate_optional_hint_slug"
      ],
      "count": 2,
      "title": "2 functions have the same body shape",
      "detail": "Possible extraction or shared helper candidate."
    }
  ],
  "hotFunctions": [
    "app.evaluation.runner:run_scenario",
    "app.agent.service:AgentService._run",
    "app.agent.tool_node:ExecuteToolsNode.__call__",
    "app.retrieval.service:KnowledgeRetrievalService._retrieve_comparison",
    "app.retrieval.pgvector_store:PgVectorKnowledgeStore.ensure_schema",
    "app.evaluation.customer:preflight",
    "app.retrieval.hierarchy:build_knowledge_hierarchy",
    "app.retrieval.hybrid:HybridKnowledgeStore.search",
    "app.agent.model_node:CallModelNode.__call__",
    "app.retrieval.rerank:QwenReranker.rerank",
    "app.retrieval.service:KnowledgeRetrievalService._retrieve_once",
    "app.agent.model_routing:RouteTaskNode.__call__"
  ]
};
