\# CareTalk — AI-Powered Healthcare Communication Simulator



!\[Python](https://img.shields.io/badge/Python-3.12-blue)

!\[Flask](https://img.shields.io/badge/Flask-Web\_Framework-black)

!\[Gemini](https://img.shields.io/badge/Google-Gemini\_AI-4285F4)

!\[Status](https://img.shields.io/badge/Status-Prototype-green)



\## Overview



CareTalk is an AI-powered healthcare communication training simulator designed to help healthcare students develop empathy, patient-centred communication, consent awareness and professional caregiving skills through interactive conversations with a fictional virtual patient.



The application introduces \*\*Margaret\*\*, an AI-powered patient who expresses concerns about personal care and the possibility of slipping during a shower. Students interact with Margaret in a simulated healthcare environment and receive AI-generated educational feedback.



\## Key Features



\- \*\*AI Patient Simulation:\*\* Interactive conversations with a fictional virtual patient.

\- \*\*Context-Aware Conversations:\*\* Maintains conversation history throughout each session.

\- \*\*Distress Detection:\*\* Combines rule-based detection with AI-based distress assessment.

\- \*\*Safety Intervention:\*\* Pauses the simulation when significant student distress is detected.

\- \*\*Automated Feedback:\*\* Evaluates student communication, empathy, consent and dignity.

\- \*\*Structured AI Responses:\*\* Uses JSON response schemas for consistent response handling.

\- \*\*API Reliability:\*\* Automatically retries temporary Gemini API failures.

\- \*\*Token Monitoring:\*\* Tracks input, output and thinking token usage.

\- \*\*Session Management:\*\* Includes input validation, conversation limits and session termination.

\- \*\*Web Interface:\*\* Provides a browser-based interactive simulation experience.



\## Technology Stack



| Component | Technology |

|---|---|

| Programming Language | Python |

| Backend | Flask |

| AI Integration | Google Gemini API |

| AI SDK | Google Gen AI SDK |

| Frontend | HTML, CSS, JavaScript |

| Configuration | Python dotenv |

| Testing | Pytest |

| Version Control | Git and GitHub |



\## System Architecture



```mermaid

flowchart TD

&#x20;   A\[Healthcare Student] --> B\[CareTalk Web Interface]

&#x20;   B --> C\[Flask Backend]

&#x20;   C --> D\[Safety and Distress Detection]

&#x20;   D -->|Distress Detected| E\[Pause Session and Recommend Trainer Support]

&#x20;   D -->|Safe Input| F\[Margaret AI Engine]

&#x20;   F --> G\[Google Gemini API]

&#x20;   G --> H\[Structured Response]

&#x20;   H --> I{AI Distress Detected?}

&#x20;   I -->|Yes| E

&#x20;   I -->|No| J\[Margaret Response]

&#x20;   J --> B

&#x20;   C --> K\[Educational Feedback Engine]

&#x20;   K --> G

```



\## Project Structure



```text

CareTalk/

├── app.py

├── ai\_engine.py

├── prompts.py

├── safety.py

├── check\_models.py

├── test\_margaret.py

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

&#x20;   ├── test\_api.py

&#x20;   ├── test\_engine.py

&#x20;   └── test\_safety.py

```



\## Core Modules



| File | Purpose |

|---|---|

| app.py | Flask application and backend integration |

| ai\_engine.py | Gemini integration, conversation management and feedback generation |

| prompts.py | AI patient persona and feedback instructions |

| safety.py | Distress detection and safety responses |

| check\_models.py | Gemini model checking |

| tests/ | Automated API, AI engine and safety testing |



\## Installation and Setup



\### 1. Clone the repository



```bash

git clone https://github.com/harinisrikb/CareTalk.git

cd CareTalk

```



\### 2. Create a virtual environment



```powershell

python -m venv .venv

.\\.venv\\Scripts\\Activate.ps1

```



\### 3. Install dependencies



```bash

pip install -r requirements.txt

```



\### 4. Configure environment variables



Create a `.env` file using `.env.example` as a reference.



```env

GEMINI\_API\_KEY=your\_api\_key\_here

GEMINI\_MODEL=gemini-3.5-flash-lite

```



Obtain a Gemini API key from Google AI Studio. Select a model available to your account.



Never commit API keys to GitHub.



\### 5. Run the application



```bash

python app.py

```



Open the local application URL displayed in the terminal.



\## Safety Mechanisms



CareTalk incorporates a layered safety approach:



\- Rule-based distress detection.

\- AI-based distress assessment.

\- Automatic simulation pause.

\- Recommendation to seek trainer support.

\- Input validation and conversation limits.

\- Instructions to resist attempts to override the simulated patient role.

\- Suppression of automated assessment for sessions paused due to distress.

\- Graceful handling of AI service failures.



These mechanisms are intended to support safer educational simulations but cannot guarantee detection of every distress situation.



\## Testing



The project includes automated tests covering:



\- API functionality

\- AI conversation engine

\- Safety and distress detection

\- Session behaviour



Run the test suite using:



```bash

python -m pytest tests/ -v

```



\## Future Enhancements



\- Voice-based patient interaction.

\- Multiple virtual patient personalities.

\- Additional healthcare training scenarios.

\- Multilingual communication.

\- Instructor dashboard.

\- Student performance analytics.

\- Accessibility improvements.



\## Disclaimer



CareTalk is an educational prototype intended for simulated healthcare communication training. It is not a medical diagnostic tool, clinical decision-support system, emergency service or replacement for qualified healthcare professionals.



Do not enter real patient information or confidential medical records. AI-generated feedback should be reviewed by qualified trainers.



\## Developer



\*\*Harini Sri K B\*\*



M.Tech — Computer Science and Engineering



GitHub: \[harinisrikb](https://github.com/harinisrikb)



\---



Developed to explore the application of generative AI in healthcare education, empathetic communication and responsible AI systems.

