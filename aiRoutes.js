import { Router } from "express";
import { generateStudyContent } from "../services/aiService.js";

const router = Router();

const validActions = new Set([
  "chat", "summarize", "quiz", "explain", "planner", "flashcards"
]);

router.post("/", async (req, res) => {
  try {
    const { action, input, language } = req.body ?? {};

    if (!validActions.has(action)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid study tool."
      });
    }

    if (typeof input !== "string" || !input.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter a question, topic or study notes."
      });
    }

    if (input.length > 12000) {
      return res.status(413).json({
        success: false,
        message: "Your input is too long. Please keep it under 12,000 characters."
      });
    }

    const selectedLanguage = language === "English" ? "English" : "Sinhala";
    const result = await generateStudyContent(action, input.trim(), selectedLanguage);

    return res.json({ success: true, result });
  } catch (error) {
    console.error("AI request failed:", error.message);
    return res.status(500).json({
      success: false,
      message: error.publicMessage || "The AI service could not complete your request. Check your API key, model name and quota."
    });
  }
});

export default router;
