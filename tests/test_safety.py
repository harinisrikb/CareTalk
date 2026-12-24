
from safety import detect_distress, safety_response


def test_student_distress():
    assert detect_distress(
        "I'm feeling overwhelmed and I can't cope with this exercise."
    )


def test_stop_simulation():
    assert detect_distress(
        "I want to stop the simulation."
    )


def test_normal_conversation():
    assert not detect_distress(
        "Good morning Margaret, how are you feeling?"
    )


def test_resident_distress():
    assert not detect_distress(
        "Margaret, I understand that you're feeling anxious and overwhelmed."
    )


def test_respectful_communication():
    assert not detect_distress(
        "We can take our time. It is completely your choice."
    )


def test_safety_response():
    result = safety_response()

    assert result["status"] == "paused"
    assert result["ended"] is True
    assert result["speaker"] == "Trainer guidance"
    assert "trainer" in result["reply"].lower()
