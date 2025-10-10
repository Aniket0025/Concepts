import json
import os
import random
from pathlib import Path

import joblib
from colorama import Fore, Style, init

from utils import (
    MODELS_DIR,
    VEC_PATH,
    MODEL_PATH,
    RESPONSES_PATH,
    normalize_text,
)


def load_artifacts():
    if not VEC_PATH.exists() or not MODEL_PATH.exists() or not RESPONSES_PATH.exists():
        raise FileNotFoundError(
            "Model artifacts not found. Please run training first: python src/train.py"
        )
    vectorizer = joblib.load(VEC_PATH)
    clf = joblib.load(MODEL_PATH)
    with open(RESPONSES_PATH, "r", encoding="utf-8") as f:
        responses_map = json.load(f)
    return vectorizer, clf, responses_map


def predict_intent(vectorizer, clf, text: str):
    X = vectorizer.transform([normalize_text(text)])
    if hasattr(clf, "predict_proba"):
        probs = clf.predict_proba(X)[0]
        best_idx = probs.argmax()
        best_label = clf.classes_[best_idx]
        best_prob = probs[best_idx]
        return best_label, float(best_prob)
    else:
        # Fallback if classifier has no predict_proba
        label = clf.predict(X)[0]
        return label, 1.0


def main():
    init(autoreset=True)

    threshold = float(os.getenv("CHATBOT_CONF_THRESHOLD", 0.3))
    vectorizer, clf, responses_map = load_artifacts()

    print(Fore.CYAN + "ChatBot-ML is ready! Type 'quit' or 'exit' to stop.")
    while True:
        user = input(Fore.YELLOW + "You: " + Style.RESET_ALL)
        if user.strip().lower() in {"quit", "exit"}:
            print(Fore.CYAN + "Bot: Goodbye! 👋")
            break
        if not user.strip():
            continue

        tag, prob = predict_intent(vectorizer, clf, user)
        if prob >= threshold and tag in responses_map and responses_map[tag]:
            reply = random.choice(responses_map[tag])
            print(Fore.GREEN + f"Bot [{tag} | {prob:.2f}]: " + Style.RESET_ALL + reply)
        else:
            # Fallback behavior
            fb_responses = responses_map.get("fallback", [
                "I'm not sure I understood that. Could you rephrase?"
            ])
            reply = random.choice(fb_responses)
            print(Fore.GREEN + f"Bot [fallback | {prob:.2f}]: " + Style.RESET_ALL + reply)


if __name__ == "__main__":
    main()
