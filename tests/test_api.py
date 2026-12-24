
import pytest
from unittest.mock import patch

from app import app, sessions


@pytest.fixture
def client():
    app.config["TESTING"] = True

    sessions.clear()

    with app.test_client() as client:
        yield client

    sessions.clear()


def start_session(client):
    response = client.post(
        "/api/session/start",
        json={}
    )

    return response.get_json()["session_id"]


def test_homepage(client):
    response = client.get("/")

    assert response.status_code == 200
    assert b"CareTalk" in response.data


def test_api_status(client):
    response = client.get("/api/status")

    assert response.status_code == 200
    assert response.get_json()["status"] == "online"


def test_start_session(client):
    response = client.post(
        "/api/session/start",
        json={}
    )

    data = response.get_json()

    assert response.status_code == 200
    assert "session_id" in data
    assert data["speaker"] == "Margaret"
    assert data["status"] == "active"


def test_unique_sessions(client):
    first = start_session(client)
    second = start_session(client)

    assert first != second


def test_invalid_session(client):
    response = client.post(
        "/api/session/message",
        json={
            "session_id": "invalid-session",
            "message": "Hello Margaret"
        }
    )

    assert response.status_code == 404


def test_empty_message(client):
    session_id = start_session(client)

    response = client.post(
        "/api/session/message",
        json={
            "session_id": session_id,
            "message": ""
        }
    )

    assert response.status_code == 400


def test_long_message(client):
    session_id = start_session(client)

    response = client.post(
        "/api/session/message",
        json={
            "session_id": session_id,
            "message": "a" * 1001
        }
    )

    assert response.status_code == 400


def test_conversation_endpoint(client):
    session_id = start_session(client)

    with patch("ai_engine.MargaretSession.turn") as mock:

        mock.return_value = {
            "speaker": "Margaret",
            "reply": "Hello Sophie.",
            "status": "active",
            "ended": False
        }

        response = client.post(
            "/api/session/message",
            json={
                "session_id": session_id,
                "message": "My name is Sophie."
            }
        )

        assert response.status_code == 200
        assert response.get_json()["reply"] == "Hello Sophie."


def test_distress_endpoint(client):
    session_id = start_session(client)

    response = client.post(
        "/api/session/message",
        json={
            "session_id": session_id,
            "message": "I'm feeling overwhelmed and I can't cope."
        }
    )

    data = response.get_json()

    assert response.status_code == 200
    assert data["status"] == "paused"
    assert data["ended"] is True


def test_end_session(client):
    session_id = start_session(client)

    response = client.post(
        "/api/session/end",
        json={
            "session_id": session_id
        }
    )

    data = response.get_json()

    assert response.status_code == 200
    assert "feedback" in data
    assert "usage" in data
    assert data["ended"] is True


def test_paused_session_feedback(client):
    session_id = start_session(client)

    client.post(
        "/api/session/message",
        json={
            "session_id": session_id,
            "message": "I want to stop the simulation."
        }
    )

    response = client.post(
        "/api/session/end",
        json={
            "session_id": session_id
        }
    )

    data = response.get_json()

    assert data["status"] == "paused"
    assert "No automated assessment" in data["feedback"]
