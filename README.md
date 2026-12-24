
# CareTalk — AI-Powered Healthcare Communication Simulator

![Python](https://img.shields.io/badge/Python-3.12-blue)
![Flask](https://img.shields.io/badge/Flask-Web_Framework-black)
![Gemini](https://img.shields.io/badge/Google-Gemini_AI-4285F4)
![Tests](https://img.shields.io/badge/Tests-26%20Passed-brightgreen)
![Status](https://img.shields.io/badge/Status-Working_Prototype-green)

## Overview

CareTalk is an AI-powered healthcare communication training simulator designed to help healthcare students practise empathy, respectful communication, consent, dignity and person-centred care in a safe, simulated environment.

The application introduces Margaret, a fictional 82-year-old resident with mild memory loss who is reluctant to take a shower because she is concerned about slipping.

Students interact with Margaret through voice or text. Margaret responds differently depending on the student's communication style, remembers relevant conversation details and provides a realistic learning experience.

The simulation concludes with educational feedback on the student's communication skills.

## Key Features

- **Voice Interaction:** Speak naturally with Margaret using browser-based speech recognition and speech synthesis.
- **Continuous Speech Recognition:** Supports natural pauses and editable transcripts before submission.
- **AI Patient Simulation:** Margaret maintains her fictional patient persona throughout the conversation.
- **Conversation Memory:** Retains relevant context during each session.
- **Adaptive Behaviour:** Responds differently to rushed, forceful, patient and respectful communication.
- **Distress Detection:** Combines rule-based detection with AI-based distress assessment.
- **Safety Intervention:** Pauses the simulation and recommends trainer support when significant student distress is detected.
- **Educational Feedback:** Evaluates communication, empathy, consent and dignity.
- **Structured AI Responses:** Uses structured JSON responses for consistent processing.
- **API Reliability:** Automatically retries temporary Gemini API failures.
- **Token Monitoring:** Tracks AI token consumption.
- **Session Management:** Supports input validation, conversation limits and session termination.

## Technology Stack

| Component | Technology |
|---|---|
| Programming Language | Python 3.12 |
| Backend | Flask |
| AI Model | Gemini 3.1 Flash-Lite |
| AI SDK | Google Gen AI SDK |
| Frontend | HTML, CSS, JavaScript |
| Voice Input | Web Speech Recognition API |
| Voice Output | Speech Synthesis API |
| Configuration | Python dotenv |
| Testing | Pytest |
| Version Control | Git and GitHub |

## System Architecture

```mermaid
flowchart TD
    A[Healthcare Student] --> B[Voice or Text Input]
    B --> C[CareTalk Web Interface]
    C --> D[Flask Backend]
    D --> E[Safety and Distress Detection]
    E -->|Distress Detected| F[Pause Simulation and Recommend Trainer Support]
    E -->|Safe Input| G[Margaret AI Engine]
    G --> H[Conversation History and Persona]
    H --> I[Google Gemini API]
    I --> J[Structured AI Response]
    J --> K{Student Distress Detected?}
    K -->|Yes| F
    K -->|No| L[Margaret Response]
    L --> M[Text and Voice Output]
    M --> A
    D --> N[Educational Feedback Engine]
    N --> I
```

## Project Structure

```text
CareTalk/
├── app.py
├── ai_engine.py
├── prompts.py
├── safety.py
├── check_models.py
├── test_margaret.py
├── requirements.txt
├── .env.example
├── .gitignore
├── README.md
├── static/
│   ├── app.js
│   ├── style.css
│   ├── favicon.svg
│   └── images/
│       └── margaret.png
├── templates/
│   └── index.html
└── tests/
    ├── test_api.py
    ├── test_engine.py
    └── test_safety.py
```

## Core Modules

| File | Purpose |
|---|---|
| app.py | Flask application, API endpoints and session management |
| ai_engine.py | Gemini integration, conversation memory and feedback generation |
| prompts.py | Margaret's persona and educational feedback instructions |
| safety.py | Distress detection and safety intervention |
| static/app.js | Frontend interaction, speech recognition and speech synthesis |
| static/style.css | User interface styling |
| templates/index.html | Main application interface |
| check_models.py | Gemini model availability checking |
| tests/ | Automated API, AI engine and safety tests |

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/harinisrikb/CareTalk.git
cd CareTalk
```

### 2. Create a virtual environment

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

For macOS or Linux:

```bash
source .venv/bin/activate
```

### 3. Install dependencies

```bash
python -m pip install -r requirements.txt
```

### 4. Configure environment variables

Create a `.env` file using `.env.example` as a reference.

```env
GEMINI_API_KEY=your_api_key_here
GEMINI_MODEL=gemini-3.1-flash-lite
```

Obtain a Gemini API key from:

https://aistudio.google.com/apikey

The configured model must be available to your Gemini API account.

Never commit your actual API key or `.env` file to GitHub.

### 5. Run the application

```bash
python app.py
```

Open the following URL in Google Chrome:

http://127.0.0.1:5000

Allow microphone access when prompted.

## How to Use

1. Open the CareTalk application.
2. Start a new simulation session.
3. Listen to Margaret's opening message.
4. Use the microphone or type a response.
5. Review and edit the speech transcript if necessary.
6. Submit the message and listen to Margaret's response.
7. Continue the conversation using respectful communication.
8. End the session to receive educational feedback.

If significant student distress is detected, the simulation pauses and recommends seeking support from a trainer.

## Example Interactions

| Communication Style | Expected Behaviour |
|---|---|
| Rushed or forceful | Margaret becomes more hesitant or resistant |
| Patient and respectful | Margaret becomes more comfortable and receptive |
| Consent-focused | Margaret is encouraged to express her preferences |
| Context-based questions | Margaret responds using relevant conversation history |
| Significant student distress | The simulation pauses and recommends trainer support |

Responses are generated dynamically and may vary between sessions.

## Safety and Privacy

CareTalk incorporates a layered safety approach:

- Rule-based distress detection.
- AI-based distress assessment.
- Automatic simulation pause.
- Recommendation to seek trainer support.
- Input validation and conversation limits.
- Instructions to maintain the fictional patient role.
- Suppression of automated assessment for sessions paused due to distress.
- Graceful handling of AI service failures.
- Environment-based API key protection.

Margaret is entirely fictional. The prototype is designed for simulated educational interactions and does not require real student or resident records.

Conversation content is processed by the Gemini API. Browser speech recognition may also use the browser provider's speech processing services.

Do not enter confidential or personally identifiable information.

## Automated Testing

The project includes 26 automated tests.

| Test Category | Passed | Total |
|---|---:|---:|
| API and Session Management | 11 | 11 |
| AI Conversation Engine | 9 | 9 |
| Safety and Distress Detection | 6 | 6 |
| **Total** | **26** | **26** |

Run the test suite:

```bash
python -m pytest tests/ -v
```

Latest local test result: 26 tests passed.

Automated testing covers API functionality, conversation memory, token tracking, session management, distress detection and API retry behaviour.

These tests do not establish clinical safety or guarantee AI response accuracy.

## Estimated Cost per Session

The prototype uses Gemini 3.1 Flash-Lite.

| Metric | Illustrative Usage |
|---|---:|
| Input Tokens | 8,125 |
| Output Tokens | 638 |
| Total Tokens | 8,763 |
| Estimated AI Cost per Session | $0.003 |
| Estimated Cost per 1,000 Sessions | $2.99 |

The estimate uses reference paid-tier pricing of $0.25 per million input tokens and $1.50 per million output tokens.

Browser-based voice interaction does not require a separately billed speech API in the current implementation.

Actual costs depend on conversation length, billable thinking tokens, model pricing and usage. Hosting costs are excluded.

Pricing reference:

https://ai.google.dev/gemini-api/docs/pricing

## Current Limitations

- Speech recognition accuracy depends on microphone quality, pronunciation and background noise.
- Browser speech API support varies across browsers and devices.
- AI-generated responses may occasionally be inconsistent.
- Distress detection cannot guarantee identification of every distress situation.
- Internet connectivity and Gemini API availability are required.
- Educational feedback has not been clinically validated.
- The current prototype focuses on a single healthcare training scenario.

## Future Enhancements

- Multiple virtual patient personalities.
- Additional healthcare training scenarios.
- Multilingual voice interaction.
- Instructor dashboard.
- Student performance analytics.
- Improved accessibility.
- More robust speech recognition.
- Evaluation with qualified healthcare educators.
- Secure production deployment.

## Disclaimer

CareTalk is an educational prototype intended for simulated healthcare communication training.

It is not a medical diagnostic tool, clinical decision-support system, emergency service or replacement for qualified healthcare professionals.

AI-generated educational feedback should be reviewed by qualified trainers.

## Developer

**Harini Sri K B**

M.Tech — Computer Science and Engineering

GitHub: [harinisrikb](https://github.com/harinisrikb)

---

Developed to explore the application of generative AI in healthcare education, empathetic communication and responsible AI systems.
