
import os
from dotenv import load_dotenv
from google import genai

load_dotenv(override=True)

client = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY")
)

models = [
    "gemini-3.1-flash-lite",
    "gemini-3.5-flash-lite",
    "gemini-3.6-flash",
    "gemini-3.7-flash",
    "gemini-3.8-flash",
]

print("Testing available Gemini models...\n")

for model in models:
    print(f"Testing: {model}")

    try:
        response = client.models.generate_content(
            model=model,
            contents="Reply with: Hello, I am Margaret."
        )

        if not response.text:
            print("No text response.\n")
            continue

        print("SUCCESS:", response.text)
        print("WORKING MODEL:", model)
        break

    except Exception as error:
        print("FAILED")
        print("Code:", getattr(error, "code", "Unknown"))
        print("Message:", getattr(error, "message", "Unknown"))
        print("-" * 50)

else:
    print("No working model found.")
