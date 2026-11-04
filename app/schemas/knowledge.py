import re
from datetime import date
from enum import StrEnum

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.schemas.security import RoleCode


class KnowledgeAudience(StrEnum):
    """Coarse audience inferred for a knowledge document."""

    PUBLIC = "public"
    STAFF = "staff"
    SUPERVISOR = "supervisor"


class KnowledgeDomain(StrEnum):
    BANK_ACCOUNTS = "bank_accounts"
    CHECKING_ACCOUNTS = "checking_accounts"
    SAVINGS_ACCOUNTS = "savings_accounts"
    CREDIT_CARDS = "credit_cards"
    PAYMENTS = "payments"
    BNPL = "bnpl"
    SUBSCRIPTIONS = "subscriptions"
    CUSTOMER_PROFILE = "customer_profile"


class KnowledgeSegment(StrEnum):
    PERSONAL = "personal"
    BUSINESS = "business"
    UNIVERSAL = "universal"


class KnowledgeTopic(StrEnum):
    PRODUCT_OVERVIEW = "product_overview"
    ELIGIBILITY = "eligibility"
    APPLICATION = "application"
    RATES = "rates"
    FEES = "fees"
    LIMITS = "limits"
    REWARDS = "rewards"
    TRANSACTIONS = "transactions"
    TRANSFERS = "transfers"
    REPLACEMENT = "replacement"
    FRAUD = "fraud"
    DISPUTES = "disputes"
    REFERRALS = "referrals"
    TROUBLESHOOTING = "troubleshooting"
    SECURITY = "security"
    INTERNAL_OPERATIONS = "internal_operations"


class KnowledgeEntityType(StrEnum):
    PRODUCT = "product"
    PRODUCT_FAMILY = "product_family"
    SERVICE = "service"
    OPERATION = "operation"
    POLICY = "policy"
    PROCEDURE = "procedure"
    INCIDENT = "incident"
    CONCEPT = "concept"


class KnowledgeDocumentRole(StrEnum):
    CANONICAL_PROFILE = "canonical_profile"
    SUPPORTING_POLICY = "supporting_policy"
    PROCEDURE = "procedure"
    TROUBLESHOOTING = "troubleshooting"
    REFERENCE = "reference"


class KnowledgeAspect(StrEnum):
    """What kind of information a document gives (see app.retrieval.labeling)."""

    OVERVIEW = "overview"
    ELIGIBILITY = "eligibility"
    FEES = "fees"
    RATES = "rates"
    LIMITS = "limits"
    REWARDS = "rewards"
    TRANSFERS = "transfers"
    SECURITY = "security"
    HOW_TO = "how_to"
    PROMOTION = "promotion"
    TROUBLESHOOTING = "troubleshooting"
    FAQ = "faq"
    PROCEDURE = "procedure"
    OTHER = "other"


class KnowledgeReviewStatus(StrEnum):
    UNREVIEWED = "unreviewed"
    REVIEWED = "reviewed"


class KnowledgeStatus(StrEnum):
    CURRENT = "current"
    EXPIRED = "expired"
    UNKNOWN = "unknown"


_PRODUCT_SLUG = re.compile(r"^[a-z0-9]+(?:_[a-z0-9]+)*$")


class KnowledgeSectionMetadata(BaseModel):
    """Source-hash-bound reviewer annotations for one deterministic section ID."""

    model_config = ConfigDict(extra="forbid", frozen=True)
    source_content_sha256: str = Field(pattern=r"^[a-f0-9]{64}$")
    section_type: str
    policy_types: tuple[str, ...] = ()
    review_status: KnowledgeReviewStatus = KnowledgeReviewStatus.UNREVIEWED
    conflicting_section_ids: tuple[str, ...] = ()


class KnowledgeMetadata(BaseModel):
    """Stable, reviewable semantics stored outside vendored Tau data."""

    model_config = ConfigDict(extra="forbid", frozen=True)

    domain: KnowledgeDomain
    segment: KnowledgeSegment
    product: str | None = None
    topics: tuple[KnowledgeTopic, ...] = Field(min_length=1)
    entity_id: str | None = None
    entity_type: KnowledgeEntityType | None = None
    aliases: tuple[str, ...] = ()
    product_family: str | None = None
    service: str | None = None
    document_role: KnowledgeDocumentRole | None = None
    document_type: str | None = None
    policy_types: tuple[str, ...] = ()
    actions: tuple[str, ...] = ()
    issues: tuple[str, ...] = ()
    workflow_stages: tuple[str, ...] = ()
    status: KnowledgeStatus = KnowledgeStatus.UNKNOWN
    effective_from: date | None = None
    effective_to: date | None = None
    review_status: KnowledgeReviewStatus = KnowledgeReviewStatus.UNREVIEWED
    reviewed_fields: tuple[str, ...] = ()
    sections: dict[str, KnowledgeSectionMetadata] = Field(default_factory=dict)

    @field_validator("product")
    @classmethod
    def validate_product_slug(cls, value: str | None) -> str | None:
        if value is not None and not _PRODUCT_SLUG.fullmatch(value):
            raise ValueError("product must be a normalized lowercase slug")
        return value

    @field_validator("topics")
    @classmethod
    def validate_sorted_unique_topics(
        cls, value: tuple[KnowledgeTopic, ...]
    ) -> tuple[KnowledgeTopic, ...]:
        topic_values = [topic.value for topic in value]
        if topic_values != sorted(set(topic_values)):
            raise ValueError("topics must be unique and sorted")
        return value

    @field_validator(
        "entity_id",
        "product_family",
        "service",
        "document_type",
    )
    @classmethod
    def validate_optional_slug(cls, value: str | None) -> str | None:
        if value is not None and not _PRODUCT_SLUG.fullmatch(value):
            raise ValueError("semantic identifiers must be normalized lowercase slugs")
        return value

    @field_validator(
        "aliases",
        "policy_types",
        "actions",
        "issues",
        "workflow_stages",
        "reviewed_fields",
    )
    @classmethod
    def validate_sorted_unique_strings(cls, value: tuple[str, ...]) -> tuple[str, ...]:
        normalized = [item.strip() for item in value]
        if any(not item for item in normalized) or normalized != sorted(set(normalized)):
            raise ValueError("semantic string lists must be non-empty, sorted, and unique")
        return tuple(normalized)

    @classmethod
    def hard_filter_fields(cls) -> frozenset[str]:
        return frozenset(
            {
                "entity_id",
                "entity_type",
                "product",
                "product_family",
                "service",
                "document_role",
                "document_type",
                "policy_types",
                "segment",
                "status",
            }
        )


class KnowledgeMetadataHints(BaseModel):
    """Advisory semantic hints supplied by the agent; never an ACL filter."""

    model_config = ConfigDict(extra="forbid", frozen=True)

    domain: KnowledgeDomain | None = None
    segment: KnowledgeSegment | None = None
    product: str | None = None
    entity: str | None = None
    process: str | None = None
    group: str | None = None    # coarse family set by the retriever (debit_card, credit_card, ...)
    aspect: KnowledgeAspect | None = None
    topics: tuple[KnowledgeTopic, ...] = ()
    entity_ids: tuple[str, ...] = ()
    entity_types: tuple[KnowledgeEntityType, ...] = ()
    product_family: str | None = None
    service: str | None = None
    document_roles: tuple[KnowledgeDocumentRole, ...] = ()
    document_types: tuple[str, ...] = ()
    policy_types: tuple[str, ...] = ()
    actions: tuple[str, ...] = ()
    issues: tuple[str, ...] = ()
    workflow_stages: tuple[str, ...] = ()
    current_only: bool = True

    @field_validator(
        "product", "product_family", "service", "entity", "process", mode="before"
    )
    @classmethod
    def normalize_slug_hint(cls, value):
        """Turn model-written phrases ("credit card", "Debit-Card") into slugs."""
        if isinstance(value, str):
            slug = re.sub(r"[^a-z0-9]+", "_", value.strip().lower()).strip("_")
            return slug or None
        return value

    @field_validator("product")
    @classmethod
    def validate_product_hint(cls, value: str | None) -> str | None:
        if value is not None and not _PRODUCT_SLUG.fullmatch(value):
            raise ValueError("product must be a normalized lowercase slug")
        return value

    @field_validator("topics")
    @classmethod
    def deduplicate_topics(
        cls, value: tuple[KnowledgeTopic, ...]
    ) -> tuple[KnowledgeTopic, ...]:
        return tuple(sorted(set(value), key=lambda topic: topic.value))

    @field_validator("product_family", "service", "entity", "process")
    @classmethod
    def validate_optional_hint_slug(cls, value: str | None) -> str | None:
        if value is not None and not _PRODUCT_SLUG.fullmatch(value):
            raise ValueError("semantic identifiers must be normalized lowercase slugs")
        return value

    @field_validator(
        "entity_ids",
        "document_types",
        "policy_types",
        "actions",
        "issues",
        "workflow_stages",
    )
    @classmethod
    def deduplicate_string_hints(cls, value: tuple[str, ...]) -> tuple[str, ...]:
        return tuple(sorted({item.strip() for item in value if item.strip()}))


class KnowledgeDocument(BaseModel):
    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True,
    )

    id: str = Field(min_length=1)
    title: str = Field(min_length=1)
    content: str = Field(min_length=1)
    version: str | None = None

    # The vendored TAU documents do not contain security metadata. ``None``
    # tells the ingestion adapter to inspect the title and content for TAU's
    # internal-document conventions. New first-party documents should set this
    # field explicitly.
    audience: KnowledgeAudience | None = None
    related_tools: frozenset[str] = Field(default_factory=frozenset)
    # Optional application-owned override for exceptional documents. Tool
    # permissions are still applied, so this cannot grant access to knowledge
    # about a tool that RBAC considers more sensitive than the requested role.
    allowed_roles: frozenset[RoleCode] | None = None
