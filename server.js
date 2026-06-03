
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

console.log("🔑 GROQ API:", process.env.GROQ_API_KEY ? "CARGADA" : "NO CARGADA");

app.post("/cuento", async (req, res) => {
  const { nombre, idea } = req.body;

  const prompt = `
Crea un cuento mágico para niños.

Protagonista: ${nombre}
Idea: ${idea}

El cuento debe ser emocionante, creativo y tener un final bonito.
`;

  try {
    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${process.env.GROQ_API_KEY}`
        },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          messages: [
            {
              role: "user",
              content: prompt
            }
          ],
          temperature: 0.9,
          max_tokens: 1200
        })
      }
    );

    const data = await response.json();

    if (data.error) {
      console.log("❌ ERROR GROQ:", data.error);

      return res.json({
        cuento: "❌ Error en Groq. Revisa la API key."
      });
    }

    const cuento = data?.choices?.[0]?.message?.content;

    if (!cuento) {
      console.log(data);

      return res.json({
        cuento: "❌ No se pudo generar el cuento."
      });
    }

    res.json({ cuento });

  } catch (error) {
    console.error(error);

    res.json({
      cuento: "❌ Error del servidor."
    });
  }
});

app.listen(3000, () => {
  console.log("🚀 Servidor en http://localhost:3000");
});