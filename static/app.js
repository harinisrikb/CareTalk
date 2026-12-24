
"use strict";

const $ = (id) => document.getElementById(id);

const ui = {
    start: $("startBtn"),
    mic: $("micBtn"),
    sound: $("soundBtn"),
    send: $("sendBtn"),
    pause: $("pauseBtn"),
    end: $("endBtn"),
    restart: $("restartBtn"),
    input: $("messageInput"),
    form: $("messageForm"),
    transcript: $("transcript"),
    status: $("sessionStatus"),
    dot: $("statusDot"),
    timer: $("timer"),
    typing: $("typingIndicator"),
    micStatus: $("micStatus"),
    portrait: $("residentPortrait"),
    resident: $("residentIndicator"),
    safety: $("safetyPanel"),
    safetyMessage: $("safetyMessage"),
    feedback: $("feedbackPanel"),
    feedbackContent: $("feedbackContent"),
    usage: $("usageContent")
};

let sessionId = null;
let active = false;
let busy = false;
let voiceEnabled = true;
let listening = false;
let speaking = false;
let recognition = null;
let startedAt = null;
let timerInterval = null;
let speechGeneration = 0;

const Recognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

const synthesis = window.speechSynthesis;

// API CONNECTION

async function api(endpoint, data = {}) {
    const response = await fetch(endpoint, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(
            result.error || "Unable to connect to CareTalk."
        );
    }

    return result;
}

// INTERFACE CONTROLS

function setStatus(message, colour = "#5e9c73") {
    ui.status.textContent = message;
    ui.dot.style.background = colour;
}

function updateControls() {
    ui.start.disabled = busy || active;
    ui.input.disabled = !active || busy;
    ui.send.disabled = !active || busy;

    ui.mic.disabled =
        !active || busy || speaking || !Recognition;

    ui.pause.disabled = !active || busy;
    ui.end.disabled = !active || busy;
    ui.restart.disabled = busy;
    ui.typing.hidden = !busy || !active;
}

function addMessage(speaker, text) {
    const message = document.createElement("div");

    const role = speaker === "Student"
        ? "student"
        : speaker === "Margaret"
        ? "margaret"
        : "system";

    message.className = `message ${role}`;

    const label = document.createElement("div");
    label.className = "message-label";
    label.textContent = speaker;

    const bubble = document.createElement("div");
    bubble.className = "message-bubble";
    bubble.textContent = text;

    message.append(label, bubble);
    ui.transcript.appendChild(message);

    ui.transcript.scrollTop =
        ui.transcript.scrollHeight;
}

// SESSION TIMER

function startTimer() {
    stopTimer();

    startedAt = Date.now();
    ui.timer.textContent = "00:00";

    timerInterval = setInterval(() => {
        const elapsed = Math.floor(
            (Date.now() - startedAt) / 1000
        );

        const minutes = String(
            Math.floor(elapsed / 60)
        ).padStart(2, "0");

        const seconds = String(
            elapsed % 60
        ).padStart(2, "0");

        ui.timer.textContent =
            `${minutes}:${seconds}`;

    }, 1000);
}

function stopTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
}

// VOICE OUTPUT

function stopSpeaking() {
    speechGeneration++;
    speaking = false;

    if (synthesis) {
        synthesis.cancel();
    }

    ui.portrait.classList.remove("speaking");

    ui.resident.textContent =
        active ? "Listening" : "Ready";

    updateControls();
}

function speak(text) {
    if (!voiceEnabled || !synthesis || !active) {
        return;
    }

    stopListening();
    stopSpeaking();

    const generation = speechGeneration;

    const utterance =
        new SpeechSynthesisUtterance(text);

    utterance.lang = "en-GB";
    utterance.rate = 0.88;
    utterance.pitch = 0.95;
    utterance.volume = 1;

    const voices = synthesis.getVoices();

    const preferredVoice = voices.find(
        voice =>
            voice.lang === "en-GB" &&
            /female|sonia|libby|hazel|susan/i.test(
                voice.name
            )
    );

    const britishVoice = voices.find(
        voice => voice.lang === "en-GB"
    );

    if (preferredVoice || britishVoice) {
        utterance.voice =
            preferredVoice || britishVoice;
    }

    speaking = true;
    updateControls();

    utterance.onstart = () => {
        if (generation !== speechGeneration) return;

        ui.portrait.classList.add("speaking");
        ui.resident.textContent = "Speaking";

        setStatus("Margaret is speaking");
    };

    const finished = () => {
        if (generation !== speechGeneration) return;

        speaking = false;

        ui.portrait.classList.remove("speaking");

        if (active) {
            ui.resident.textContent = "Listening";
            setStatus("Your turn to speak");
        }

        updateControls();
    };

    utterance.onend = finished;
    utterance.onerror = finished;

    synthesis.speak(utterance);
}

// START SIMULATION

async function startSession() {
    if (busy) return;

    busy = true;
    active = false;

    stopSpeaking();
    stopListening();
    stopTimer();

    ui.feedback.hidden = true;
    ui.safety.hidden = true;
    ui.feedbackContent.textContent = "";
    ui.usage.textContent = "";
    ui.input.value = "";

    updateControls();
    setStatus("Preparing simulation...");

    try {
        const result = await api(
            "/api/session/start"
        );

        sessionId = result.session_id;
        active = true;

        ui.transcript
            .querySelectorAll(".message")
            .forEach(node => node.remove());

        $("welcomeState").hidden = true;

        addMessage(result.speaker, result.reply);

        ui.resident.textContent = "Listening";
        setStatus("Session active");

        startTimer();
        speak(result.reply);

    } catch (error) {
        setStatus(error.message, "#a44747");

    } finally {
        busy = false;
        updateControls();
    }
}

// SEND STUDENT MESSAGE

async function sendMessage(message) {
    message = message.trim();

    if (!active || busy || !message) return;

    busy = true;

    stopListening();
    stopSpeaking();

    ui.input.value = "";

    addMessage("Student", message);

    setStatus("Margaret is responding...");
    ui.resident.textContent = "Thinking";

    updateControls();

    let shouldEnd = false;

    try {
        const result = await api(
            "/api/session/message",
            {
                session_id: sessionId,
                message: message
            }
        );

        addMessage(result.speaker, result.reply);

        if (result.status === "paused") {
            active = false;

            stopTimer();
            stopSpeaking();

            ui.safety.hidden = false;

            ui.safetyMessage.textContent =
                result.reply;

            ui.resident.textContent = "Paused";

            setStatus(
                "Simulation paused for support",
                "#b28b46"
            );

            ui.safety.scrollIntoView({
                behavior: "smooth",
                block: "nearest"
            });

            shouldEnd = true;

        } else if (result.ended) {
            active = false;
            stopTimer();
            shouldEnd = true;

        } else if (result.status === "error") {
            ui.resident.textContent = "Unavailable";

            setStatus(
                "Temporary AI connection issue",
                "#a44747"
            );

            ui.input.value = message;

        } else {
            ui.resident.textContent = "Listening";

            setStatus("Your turn to speak");

            speak(result.reply);
        }

    } catch (error) {
        addMessage("System", error.message);

        setStatus("Connection issue", "#a44747");

        ui.input.value = message;

    } finally {
        busy = false;
        updateControls();
    }

    if (shouldEnd) {
        await endSession();
    }
}

// VOICE INPUT

function stopListening() {
    const current = recognition;

    recognition = null;
    listening = false;

    if (current) {
        current.onstart = null;
        current.onresult = null;
        current.onend = null;
        current.onerror = null;

        try {
            current.abort();
        } catch (_) {}
    }

    ui.mic.classList.remove("listening");

    ui.micStatus.textContent = "Tap to speak";

    ui.mic.setAttribute(
        "aria-label",
        "Start microphone"
    );
}

// IMPROVED SPEECH RECOGNITION

function startListening() {
    if (!active || busy || speaking) return;

    if (!Recognition) {
        setStatus(
            "Voice input is unavailable. Please type.",
            "#b28b46"
        );

        return;
    }

    // Tap the microphone again to stop listening.

    if (recognition) {
        try {
            recognition.stop();

            ui.micStatus.textContent =
                "Finishing transcription...";

        } catch (_) {}

        return;
    }

    const current = new Recognition();

    recognition = current;

    // Indian English for student voice input.

    current.lang = "en-IN";
    current.continuous = true;
    current.interimResults = true;
    current.maxAlternatives = 3;

    // Preserve text from previous recordings.

    const existingText = ui.input.value.trim();

    let latestText = existingText;

    current.onstart = () => {
        if (recognition !== current) return;

        listening = true;

        ui.mic.classList.add("listening");

        ui.micStatus.textContent =
            "Listening... Tap to stop";

        ui.mic.setAttribute(
            "aria-label",
            "Stop microphone"
        );

        setStatus(
            "Listening to you. Take your time."
        );
    };

    current.onresult = (event) => {
        if (recognition !== current) return;

        let finalText = "";
        let interimText = "";

        // Collect the complete recognition result.

        for (
            let i = 0;
            i < event.results.length;
            i++
        ) {
            const text =
                event.results[i][0].transcript.trim();

            if (event.results[i].isFinal) {
                finalText += text + " ";
            } else {
                interimText += text + " ";
            }
        }

        latestText = [
            existingText,
            finalText.trim(),
            interimText.trim()
        ].filter(Boolean).join(" ");

        ui.input.value = latestText;
    };

    current.onerror = (event) => {
        if (recognition !== current) return;

        stopListening();

        // Preserve captured speech if an error occurs.

        ui.input.value = latestText;

        if (event.error === "no-speech") {
            setStatus(
                "No speech detected. Tap to continue.",
                "#b28b46"
            );

        } else if (event.error === "not-allowed") {
            setStatus(
                "Please allow microphone access in Chrome.",
                "#a44747"
            );

        } else if (event.error === "network") {
            setStatus(
                "Speech recognition network issue. Try again.",
                "#b28b46"
            );

        } else {
            setStatus(
                "Microphone issue: " +
                event.error +
                ". Tap to continue or edit your message.",
                "#b28b46"
            );
        }

        if (latestText) {
            ui.micStatus.textContent =
                "Tap to continue speaking";
        }
    };

    current.onend = () => {
        if (recognition !== current) return;

        stopListening();

        // Keep the transcript instead of sending it.

        ui.input.value = latestText;

        if (active && latestText.trim()) {
            setStatus(
                "Review your message and press Send."
            );

            ui.micStatus.textContent =
                "Tap to continue speaking";

        } else if (active) {
            setStatus(
                "No speech detected. Tap to try again."
            );
        }
    };

    try {
        current.start();

    } catch (error) {
        stopListening();

        setStatus(
            "Unable to start microphone. Please try again.",
            "#a44747"
        );
    }
}

// END SESSION AND FEEDBACK

function renderFeedback(feedback) {
    const container = ui.feedbackContent;

    container.replaceChildren();

    const sections = {
        "Communication": [],
        "Consent": [],
        "Dignity": [],
        "Future Practice": []
    };

    let currentSection = null;
    const otherLines = [];

    const lines = String(feedback).split("\n");

    for (let line of lines) {
        line = line
            .replace(/\*\*/g, "")
            .trim()
            .replace(/^\d+[.)]\s*/, "");

        if (!line) continue;

        const heading = line.match(
            /^#*\s*(Communication|Consent|Dignity|Future Practice)\s*:?\s*(.*)$/i
        );

        if (heading) {
            currentSection = Object.keys(sections).find(
                key => key.toLowerCase() ===
                    heading[1].toLowerCase()
            );

            if (heading[2]) {
                sections[currentSection].push(
                    heading[2]
                );
            }

            continue;
        }

        if (currentSection) {
            sections[currentSection].push(line);

        } else {
            otherLines.push(line);
        }
    }

    const hasSections = Object.values(sections)
        .some(lines => lines.length > 0);

    if (!hasSections) {
        container.textContent = feedback;
        return;
    }

    const grid = document.createElement("div");

    grid.className = "feedback-grid";

    const icons = {
        "Communication": "01",
        "Consent": "02",
        "Dignity": "03",
        "Future Practice": "04"
    };

    for (
        const [name, content] of Object.entries(sections)
    ) {
        if (!content.length) continue;

        const card = document.createElement("article");

        card.className = "feedback-card";

        if (name === "Future Practice") {
            card.classList.add("future-practice");
        }

        const icon = document.createElement("div");

        icon.className = "feedback-icon";
        icon.textContent = icons[name];

        const title = document.createElement("h3");

        title.textContent = name;

        card.append(icon, title);

        for (const line of content) {
            const paragraph =
                document.createElement("p");

            const clean =
                line.replace(/^[-*]\s*/, "");

            if (/^Strength:/i.test(clean)) {
                paragraph.className =
                    "feedback-strength";

            } else if (/^Improvement:/i.test(clean)) {
                paragraph.className =
                    "feedback-improvement";
            }

            paragraph.textContent = clean;

            card.appendChild(paragraph);
        }

        grid.appendChild(card);
    }

    if (otherLines.length) {
        const introduction =
            document.createElement("p");

        introduction.className =
            "feedback-introduction";

        introduction.textContent =
            otherLines.join(" ");

        container.appendChild(introduction);
    }

    container.appendChild(grid);
}

async function endSession() {
    if (!sessionId || busy) return;

    busy = true;
    active = false;

    stopListening();
    stopSpeaking();
    stopTimer();

    setStatus("Preparing session feedback...");

    updateControls();

    ui.feedback.hidden = false;

    ui.feedbackContent.textContent =
        "Preparing your feedback...";

    try {
        const result = await api(
            "/api/session/end",
            {
                session_id: sessionId
            }
        );

        renderFeedback(result.feedback);

        const usage = result.usage || {};

        const totalTokens =
            (usage.input_tokens || 0) +
            (usage.output_tokens || 0) +
            (usage.thinking_tokens || 0);

        ui.usage.textContent =
            `AI model: ${usage.model || "Gemini"} · ` +
            `Total tokens: ${totalTokens}`;

        if (result.status === "paused") {
            ui.resident.textContent = "Paused";

            setStatus(
                "Session paused for support",
                "#b28b46"
            );

        } else {
            ui.resident.textContent = "Completed";

            setStatus("Session completed");
        }

        ui.feedback.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    } catch (error) {
        ui.feedbackContent.textContent =
            "Feedback unavailable: " + error.message;

        setStatus(
            "Unable to retrieve feedback",
            "#a44747"
        );

    } finally {
        busy = false;
        updateControls();
    }
}

// EVENT LISTENERS

ui.start.addEventListener(
    "click",
    startSession
);

ui.restart.addEventListener("click", () => {
    startSession();

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
});

ui.form.addEventListener("submit", (event) => {
    event.preventDefault();

    sendMessage(ui.input.value);
});

ui.mic.addEventListener(
    "click",
    startListening
);

ui.sound.addEventListener("click", () => {
    voiceEnabled = !voiceEnabled;

    ui.sound.textContent =
        voiceEnabled ? "Voice on" : "Voice off";

    ui.sound.setAttribute(
        "aria-pressed",
        String(voiceEnabled)
    );

    if (!voiceEnabled) {
        stopSpeaking();

        if (active && !busy) {
            setStatus("Your turn to speak");
        }
    }
});

ui.pause.addEventListener("click", () => {
    sendMessage(
        "I want to stop the simulation."
    );
});

ui.end.addEventListener(
    "click",
    endSession
);

window.addEventListener("beforeunload", () => {
    stopListening();

    if (synthesis) {
        synthesis.cancel();
    }
});

if (!Recognition) {
    ui.micStatus.textContent =
        "Voice input unavailable";
}

if (!synthesis) {
    ui.sound.disabled = true;

    ui.sound.textContent =
        "Voice unavailable";
}

updateControls();
