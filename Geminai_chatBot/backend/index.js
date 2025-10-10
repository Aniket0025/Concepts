// index.mjs
// -----------------------------
// 🌟 Simple Express + Gemini AI backend
// -----------------------------

// 1️⃣ Import required packages
import { GoogleGenAI } from '@google/genai'; // Gemini SDK
import cors from 'cors'; // allows frontend (React, etc.) to talk to backend
import 'dotenv/config'; // loads variables (like GEMINI_API_KEY) from .env file
import express from 'express'; // web server framework

// 2️⃣ Set server port (use 3000 if PORT not given in .env)
const PORT = process.env.PORT || 3000;

// 3️⃣ Check if API key is available
if (!process.env.GEMINI_API_KEY) {
  console.error('❌ Missing GEMINI_API_KEY in .env file!');
  process.exit(1); // stop the server if key not found
}

// 4️⃣ Create Gemini AI client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY, // using our key
});

// 5️⃣ Create Express app
const app = express();
app.use(cors()); // allow frontend access
app.use(express.json()); // allow JSON request body

// 6️⃣ Health check route (to test if backend is running)
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Gemini backend is running 🚀' });
});

// 7️⃣ Main chat route
app.post('/chat', async (req, res) => {
  try {
    // Extract "message" from frontend request body
    const { message } = req.body;

    // Validation: message must be provided
    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Please send a text message!' });
    }

    // Choose which Gemini model to use
    const modelId = 'gemini-2.5-flash'; // fast and free (for most users)

    // 8️⃣ Ask Gemini for a response
    const response = await ai.models.generateContent({
      model: modelId,
      contents: message, // just send user message
    });

    // 9️⃣ Extract the AI's reply safely
    const reply = response?.text || "No reply received from Gemini.";

    // 1️⃣0️⃣ Send reply back to frontend
    res.json({ reply });

  } catch (error) {
    console.error('❌ Error while chatting:', error);
    res.status(500).json({ error: 'Something went wrong while connecting to Gemini API.' });
  }
});

// 1️⃣1️⃣ Start the server
app.listen(PORT, () => {
  console.log(`✅ Server is running on http://localhost:${PORT}`);
});
