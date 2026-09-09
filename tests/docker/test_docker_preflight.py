"""Readiness failures must be actionable and must not disclose secrets."""

from contextlib import contextmanager
from io import BytesIO
from unittest.mock import MagicMock
from urllib.error import URLError

import psycopg
import pytest

from app.config import AppSettings
from scripts import docker_preflight as preflight


@pytest.fixture
def settings():
    return AppSettings(
        _env_file=None,
        database_url="postgresql://postgres:secret-value@postgres/db",
        jwt_secret="x" * 32,
    )


def test_missing_models_names_remediation(monkeypatch, settings):
    monkeypatch.setattr(
        preflight, "urlopen", lambda *a, **k: BytesIO(b'{"models": []}')
    )
    with pytest.raises(
        preflight.PreflightError, match="Ollama models missing"
    ) as error:
        preflight.check_ollama(settings)
    assert settings.generation_model in str(error.value)
    assert "host launcher" in str(error.value)


def test_unreachable_ollama(monkeypatch, settings):
    def unavailable(*args, **kwargs):
        raise URLError("connection refused")

    monkeypatch.setattr(preflight, "urlopen", unavailable)
    with pytest.raises(
        preflight.PreflightError, match="container-to-host connectivity"
    ):
        preflight.check_ollama(settings)


def test_available_models(monkeypatch, settings):
    import json

    payload = json.dumps(
        {
            "models": [
                {"name": name}
                for name in (
                    settings.generation_model,
                    settings.guardrail_model,
                    settings.embedding_model,
                )
            ]
        }
    ).encode()
    monkeypatch.setattr(preflight, "urlopen", lambda *a, **k: BytesIO(payload))
    preflight.check_ollama(settings)


def test_only_configured_ollama_models_are_required(monkeypatch, settings):
    settings = settings.model_copy(
        update={
            "generation_provider": "gemini",
            "generation_model": "gemini-3.7-flash",
            "gemini_api_key": "configured",
        }
    )
    import json

    payload = json.dumps(
        {
            "models": [
                {"name": settings.guardrail_model},
                {"name": settings.embedding_model},
            ]
        }
    ).encode()
    monkeypatch.setattr(preflight, "urlopen", lambda *a, **k: BytesIO(payload))
    preflight.check_ollama(settings)


def test_uninitialized_database_hides_connection_details(monkeypatch, settings):
    def unavailable(*args, **kwargs):
        raise psycopg.OperationalError(settings.database_url)

    monkeypatch.setattr(preflight.psycopg, "connect", unavailable)
    with pytest.raises(
        preflight.PreflightError, match="migrate_authorization"
    ) as error:
        preflight.check_database(settings)
    assert "secret-value" not in str(error.value)


@pytest.mark.parametrize(
    "count,dimensions,message",
    [
        (0, 1024, "Knowledge index is empty"),
        (3, 768, "dimensions differ"),
        (3, 1024, None),
    ],
)
def test_index_validation(monkeypatch, settings, count, dimensions, message):
    connection = MagicMock()
    connection.execute.return_value.fetchone.side_effect = [
        (count,),
        (f"vector({dimensions})",),
    ]

    @contextmanager
    def connect(*args, **kwargs):
        yield connection

    monkeypatch.setattr(preflight.psycopg, "connect", connect)
    monkeypatch.setattr(preflight, "ConnectionPool", MagicMock())
    monkeypatch.setattr(preflight, "SqlAuthorizationRepository", MagicMock())
    if message:
        with pytest.raises(preflight.PreflightError, match=message):
            preflight.check_database(settings)
    else:
        preflight.check_database(settings)


def test_models_only_does_not_touch_database(monkeypatch):
    monkeypatch.setattr(preflight.sys, "argv", ["docker_preflight.py", "--models-only"])
    monkeypatch.setattr(preflight, "AppSettings", MagicMock())
    ollama = MagicMock()
    database = MagicMock()
    monkeypatch.setattr(preflight, "check_model_backends", ollama)
    monkeypatch.setattr(preflight, "check_database", database)
    assert preflight.main() == 0
    ollama.assert_called_once()
    database.assert_not_called()


def test_invalid_settings_are_redacted(monkeypatch, capsys):
    monkeypatch.setattr(preflight.sys, "argv", ["docker_preflight.py"])
    monkeypatch.setattr(
        preflight,
        "AppSettings",
        lambda: AppSettings(_env_file=None, database_url="", jwt_secret="SECRET"),
    )
    assert preflight.main() == 1
    error = capsys.readouterr().err
    assert "jwt_secret" in error
    assert "SECRET" not in error
