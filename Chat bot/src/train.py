from pathlib import Path
import os
import json
import random

import joblib
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.svm import LinearSVC
from sklearn.calibration import CalibratedClassifierCV
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix

from utils import (
    DATA_DIR,
    MODELS_DIR,
    VEC_PATH,
    MODEL_PATH,
    LABELS_PATH,
    RESPONSES_PATH,
    load_intents,
    normalize_text,
)


def main():
    dataset_env = os.getenv("CHATBOT_DATASET_PATH")
    intents_path = Path(dataset_env) if dataset_env else (DATA_DIR / "intents.json")
    if not intents_path.exists():
        raise FileNotFoundError(f"Dataset not found at {intents_path}")

    X_texts, y_labels, responses_map = load_intents(intents_path)

    # Train/val split
    labels_set = sorted(set(y_labels))
    n_samples = len(y_labels)
    n_classes = len(labels_set)
    # Ensure at least one sample per class in the test set when using stratify
    test_size = max(int(n_samples * 0.2), n_classes)
    X_train, X_test, y_train, y_test = train_test_split(
        X_texts, y_labels, test_size=test_size, random_state=42, stratify=y_labels
    )

    # Vectorizer: keep stop words and include trigrams to capture short phrases precisely
    vectorizer = TfidfVectorizer(
        ngram_range=(1, 3),
        min_df=1,
        stop_words=None,
    )
    X_train_vec = vectorizer.fit_transform(X_train)
    X_test_vec = vectorizer.transform(X_test)

    # Classifier: Calibrated LinearSVC for robust margin-based classification with probabilities
    base_svc = LinearSVC(class_weight="balanced")
    clf = CalibratedClassifierCV(base_svc, method="sigmoid", cv=2)
    clf.fit(X_train_vec, y_train)

    # Evaluation
    y_pred = clf.predict(X_test_vec)
    acc = accuracy_score(y_test, y_pred)
    print(f"Accuracy: {acc:.3f}")
    print("\nClassification Report:\n", classification_report(y_test, y_pred))
    print("Confusion Matrix:\n", confusion_matrix(y_test, y_pred))

    # Persist artifacts
    MODELS_DIR.mkdir(parents=True, exist_ok=True)
    joblib.dump(vectorizer, VEC_PATH)
    joblib.dump(clf, MODEL_PATH)

    labels = labels_set
    with open(LABELS_PATH, "w", encoding="utf-8") as f:
        json.dump(labels, f, ensure_ascii=False, indent=2)

    # Persist responses map for inference
    with open(RESPONSES_PATH, "w", encoding="utf-8") as f:
        json.dump(responses_map, f, ensure_ascii=False, indent=2)

    print(f"\nSaved vectorizer to {VEC_PATH}")
    print(f"Saved classifier to {MODEL_PATH}")
    print(f"Saved labels to {LABELS_PATH}")
    print(f"Saved responses to {RESPONSES_PATH}")


if __name__ == "__main__":
    main()
