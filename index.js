import express from "express";
import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());
app.use(express.static("public"));

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function planningAgent(userRequest) {
    console.log(`\n Request: ${userRequest}`);

    const model = genAI.getGenerativeModel({ model: "gemini-3.1-flash-lite" });

    const prompt = `
    You are a Strategic Planning Agent. 
    Break down this request into a clear step-by-step plan.
    User Request: "${userRequest}"
    Respond ONLY with a JSON object:
    {
      "original_request": "string",
      "steps": ["step 1", "step 2", "step 3"],
      "estimated_difficulty": "Easy/Medium/Hard"
    }
    `;

    try {
        const result = await model.generateContent(prompt);
        const text = result.response.text();

        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (!jsonMatch) throw new Error("AI didn't return a valid JSON");

        const plan = JSON.parse(jsonMatch[0]);
        return plan;

    } catch (error) {
        console.error("Agent logic error:", error.message);
        throw error;
    }
}

app.post("/api/plan", async (req, res) => {
    try {
        const { userRequest } = req.body;
        if (!userRequest) return res.status(400).json({ error: "No input provided" });

        const result = await planningAgent(userRequest);
        res.json(result);

    } catch (error) {
        res.status(500).json({ error: "Failed to build the plan. Try again." });
    }
});

const PORT = process.env.PORT
app.listen(PORT, () => {
    console.log(` Planning Server is running on http://localhost:${PORT}`);
});