"""The account and card products the bank offers, as the bank stores their names.

``open_bank_account`` accepts any text as the account class, so a made-up name opens an
account of a class that does not exist. This list lets the tool layer reject such names
and tell the model the valid ones. Update it when the product line changes.
"""

import re
from difflib import get_close_matches

PRODUCTS: dict[str, tuple[str, ...]] = {
    "checking": (
        "Blue Account", "Bluest Account", "Dark Green Account", "Evergreen Account",
        "Gold Years Account", "Green Account", "Green Fee-Free Account",
        "Light Blue Account", "Light Green Account", "Purple Account",
    ),
    "savings": (
        "Bronze Account", "Diamond Elite Account", "Gold Account", "Gold Plus Account",
        "Green Account", "Platinum Account", "Platinum Plus Account", "Silver Account",
        "Silver Plus Account",
    ),
    "business_checking": (  # stored without the word "Account", like the bank's existing ones
        "Beige", "Cobalt Blue", "Hunter Green", "Lime Green", "Navy Blue", "Sky Blue",
        "True Blue", "World Blue",
    ),
    "business_savings": (
        "Bronze Saver Account", "Diamond Vault Account", "Emerald Saver Account",
        "Gold Plus Saver Account", "Gold Saver Account", "Platinum Reserve Account",
        "Silver Plus Saver Account", "Silver Saver Account",
    ),
    # Credit cards, named exactly as the card application accepts them.
    "credit_card": (
        "Bronze Rewards Card", "Crypto-Cash Back", "Diamond Elite Card", "EcoCard",
        "Gold Rewards Card", "Platinum Rewards Card", "Silver Rewards Card",
    ),
    "business_credit_card": (
        "Business Bronze Rewards Card", "Business Gold Rewards Card",
        "Business Platinum Rewards Card", "Business Silver Rewards Card",
        "Green Rewards Card", "Silver Zoom Card",
    ),
}


# Product name -> the `product` tag the knowledge base carries for its documents. Both Green
# accounts share a display name but have distinct tags; business savings spells some names
# differently in its documents than in the account class.
PRODUCT_TAGS: dict[str, dict[str, str]] = {
    "checking": {
        "Blue Account": "blue_account", "Bluest Account": "bluest_account",
        "Dark Green Account": "dark_green_account", "Evergreen Account": "evergreen_account",
        "Gold Years Account": "gold_years_account", "Green Account": "green_checking_account",
        "Green Fee-Free Account": "green_fee_free_account", "Light Blue Account": "light_blue_account",
        "Light Green Account": "light_green_account", "Purple Account": "purple_account",
    },
    "savings": {
        "Bronze Account": "bronze_account", "Diamond Elite Account": "diamond_elite_account",
        "Gold Account": "gold_account", "Gold Plus Account": "gold_plus_account",
        "Green Account": "green_savings_account", "Platinum Account": "platinum_account",
        "Platinum Plus Account": "platinum_plus_account", "Silver Account": "silver_account",
        "Silver Plus Account": "silver_plus_account",
    },
    "business_checking": {
        "Beige": "beige", "Cobalt Blue": "cobalt_blue", "Hunter Green": "hunter_green",
        "Lime Green": "lime_green", "Navy Blue": "navy_blue", "Sky Blue": "sky_blue",
        "True Blue": "true_blue", "World Blue": "world_blue",
    },
    "business_savings": {
        "Bronze Saver Account": "bronze_saver_account", "Diamond Vault Account": "diamond_vault",
        "Emerald Saver Account": "emerald_saver", "Gold Plus Saver Account": "gold_plus_saver",
        "Gold Saver Account": "gold_saver_account", "Platinum Reserve Account": "platinum_reserve_account",
        "Silver Plus Saver Account": "silver_plus_saver", "Silver Saver Account": "silver_saver_account",
    },
    "credit_card": {
        "Bronze Rewards Card": "bronze_rewards_card", "Crypto-Cash Back": "crypto_cash_back",
        "Diamond Elite Card": "diamond_elite_card", "EcoCard": "ecocard",
        "Gold Rewards Card": "gold_rewards_card", "Platinum Rewards Card": "platinum_rewards_card",
        "Silver Rewards Card": "silver_rewards_card",
    },
    "business_credit_card": {
        "Business Bronze Rewards Card": "business_bronze_rewards_card",
        "Business Gold Rewards Card": "business_gold_rewards_card",
        "Business Platinum Rewards Card": "business_platinum_rewards_card",
        "Business Silver Rewards Card": "business_silver_rewards_card",
        "Green Rewards Card": "green_rewards_card", "Silver Zoom Card": "silver_zoom_card",
    },
}
assert all(set(PRODUCT_TAGS[kind]) == set(names) for kind, names in PRODUCTS.items()), (
    "PRODUCT_TAGS and PRODUCTS must list the same products"
)


class UnknownAccountClass(ValueError):
    """The class is not a product of this account type; carries the valid names."""

    def __init__(
        self, account_type: str, account_class: str, valid: tuple[str, ...], other_type: str | None
    ) -> None:
        super().__init__(f"{account_class!r} is not a {account_type} product")
        self.valid = valid
        self.other_type = other_type  # the account type that does have this product, if any


_FILLER = re.compile(r"\b(accounts?|acct|checking|savings?|personal|business)\b")
_TYPO_CUTOFF = 0.88  # close enough to be a typo; "Blue" vs "Bluest" (0.80) is a different product


def _key(name: str) -> str:
    """Letters only, without filler words, so 'Gold savings acct' and 'Gold Account' agree."""
    return re.sub(r"[^a-z]", "", _FILLER.sub("", name.lower()))


def canonical_account_class(account_type: str, account_class: str) -> str:
    """The product's stored name, or UnknownAccountClass if no such product exists."""
    products = PRODUCTS.get(account_type)
    if products is None:
        return account_class  # an unknown account_type is the tool's own error to report
    wanted = _key(account_class)
    by_key = {_key(name): name for name in products}
    if wanted in by_key:
        return by_key[wanted]
    typo = get_close_matches(wanted, by_key, n=2, cutoff=_TYPO_CUTOFF) if wanted else []
    if len(typo) == 1:  # one unmistakable near-miss ("Purpel Account"); several candidates are not guessed
        return by_key[typo[0]]
    other = next(
        (kind for kind, names in PRODUCTS.items()
         if kind != account_type and any(_key(n) == _key(account_class) for n in names)),
        None,
    )
    raise UnknownAccountClass(account_type, account_class, products, other)
