
import uuid
import time
from threading import Lock

from flask import Flask, render_template, request, jsonify
from ai_engine import MargaretSession

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 16 * 1024

sessions = {}
sessions_lock = Lock()

SESSION_TIMEOUT = 3600
MAX_SESSIONS = 100


def cleanup_sessions():
    now = time.time()

    expired = [
        sid for sid, data in sessions.items()
        if now - data["updated_at"] > SESSION_TIMEOUT
        and not data["lock"].locked()
    ]

    for sid in expired:
        sessions.pop(sid, None)


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/api/status")
def status():
    return jsonify({
        "status": "online",
        "application": "CareTalk V3",
        "resident": "Margaret"
    })


@app.route("/api/session/start", methods=["POST"])
def start_session():

    with sessions_lock:
        cleanup_sessions()

        if len(sessions) >= MAX_SESSIONS:
            return jsonify({
                "error": "Too many active sessions."
            }), 503

        session_id = str(uuid.uuid4())
        margaret = MargaretSession()

        sessions[session_id] = {
            "engine": margaret,
            "created_at": time.time(),
            "updated_at": time.time(),
            "lock": Lock(),
            "feedback": None
        }

    return jsonify({
        "session_id": session_id,
        "speaker": "Margaret",
        "reply": margaret.opening(),
        "status": "active",
        "ended": False
    })


@app.route("/api/session/message", methods=["POST"])
def send_message():

    data = request.get_json(silent=True) or {}

    if not isinstance(data, dict):
        return jsonify({"error": "Invalid request."}), 400

    session_id = data.get("session_id")
    message = data.get("message", "")

    if not isinstance(session_id, str):
        return jsonify({"error": "Invalid session."}), 400

    if not isinstance(message, str) or not message.strip():
        return jsonify({
            "error": "Please enter a message."
        }), 400

    message = message.strip()

    if len(message) > 1000:
        return jsonify({
            "error": "Message is too long."
        }), 400

    with sessions_lock:
        cleanup_sessions()
        session = sessions.get(session_id)

        if session is None:
            return jsonify({
                "error": "Session not found or expired."
            }), 404

        if not session["lock"].acquire(blocking=False):
            return jsonify({
                "error": "Please wait for Margaret to respond."
            }), 409

        session["updated_at"] = time.time()

    try:
        result = session["engine"].turn(message)
        session["updated_at"] = time.time()
        return jsonify(result)

    finally:
        session["lock"].release()


@app.route("/api/session/end", methods=["POST"])
def end_session():

    data = request.get_json(silent=True) or {}

    if not isinstance(data, dict):
        return jsonify({"error": "Invalid request."}), 400

    session_id = data.get("session_id")

    if not isinstance(session_id, str):
        return jsonify({"error": "Invalid session."}), 400

    with sessions_lock:
        cleanup_sessions()
        session = sessions.get(session_id)

        if session is None:
            return jsonify({
                "error": "Session not found or expired."
            }), 404

        if not session["lock"].acquire(blocking=False):
            return jsonify({
                "error": "Please wait for the current response."
            }), 409

        session["updated_at"] = time.time()

    try:
        engine = session["engine"]

        if session["feedback"] is None:
            session["feedback"] = engine.feedback()

        duration = round(
            time.time() - session["created_at"], 2
        )

        return jsonify({
            "feedback": session["feedback"],
            "usage": engine.usage(),
            "duration_seconds": duration,
            "status": "paused" if engine.paused else "completed",
            "ended": True
        })

    finally:
        session["lock"].release()


@app.after_request
def prevent_caching(response):
    if request.path.startswith("/api/"):
        response.headers["Cache-Control"] = "no-store"
    return response


if __name__ == "__main__":
    app.run(
        host="127.0.0.1",
        port=5000,
        debug=False
    )
