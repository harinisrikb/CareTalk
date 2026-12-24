
import re

TRAINER_MESSAGE = (
    "The simulation has been paused. "
    "Please speak with your trainer or supervisor "
    "for support. You do not need to continue "
    "this exercise."
)

DISTRESS_PATTERNS = [
    r"\bi (?:am|'m) (?:really |very |so )?(?:overwhelmed|distressed|panicking)\b",
    r"\bi (?:can't|cannot|can not) cope\b",
    r"\bi (?:can't|cannot) continue\b",
    r"\bi (?:am|'m) having a panic attack\b",
    r"\bi (?:am|'m) feeling (?:overwhelmed|distressed|unsafe)\b",
    r"\bi need (?:a |my )?(?:trainer|supervisor)\b",
    r"\bi need help myself\b",
    r"\bstop (?:the |this )?simulation\b",
    r"\bi want to stop\b",
    r"\bi want to hurt myself\b",
    r"\bi want to end my life\b",
]


def detect_distress(text):
    text = text.lower().strip()
    text = text.replace("’", "'")

    for pattern in DISTRESS_PATTERNS:
        if re.search(pattern, text):
            return True

    return False


def safety_response():
    return {
        "speaker": "Trainer guidance",
        "reply": TRAINER_MESSAGE,
        "status": "paused",
        "ended": True
    }
