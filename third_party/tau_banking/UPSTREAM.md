# TAU2 banking source attribution

This directory contains the banking-domain runtime and data extracted from
[Sierra Research's tau2-bench](https://github.com/sierra-research/tau2-bench).

- Upstream release: `v1.0.1`
- Upstream commit: `fc0055dc4e0a316c3f83133267fbd6faaa770992`
- License: MIT; see `LICENSE`

The banking business methods, database models, query helpers, fixture data,
and knowledge documents are preserved from the upstream revision. Imports and
data paths were changed to make the banking
domain self-contained. `core/utils.py` replaces TAU2's generic multi-format
I/O and Pydantic helpers with the JSON-only behavior needed here.

The live application exposes only the eligible `KnowledgeTools` business
methods. `KnowledgeUserTools` and discovery-framework methods remain in the
extracted runtime. Benchmark tasks and prompts are retained locally for
evaluation and golden-state replay, but are excluded from Git. Runtime code,
fixtures, knowledge documents, and the upstream license remain included.
