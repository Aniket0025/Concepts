import json
import re
from pathlib import Path
from typing import Dict, List, Tuple

# Paths
BASE_DIR = Path(__file__).resolve().parents[1]
DATA_DIR = BASE_DIR / "data"
MODELS_DIR = BASE_DIR / "models"
MODELS_DIR.mkdir(parents=True, exist_ok=True)

VEC_PATH = MODELS_DIR / "vectorizer.joblib"
MODEL_PATH = MODELS_DIR / "classifier.joblib"
LABELS_PATH = MODELS_DIR / "labels.json"
RESPONSES_PATH = MODELS_DIR / "responses.json"


def normalize_text(text: str) -> str:
    """Lowercase, expand common contractions, remove punctuation and extra whitespace."""
    text = text.lower()
    # Expand common contractions
    contractions = {
        "what's": "what is",
        "what’s": "what is",
        "who's": "who is",
        "who’s": "who is",
        "you're": "you are",
        "you’re": "you are",
        "i'm": "i am",
        "i’m": "i am",
        "don't": "do not",
        "don’t": "do not",
        "can't": "cannot",
        "can’t": "cannot",
        "it's": "it is",
        "it’s": "it is",
        "that's": "that is",
        "that’s": "that is",
        "ur": "your",
        "u": "you",
    }
    for k, v in contractions.items():
        text = re.sub(rf"\b{k}\b", v, text)
    # Keep alphanumerics and spaces
    text = re.sub(r"[^a-z0-9\s]", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


def load_intents(path: Path) -> Tuple[List[str], List[str], Dict[str, List[str]]]:
    """Load intents from JSON, return patterns, labels, and responses map."""
    with path.open("r", encoding="utf-8") as f:
        data = json.load(f)
    patterns: List[str] = []
    labels: List[str] = []
    responses_map: Dict[str, List[str]] = {}
    for intent in data.get("intents", []):
        tag = intent.get("tag")
        pats = intent.get("patterns", [])
        resps = intent.get("responses", [])
        if not tag or not pats:
            continue
        responses_map[tag] = resps
        for p in pats:
            patterns.append(normalize_text(p))
            labels.append(tag)
    return patterns, labels, responses_map
