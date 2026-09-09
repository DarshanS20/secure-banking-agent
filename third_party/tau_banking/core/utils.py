"""Small local replacements for TAU2's generic persistence helpers."""

from __future__ import annotations

import hashlib
import json
from collections.abc import Mapping
from copy import deepcopy
from pathlib import Path
from typing import Any, TypeVar

from pydantic import BaseModel, ConfigDict

T = TypeVar("T", bound=BaseModel)


class BaseModelNoExtra(BaseModel):
    model_config = ConfigDict(extra="forbid")


def load_file(path: str | Path) -> dict[str, Any]:
    return json.loads(Path(path).read_text(encoding="utf-8"))


def dump_file(path: str | Path, data: dict[str, Any], **kwargs: Any) -> None:
    Path(path).write_text(json.dumps(data, **kwargs), encoding="utf-8")


def get_dict_hash(value: Mapping[str, Any]) -> str:
    serialized = json.dumps(value, sort_keys=True, default=str)
    return hashlib.sha256(serialized.encode()).hexdigest()


def get_pydantic_hash(value: BaseModel) -> str:
    return get_dict_hash(value.model_dump())


def _deep_merge(target: dict[str, Any], update: Mapping[str, Any]) -> None:
    for key, value in update.items():
        if isinstance(value, Mapping) and isinstance(target.get(key), dict):
            _deep_merge(target[key], value)
        else:
            target[key] = deepcopy(value)


def update_pydantic_model_with_dict(model: T, update: Mapping[str, Any]) -> T:
    data = model.model_dump()
    _deep_merge(data, update)
    return type(model).model_validate(data)
