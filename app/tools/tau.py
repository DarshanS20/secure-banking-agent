from __future__ import annotations

from collections.abc import Mapping
from dataclasses import dataclass
from pathlib import Path
from threading import RLock
from typing import Any

from langchain_core.runnables import Runnable

from app.latency import latency_span
from app.schemas.retrieval import AuthorizedKnowledgeSearch, RetrievedKnowledge
from app.schemas.security import ToolAccessScope
from app.tools.gateway import (
    RegisteredTool,
    ToolAccessDenied,
    ToolArgumentsInvalid,
    ToolExecutionContext,
    ToolExecutionGateway,
)
from app.tools.product_catalog import PRODUCT_TAGS, UnknownAccountClass, canonical_account_class
from app.tools.results import ListAccountProductsArguments, SearchKnowledgeArguments, ToolResult
from app.tools.names import SEARCH_KNOWLEDGE_TOOL
from third_party.tau_banking import KnowledgeTools, TransactionalDB
from third_party.tau_banking.core.tool import as_tool
from third_party.tau_banking.utils import KNOWLEDGE_DB_PATH

TAU_EXCLUDED_TOOL_NAMES = frozenset(
    {
        "give_discoverable_user_tool",
        "unlock_discoverable_agent_tool",
        "call_discoverable_agent_tool",
        "list_discoverable_agent_tools",
        "example_agent_tool_0000",
        "get_current_time",
    }
)
TAU_EXPECTED_AGENT_TOOL_COUNT = 52
_RESOURCE_ARGUMENTS = frozenset(
    {
        "account_id",
        "source_account_id",
        "destination_account_id",
        "checking_account_id",
        "credit_card_account_id",
        "card_id",
        "transaction_id",
    }
)


@dataclass
class TauBankingRuntime:
    database: TransactionalDB
    toolkit: KnowledgeTools
    lock: RLock


def load_tau_banking_runtime(database_path: Path | None = None) -> TauBankingRuntime:
    """Load the extracted TAU banking toolkit and immutable JSON fixture."""
    resolved_path = database_path or Path(KNOWLEDGE_DB_PATH)
    database = TransactionalDB.load(str(resolved_path))
    return TauBankingRuntime(
        database=database,
        toolkit=KnowledgeTools(database),
        lock=RLock(),
    )


def build_tau_tool_gateway(
    runtime: TauBankingRuntime,
    authorized_retrieval_chain: Runnable[
        AuthorizedKnowledgeSearch,
        RetrievedKnowledge,
    ],
    *,
    include_knowledge_search: bool = True,
) -> ToolExecutionGateway:
    """Register adapters that invoke the original bound KnowledgeTools methods."""
    registrations: dict[str, RegisteredTool] = {}
    ownership = _TauOwnershipNormalizer(runtime.database)
    for name, bound_method in runtime.toolkit.tools.items():
        if name in TAU_EXCLUDED_TOOL_NAMES:
            continue
        tau_tool = as_tool(bound_method)
        registrations[name] = RegisteredTool(
            handler=_tau_handler(
                runtime,
                bound_method=bound_method,
            ),
            description=tau_tool.openai_schema["function"]["description"],
            args_schema=tau_tool.params,
            normalize_arguments=ownership.for_schema(tau_tool.params, name),
        )

    if len(registrations) != TAU_EXPECTED_AGENT_TOOL_COUNT:
        raise RuntimeError(
            "TAU KnowledgeTools contract drift: expected "
            f"{TAU_EXPECTED_AGENT_TOOL_COUNT} agent tools, found {len(registrations)}"
        )

    def search_authorized_knowledge(
        query: str,
        top_k: int,
        *,
        execution_context: ToolExecutionContext,
    ) -> ToolResult:
        knowledge = authorized_retrieval_chain.invoke(
            AuthorizedKnowledgeSearch(
                query=query,
                top_k=top_k,
                auth_context=execution_context.auth_context,
            )
        )
        return ToolResult(
            content=(knowledge.content or "No authorized knowledge matched the query."),
            sources=knowledge.sources,
        )

    def list_account_products(
        account_type: str | None = None, *, execution_context: ToolExecutionContext
    ) -> ToolResult:
        del execution_context  # the product line is public bank reference data
        kinds = [account_type] if account_type else list(PRODUCT_TAGS)
        lines = ["Exact product names (use as account_class for accounts or card_type for cards):"]
        for kind in kinds:
            lines.append(f"\n{kind}:")
            lines.extend(f"- {name}  [document tag: {tag}]" for name, tag in PRODUCT_TAGS[kind].items())
        return ToolResult(content="\n".join(lines))

    registrations["list_account_products"] = RegisteredTool(
        handler=list_account_products,
        description=(
            "List every account and credit card product the bank offers, per family (checking, savings, "
            "business_checking, business_savings, credit_card, business_credit_card), with the exact "
            "name to use as account_class or card_type. Call it before recommending an account or "
            "card, or opening one, so every candidate is considered, and never invent a product name."
        ),
        args_schema=ListAccountProductsArguments,
    )

    if include_knowledge_search:
        registrations[SEARCH_KNOWLEDGE_TOOL] = RegisteredTool(
            handler=search_authorized_knowledge,
            description=(
                "Search the bank's authorized policy and procedure knowledge. "
                "Use this before answering banking policy or procedural questions. "
                "Search one product or procedure at a time."
            ),
            args_schema=SearchKnowledgeArguments,
        )
    return ToolExecutionGateway(registrations)


def _tau_handler(runtime: TauBankingRuntime, *, bound_method):
    def handler(
        *, execution_context: ToolExecutionContext, **arguments: Any
    ) -> ToolResult:
        del execution_context
        with latency_span("banking.lock_wait"):
            runtime.lock.acquire()
        try:
            with latency_span("banking.handler"):
                content = str(bound_method(**arguments))
        finally:
            runtime.lock.release()
        return ToolResult(content=content)

    return handler


_OPEN_ACCOUNT_TOOL = "open_bank_account_4821"


def _require_existing_account_class(arguments: dict[str, Any]) -> None:
    """Refuse a made-up account class and say which classes exist for that account type."""
    account_type, account_class = arguments.get("account_type"), arguments.get("account_class")
    if not isinstance(account_type, str) or not isinstance(account_class, str):
        return  # missing arguments are reported by the tool's own validation
    try:
        arguments["account_class"] = canonical_account_class(account_type, account_class)
    except UnknownAccountClass as exc:
        wrong_type = (
            f"That name is a {exc.other_type} product, so check account_type. " if exc.other_type else ""
        )
        raise ToolArgumentsInvalid(
            "unknown account_class",
            hint=(
                f"account_class {account_class!r} is not an existing {account_type} product. {wrong_type}"
                f"Valid {account_type} products: {', '.join(exc.valid)}. Choose the one that fits "
                "the customer's requirements; do not describe the account type or invent a name."
            ),
        ) from exc


_USER_LOOKUP_TOOLS = frozenset(
    {"get_user_information_by_id", "get_user_information_by_name", "get_user_information_by_email"}
)
# Tools that find or verify the customer cannot require a verified customer first.
_UNGATED_TOOLS = _USER_LOOKUP_TOOLS | {"log_verification"}


class _TauOwnershipNormalizer:
    def __init__(self, database: Any) -> None:
        self._database = database

    def for_schema(self, args_schema, tool_name: str = ""):
        accepts_user_id = "user_id" in args_schema.model_fields

        def normalize(
            execution_context: ToolExecutionContext, arguments: Mapping[str, Any]
        ) -> Mapping[str, Any]:
            normalized = dict(arguments)
            if tool_name == _OPEN_ACCOUNT_TOOL:
                _require_existing_account_class(normalized)
            if execution_context.access_scope is not ToolAccessScope.OWN:
                if tool_name not in _UNGATED_TOOLS:
                    self._check_identifiers(execution_context, normalized, accepts_user_id)
                return normalized

            trusted_user_id = execution_context.auth_context.banking_user_id
            if trusted_user_id is None:
                raise ToolAccessDenied("The principal has no banking user link")

            supplied_user_id = normalized.get("user_id")
            if supplied_user_id is not None and supplied_user_id != trusted_user_id:
                raise ToolAccessDenied("Cannot access another banking user")
            if accepts_user_id and supplied_user_id is None:
                normalized["user_id"] = trusted_user_id

            for field_name in _RESOURCE_ARGUMENTS.intersection(normalized):
                identifier = normalized[field_name]
                if not isinstance(identifier, str):
                    continue
                owner = self._owner_for(field_name, identifier)
                if owner is None:
                    raise ToolAccessDenied("Protected banking resource was not found")
                if owner != trusted_user_id:
                    raise ToolAccessDenied(
                        "Cannot access another banking user's resource"
                    )
            return normalized

        return normalize

    def _check_identifiers(
        self, execution_context, normalized: dict[str, Any], accepts_user_id: bool
    ) -> None:
        """Account-specific calls need a verified customer and ids that really exist.

        An account may belong to someone other than the verified customer (a parent acting
        for a minor), so only existence is checked for account, card and transaction ids.

        A session linked to one customer counts as verified. Otherwise the customer must
        have been verified earlier in the conversation. Every problem is reported at once so
        the model can correct the call in one go.
        """
        supplied = normalized.get("user_id") if accepts_user_id else None
        resources = {
            field: value
            for field in _RESOURCE_ARGUMENTS
            if isinstance(value := normalized.get(field), str)
        }
        if supplied is None and not resources:
            return  # nothing here names a customer or an account
        verified = (
            execution_context.auth_context.banking_user_id
            or execution_context.verified_user_id
        )
        if verified is None:
            raise ToolArgumentsInvalid(
                "customer not verified",
                hint=(
                    "Verify the customer first using the bank's verification procedure "
                    "(look it up in the knowledge base), then use the user id and account "
                    "ids from the lookup results. Never guess them."
                ),
            )
        problems = []
        if accepts_user_id:
            if supplied is None:
                normalized["user_id"] = verified
            elif supplied != verified:
                problems.append(
                    f"user_id {supplied!r} is not the verified customer's id ({verified})"
                )
        for field, value in resources.items():
            if self._owner_for(field, value) is None:
                problems.append(f"{field} {value!r} is not an existing id")
        if problems:
            raise ToolArgumentsInvalid(
                "invalid identifiers",
                hint=(
                    "; ".join(problems)
                    + ". Use ids taken from the verified customer's records; do not use "
                    "names, placeholders or guesses."
                ),
            )

    def _owner_for(self, field_name: str, identifier: str) -> str | None:
        if field_name == "credit_card_account_id":
            return self._record_owner("credit_card_accounts", identifier)
        if field_name in {
            "account_id",
            "source_account_id",
            "destination_account_id",
            "checking_account_id",
        }:
            return self._record_owner("accounts", identifier)
        if field_name == "card_id":
            return self._record_owner("debit_cards", identifier)
        if field_name == "transaction_id":
            owner = self._record_owner(
                "credit_card_transaction_history",
                identifier,
            )
            if owner is not None:
                return owner
            transaction = self._record("bank_account_transaction_history", identifier)
            if transaction is None:
                return None
            account_id = transaction.get("account_id")
            return (
                self._record_owner("accounts", account_id)
                if isinstance(account_id, str)
                else None
            )
        return None

    def _record_owner(self, table_name: str, identifier: str) -> str | None:
        record = self._record(table_name, identifier)
        if record is None:
            return None
        owner = record.get("user_id")
        return owner if isinstance(owner, str) else None

    def _record(self, table_name: str, identifier: str) -> dict[str, Any] | None:
        table = getattr(self._database, table_name)
        record = table.data.get(identifier)
        return record if isinstance(record, dict) else None
