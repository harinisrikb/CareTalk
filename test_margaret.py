
from ai_engine import MargaretSession

session = MargaretSession()

print("=" * 55)
print("CARETALK - MARGARET AI SIMULATOR")
print("=" * 55)

print("\nMargaret:", session.opening())

while not session.ended:

    message = input("\nStudent: ")

    if message.lower().strip() == "end":
        break

    if message.lower().strip() == "pause":
        result = session.pause()
    else:
        result = session.turn(message)

    print(
        "\n" + result["speaker"] + ":",
        result["reply"]
    )

print("\n" + "=" * 55)
print("SESSION FEEDBACK")
print("=" * 55)

print(session.feedback())

print("\nAPI TOKEN USAGE:")
print(session.usage())
