"""Per-document labels used for metadata filtering: what it concerns and what it is.

Each document gets
  entity       the product, feature or process the document is about (a slug)
  entity_kind  product | feature | process
  process      for process documents: the operation (e.g. dispute, account_closing)
  aspect       what kind of information it gives (fees, eligibility, how_to, ...)
  audience     staff | customer

Labels are inferred from the catalog, the document id and the title with explicit
rules; nothing is guessed silently. Run ``python -m app.retrieval.labeling`` to
regenerate ``document_labels.json`` and list the documents no rule placed.
"""

import json
import re
from collections import Counter
from pathlib import Path

from app.retrieval.loaders import load_knowledge_documents, load_knowledge_metadata_catalog
from app.schemas.knowledge import KnowledgeDocument, KnowledgeMetadata

LABELS_PATH = Path(__file__).with_name("document_labels.json")

# Leading folder segments of document ids, longest first.
_FOLDERS = (
    "business_checking_accounts", "business_credit_cards", "business_savings_accounts",
    "buy_now_pay_later", "personal_subscriptions", "savings_accounts", "checking_accounts",
    "customer_support", "bank_accounts", "credit_cards", "everyone_pay",
)

ASPECTS = (
    "faq", "troubleshooting", "promotion", "eligibility", "fees", "rates", "limits",
    "rewards", "transfers", "security", "how_to", "overview", "other",
)

# Checked in this order; the first match wins.
_ASPECT_RULES = (
    ("faq", r"\bfaq\b|frequently asked"),
    ("troubleshooting",
     r"troubleshoot|\bwhy (?:did|didn|hasn|isn|can|does|was|is)|didn't|can't|declined|not scanning|"
     r"trouble making|something wrong|incident|error codes|rejected|\bfailed?\b"),
    ("promotion", r"promo|promotion|offer\b|first year fee waiver|welcome bonus"),
    ("eligibility",
     r"eligib|qualif|requirements?\b|who can|which accounts can|minimum balance requirements|"
     r"specifications"),
    ("fees", r"\bfees?\b|charges?\b|annual fee|cost|waiv|rebate|overdraft"),
    ("rates", r"\bapy\b|\bapr\b|interest|\brates?\b|compound|repayment|installment|standard term"),
    ("limits", r"\blimits?\b|\bcaps?\b|threshold|maximum|spending controls"),
    ("rewards",
     r"reward|cash ?back|points|perks|bonus|benefit|discount|lounge|insurance|concierge|referral"),
    ("transfers", r"transfer|\bwire|\bach\b|deposit|\bsweep"),
    ("security", r"secur|fraud|protect|block|freez|\block|alert|stolen|lost"),
    ("how_to",
     r"\bhow (?:to|do|can)\b|set(?:ting)? up|apply|activat|order|getting started|steps|"
     r"opening|closing|adding|issue|creating|revok|cancel|scanning|managing|request|filing|"
     r"submitting|generating|processing|checking|retrieving|applying|resetting|ordering"),
    ("overview",
     r"overview|summary|at a glance|welcome|complete guide|what is|designed for|"
     r"understanding|guide|differences|features|exclusive|explained|compared|vs\.?"),
)

# Process documents (no product, not a feature family): first matching rule wins.
_PROCESS_RULES = (
    ("account_opening", r"opening (?:personal|business)"),
    ("account_closing", r"closing (?:personal|business)|before closing your account"),
    ("credit_card_closure", r"close a credit card|credit card account closures"),
    ("credit_card_retention", r"retention protocol"),
    ("credit_limit_increase", r"\bcli\b"),
    ("card_downgrade", r"downgrading a credit card"),
    ("credit_card_payoff", r"paying off credit card"),
    ("credit_card_replacement", r"replacement (?:card|credit)|replacement request|replacement shipping|"
                                r"pending replacement|order a replacement credit"),
    ("lost_stolen_card", r"lost/stolen"),
    ("debit_card_servicing",
     r"debit card (?:replacement|pin|information)|ordering a debit|activating a debit|"
     r"closing/cancelling a debit|freezing and unfreezing|resetting or changing|"
     r"security alerts|temporary debit card limit|retrieving debit"),
    ("pin_lock_fraud", r"pin lock"),
    ("provisional_credit", r"provisional credit"),
    ("regulation_e", r"regulation e"),
    ("cash_back_dispute", r"cash back dispute|missing cash back"),
    ("debit_dispute",
     r"debit card transaction dispute|atm dispute|recurring payment disputes|"
     r"debit card dispute status|unauthorized debit"),
    ("credit_dispute", r"credit card transaction|dispute a credit card|user dispute history"),
    ("statement_credit", r"statement credit"),
    ("statement_issue", r"wrong on your statement"),
    ("transaction_history", r"transaction history"),
    ("account_information", r"retrieving customer account"),
    ("funds_transfer", r"transferring funds between|moving money between"),
    ("check_deposit", r"depositing a check"),
    ("apy_boost", r"apy boost|apy bonuses"),
    ("account_promotion", r"account promotion"),
    ("credits_and_rebates", r"credits and rebates|applying credits"),
    ("interest_discrepancy", r"interest discrepancy"),
    ("human_agent_transfer", r"human agent transfer"),
    ("referral_program", r"referral|refer a friend"),
    ("direct_deposit", r"direct deposit"),
    ("rewards_program",
     r"rewards (?:categories|points|redemption)|points vs cash back|getting the most from your credit card rewards|"
     r"understanding your credit card rewards"),
    ("purchase_declines", r"purchase decline|trouble making purchases"),
    ("backend_incident", r"backend incident"),
    ("account_recovery", r"account recovery"),
    ("card_number_lookup", r"find your rho-bank credit card numbers"),
    ("checking_basics",
     r"welcome to rho-bank checking|authorization hold|lower balance|faq: troubleshooting|"
     r"common error codes"),
)

# Coarse family above entity/process: a broad question ("debit card") boosts the whole group,
# a specific one ("debit card dispute") boosts the entity inside it.
_DEBIT_PROCESSES = {"debit_card_servicing", "debit_dispute", "pin_lock_fraud", "provisional_credit",
                    "regulation_e"}
_GROUP_BY_DOMAIN = {
    "credit_cards": "credit_card", "checking_accounts": "checking_account",
    "savings_accounts": "savings_account", "bnpl": "bnpl", "payments": "payments",
    "subscriptions": "subscriptions", "customer_profile": "customer_profile",
    "bank_accounts": "bank_account",
}
# Folder groups that mirror whole internal procedures, so their title says the procedure
# (closing, CLI, payoff, replacement) rather than a product-like feature to keep intact.
_PROCEDURE_BUCKETS = {"credit_card_account_logistics", "credit_card_replacements"}


def _group(process: str | None, domain: str | None) -> str | None:
    if process in _DEBIT_PROCESSES:
        return "debit_card"
    return _GROUP_BY_DOMAIN.get(domain or "")


_STAFF_TITLE = re.compile(r"\binternal\b|\(internal\)", re.IGNORECASE)
_TOOL_ID = re.compile(r"(?<![A-Za-z0-9_])[a-z][a-z0-9]*(?:_[a-z0-9]+)*_[0-9]{4}(?![A-Za-z0-9_])")


def _folder_entity(document_id: str) -> tuple[str, str]:
    """(folder, remainder-without-number) for ids like doc_<folder>_<group>_<nnn>."""
    stem = re.sub(r"^doc_", "", document_id)
    stem = re.sub(r"_\d+$", "", stem)
    for folder in _FOLDERS:
        if stem == folder:
            return folder, folder
        if stem.startswith(folder + "_"):
            return folder, stem[len(folder) + 1:]
    return "", stem


def _slug(value: str) -> str:
    return re.sub(r"[^a-z0-9]+", "_", value.lower()).strip("_")


def _aspect(title: str, topics: list[str]) -> str:
    text = title.lower()
    for aspect, pattern in _ASPECT_RULES:
        if re.search(pattern, text):
            return aspect
    fallback = {
        "fees": "fees", "rates": "rates", "limits": "limits", "rewards": "rewards",
        "eligibility": "eligibility", "transfers": "transfers", "security": "security",
        "fraud": "security", "troubleshooting": "troubleshooting", "application": "how_to",
        "product_overview": "overview",
    }
    for topic in topics:
        if topic in fallback:
            return fallback[topic]
    return "other"


_SCOPE_RULES = (
    ("debit_card", r"debit"), ("credit_card", r"credit card|credit limit|\bcli\b|cash back|rewards"),
    ("checking", r"checking"), ("savings", r"savings"), ("business", r"business"),
    ("personal", r"personal"),
)


def _scope(title: str) -> list[str]:
    lowered = title.lower()
    return [name for name, pattern in _SCOPE_RULES if re.search(pattern, lowered)]


def label_document(document: KnowledgeDocument, meta: KnowledgeMetadata) -> dict:
    folder, group = _folder_entity(document.id)
    title = document.title
    product = meta.product
    audience = (
        "staff" if _STAFF_TITLE.search(title) or _TOOL_ID.search(document.content) else "customer"
    )
    topics = [str(getattr(t, "value", t)) for t in meta.topics]
    domain = str(getattr(meta.domain, "value", meta.domain) or "")
    label = {"audience": audience, "label_status": "inferred", "scope": [],
             "group": _GROUP_BY_DOMAIN.get(domain)}

    if product:
        label.update(entity=product, entity_kind="product", process=None,
                     aspect=_aspect(title, topics))
        return label

    lowered = title.lower()
    is_bucket = _slug(group) in _PROCEDURE_BUCKETS
    if "(general)" not in document.id and group != folder and not is_bucket:
        # A feature family such as everyone_pay_qr_transfers or virtual_card_management.
        label.update(entity=_slug(group), entity_kind="feature", process=None,
                     aspect=_aspect(title, topics))
        return label

    for process, pattern in _PROCESS_RULES:
        if re.search(pattern, lowered):
            label.update(entity=process, entity_kind="process", process=process,
                         scope=_scope(title), group=_group(process, domain),
                         aspect="procedure" if audience == "staff" else _aspect(title, topics))
            return label
    if is_bucket:  # no procedure rule matched: keep the folder as a feature rather than lose it
        label.update(entity=_slug(group), entity_kind="feature", process=None,
                     aspect=_aspect(title, topics))
        return label
    label.update(entity=None, entity_kind="unlabeled", process=None, aspect=_aspect(title, topics))
    return label


def build_labels(
    documents: list[KnowledgeDocument], catalog: dict[str, KnowledgeMetadata]
) -> dict[str, dict]:
    return {d.id: label_document(d, catalog[d.id]) for d in documents}


def load_labels(path: Path = LABELS_PATH) -> dict[str, dict]:
    return json.loads(path.read_text(encoding="utf-8"))


def main() -> None:
    from third_party.tau_banking.utils import KNOWLEDGE_DOCUMENTS_DIR

    root = Path(__file__).parent
    documents = load_knowledge_documents(KNOWLEDGE_DOCUMENTS_DIR)
    catalog = load_knowledge_metadata_catalog(root / "document_metadata.json", documents)
    labels = build_labels(documents, catalog)
    LABELS_PATH.write_text(json.dumps(labels, indent=1, sort_keys=True) + "\n", encoding="utf-8")
    titles = {d.id: d.title for d in documents}
    print(f"{len(labels)} documents labelled -> {LABELS_PATH}")
    for key in ("entity_kind", "aspect", "audience"):
        print(f"\n{key}:", dict(Counter(v[key] for v in labels.values()).most_common()))
    print("\nprocess groups:")
    for process, n in Counter(v["process"] for v in labels.values() if v["process"]).most_common():
        print(f"  {n:3} {process}")
    for title_filter, name in ((lambda v: v["entity_kind"] == "unlabeled", "NO ENTITY"),
                               (lambda v: v["aspect"] == "other", "ASPECT 'other'")):
        rows = [(i, titles[i]) for i, v in labels.items() if title_filter(v)]
        print(f"\n{name}: {len(rows)}")
        for i, t in rows[:40]:
            print(f"  {i.replace('doc_', '')[:40]:40} | {t[:70]}")


if __name__ == "__main__":
    main()
