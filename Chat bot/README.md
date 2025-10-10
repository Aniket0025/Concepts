# ChatBot-ML

A simple Machine Learning-based chatbot using TF-IDF + Logistic Regression trained on `data/intents.json`.

## Project Structure
```
Chat bot/
├─ data/
│  └─ intents.json
├─ models/
│  ├─ vectorizer.joblib (generated)
│  ├─ classifier.joblib (generated)
│  ├─ labels.json (generated)
│  └─ responses.json (generated)
├─ src/
│  ├─ utils.py
│  ├─ train.py
│  └─ chat.py
├─ requirements.txt
└─ README.md
```

## Setup (Windows)
1. Create and activate a virtual environment:
   ```powershell
   python -m venv venv
   .\venv\Scripts\activate
   ```

2. Install dependencies:
   ```powershell
   pip install -r requirements.txt
   ```

## Train the model
```powershell
python src/train.py
```
This will print evaluation metrics and save artifacts under `models/`.

## Chat with the bot
```powershell
python src/chat.py
```
- Type your message and press Enter.
- Type `quit` or `exit` to stop.
- Confidence threshold can be changed via env var:
  ```powershell
  set CHATBOT_CONF_THRESHOLD=0.7
  python src/chat.py
  ```

## Customize the dataset
Edit `data/intents.json`. Each intent must have:
```json
{
  "tag": "greeting",
  "patterns": ["Hi", "Hello"],
  "responses": ["Hello!", "Hi there!"]
}
```
After changes, re-run training.

## Notes
- Vectorizer uses unigrams+bigram TF-IDF with English stopwords.
- Classifier is Logistic Regression with `max_iter=1000`.
- Minimal regex-based normalization is applied; feel free to extend `normalize_text()` in `src/utils.py`.
