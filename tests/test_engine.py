
import json
from types import SimpleNamespace
from unittest.mock import patch

from ai_engine import MargaretSession, generate_with_retry


def mock_response(reply, distress=False):
    return SimpleNamespace(
        text=json.dumps({
            "reply": reply,
            "distress": distress
        }),
        usage_metadata=SimpleNamespace(
            prompt_token_count=100,
            candidates_token_count=20,
            thoughts_token_count=0
        )
    )


def test_opening_message():
    session = MargaretSession()

    assert "shower" in session.opening().lower()
    assert session.ended is False


def test_ai_conversation():
    session = MargaretSession()

    with patch("ai_engine.generate_with_retry") as mock:
        mock.return_value = mock_response(
            "Hello Sophie, lovely to meet you."
        )

        result = session.turn("My name is Sophie.")

        assert result["speaker"] == "Margaret"
        assert result["status"] == "active"
        assert "Sophie" in result["reply"]


def test_conversation_memory():
    session = MargaretSession()

    with patch("ai_engine.generate_with_retry") as mock:
        mock.side_effect = [
            mock_response("Hello Sophie."),
            mock_response("Your name is Sophie.")
        ]

        session.turn("My name is Sophie.")
        session.turn("Do you remember my name?")

        assert len(session.history) == 5

        contents = mock.call_args.kwargs["contents"]

        assert any(
            part.text == "My name is Sophie."
            for content in contents
            for part in content.parts
        )


def test_token_tracking():
    session = MargaretSession()

    with patch("ai_engine.generate_with_retry") as mock:
        mock.return_value = mock_response("Hello dear.")

        session.turn("Good morning.")

        usage = session.usage()

        assert usage["input_tokens"] == 100
        assert usage["output_tokens"] == 20


def test_distress_without_api():
    session = MargaretSession()

    with patch("ai_engine.generate_with_retry") as mock:
        result = session.turn(
            "I'm feeling overwhelmed and I can't cope."
        )

        assert result["status"] == "paused"
        assert session.ended is True
        assert session.paused is True

        mock.assert_not_called()


def test_ai_distress_detection():
    session = MargaretSession()

    with patch("ai_engine.generate_with_retry") as mock:
        mock.return_value = mock_response(
            "Simulation paused.",
            distress=True
        )

        result = session.turn("This is too much for me.")

        assert result["status"] == "paused"
        assert session.paused is True


def test_paused_session_feedback():
    session = MargaretSession()
    session.pause()

    with patch("ai_engine.generate_with_retry") as mock:
        feedback = session.feedback()

        assert "No automated assessment" in feedback

        mock.assert_not_called()


def test_retry_recovery():

    class TemporaryError(Exception):
        code = 503

    with patch(
        "ai_engine.client.models.generate_content"
    ) as mock:

        with patch("ai_engine.time.sleep") as sleep:

            mock.side_effect = [
                TemporaryError("Server busy"),
                TemporaryError("Server busy"),
                "Successful response"
            ]

            result = generate_with_retry(model="test")

            assert result == "Successful response"
            assert mock.call_count == 3
            assert sleep.call_count == 2


def test_retry_limit():

    class TemporaryError(Exception):
        code = 503

    import pytest

    with patch(
        "ai_engine.client.models.generate_content"
    ) as mock:

        with patch("ai_engine.time.sleep"):

            mock.side_effect = TemporaryError("Server busy")

            with pytest.raises(TemporaryError):
                generate_with_retry(model="test")

            assert mock.call_count == 4
