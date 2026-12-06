import express from "express";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());
app.use(express.static("public"));

app.post("/api/chat", async (req, res) => {
  try {
    const { messages } = req.body;

    if (!Array.isArray(messages)) {
      return res.status(400).json({ error: "Messaggi non validi" });
    }

    if (!process.env.AI_API_KEY) {
      return res.status(503).json({ error: "AI non configurata" });
    }

    const response = await fetch(
      `${process.env.AI_BASE_URL}/chat/completions`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.AI_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: process.env.AI_MODEL,
          messages: [
            {
              role: "system",
              content: "Sei AI44. Parla italiano, sii diretta, chiara e disponibile."
            },
            ...messages.slice(-20)
          ]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(502).json({ error: "Errore del servizio AI" });
    }

    res.json({
      answer: data.choices[0].message.content
    });
  } catch {
    res.status(500).json({ error: "Errore del server" });
  }
});

app.listen(process.env.PORT || 3000);