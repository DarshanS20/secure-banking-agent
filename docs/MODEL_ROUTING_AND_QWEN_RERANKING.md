# Task routing and Qwen RAG reranking

Implemented October 5, 2026. Routing runs on OpenAI chat models; TAU validation of the routing configuration is still pending.

## Routing

The agent loop has a task-routing node after the scope guard. The classifier (`ROUTING_CLASSIFIER_MODEL`) uses a 2,048-token output allowance. Generation retains the requested 4,096-token allowance. Routine generation uses `ROUTING_CHEAP_MODEL`; substantial planning uses `ROUTING_PRO_MODEL`. They default to `gpt-4.1-mini`, `gpt-4.1` and `gpt-4.1-nano`. Existing tool handlers, authorization, and payment approval gates remain in place.

The classifier returns a Pydantic `TaskAssessment`: task kind, whether planning is required, estimated tool steps, dependent steps, competing constraints, missing inputs, and a short operational reason. The controller selects Pro when planning, dependencies, or competing constraints are identified, or when the estimate exceeds two tool steps. A missing parameter alone does not require Pro.

| Request | Expected route | Basis |
| --- | --- | --- |
| Read one account balance | Flash | Isolated lookup |
| Explain a single card's annual fee | Flash | Policy lookup and explanation |
| Ask for one missing card identifier | Flash | Clarification alone |
| Compare rewards against fees and subscription eligibility | Pro | Competing constraints and evidence synthesis |
| Review disputed charges, close a card, and order a replacement | Pro | Dependent workflow |
| Recover a rejected plan or failed tool call | Pro | Controller-observed failure |

Within a turn, invalid planning output, rejected plans, invalid arguments, tool failures, and empty cheap-model generations escalate to Pro. Escalation does not retry an uncertain banking action or grant permissions. A Pro selection stays in place for the rest of that turn; a new turn receives a fresh assessment unless stored workflow state requires Pro.

Assessment calls consume the same model-call and token budgets as generation. Routing decisions and reasons are recorded in agent audit events and TAU turn artifacts. When only one model call is allowed, the controller selects Pro without consuming that call on assessment. Invalid assessment output selects Pro and retains any reported token cost. Provider failures remain infrastructure errors rather than successful classifications.

These criteria are an initial policy, not a calibrated complexity detector. TAU evaluation must check routing choices, task rewards, latency, tokens, and the share of work sent to each tier. A stronger model cannot compensate for missing evidence or inaccessible policy documents.

## Reranking

The pipeline is authorized hybrid retrieval → top 20 candidates → Qwen3-Reranker-0.6B → final top five chunks. SQL and application ACL checks occur before reranking; returned documents are checked again before formatting. Full chunk content and citations are preserved.

The official model revision is pinned to `e61197ed45024b0ed8a2d74b80b4d909f1255473`. Sentence Transformers 5.7 or newer recognizes Qwen's causal reranker and scores the yes/no logit difference. This is relevance scoring, not a generated chat answer, and the score is not a calibrated correctness probability. A banking retrieval instruction is supplied.

Inference uses batches of two and a 2,048-token input bound. Longer chunks use at most four overlapping windows and retain their best relevance score. The runtime selects CUDA, MPS, or CPU according to availability; access to each cached model instance is serialized. Optional inference failures retain authorized hybrid order and are logged. Model-loading failures surface at startup, so a missing pinned snapshot cannot silently masquerade as enabled reranking.

TAU artifacts record reranking time, candidate IDs, original and reranked ordering, selected IDs, device, and failures. Reranking can improve ordering within the retrieved pool; it cannot recover an absent or unauthorized document. It adds compute and does not establish concurrent-user capacity.

## Configuration

`MODEL_ROUTING_ENABLED` and `RERANKER_ENABLED` are independent switches; both default to false for existing deployments. Model names, thinking levels, candidate count, batching, device, input bound, and window count are configurable in `.env.example`.

The official Qwen snapshot is downloaded under `artifacts/model_cache/`. Runtime model loading is local-only and disables remote model code. For another installation, download the pinned files before enabling reranking:

```python
from huggingface_hub import snapshot_download
snapshot_download(
    "Qwen/Qwen3-Reranker-0.6B",
    revision="e61197ed45024b0ed8a2d74b80b4d909f1255473",
    cache_dir="artifacts/model_cache",
    allow_patterns=["*.json", "*.safetensors", "*.txt", "*.model", "*.jinja"],
)
```

Set `ROUTING_PRO_MODEL` to a stronger model than `ROUTING_CHEAP_MODEL` for the planner tier to matter.

## Validation status

Only the existing TAU evaluator is used. No unit tests, fake-model probes, or custom task evaluations were run for this change. The original TAU fixtures and reference criteria are unchanged. Routing accuracy and task completion remain unverified.

