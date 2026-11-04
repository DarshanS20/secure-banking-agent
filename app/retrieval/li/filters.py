"""Translate the caller's roles into a LlamaIndex metadata filter.

LlamaIndex's Postgres store pastes filter values into SQL text (it does not bind them),
so only identifier-style role names may ever reach a filter.
"""

import re
from collections.abc import Collection

from llama_index.core.vector_stores.types import (
    FilterOperator,
    MetadataFilter,
    MetadataFilters,
)

_SAFE_VALUE = re.compile(r"^[A-Za-z0-9_.:-]{1,128}$")


def _safe(value: str) -> str:
    if not isinstance(value, str) or not _SAFE_VALUE.fullmatch(value):
        raise ValueError(f"unsafe metadata filter value: {value!r}")
    return value


def role_filters(roles: Collection[str]) -> MetadataFilters:
    """Array overlap: the node's ``allowed_roles`` must share a role with the caller."""
    return MetadataFilters(
        filters=[
            MetadataFilter(
                key="allowed_roles",
                operator=FilterOperator.ANY,
                value=sorted(_safe(r) for r in roles),
            )
        ]
    )
