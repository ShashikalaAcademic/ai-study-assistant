import { GoogleGenAI } from "@google/genai";

const promptBuilders = {
    chat: (input, language) =>
        `You are a friendly study assistant. Answer clearly with examples. Reply in ${language}.

Student question:
${input}`,

    summarize: (input, language) =>
        `Summarize these study notes in ${language}.
    Use headings, bullet points, key definitions and a short recap.

Study notes:
${input}`,

    quiz: (input, language) =>
        `Create 10 multiple-choice questions in ${language}.
    Give four options A-D and provide the answer key with explanations.

Topic or notes:
${input}`,

    explain: (input, language) =>
        `Explain this topic to a beginner in ${language}.
    Include simple steps and practical examples.

Topic:
${input}`,

    planner: (input, language) =>
        `Create a realistic 7-day study plan in ${language}.
    Include daily tasks, breaks and revision.

Student details:
${input}`,

    flashcards: (input, language) =>
        `Create 10 study flashcards in ${language}.
    Format each card with FRONT and BACK.

Topic or notes:
${input}`
};

export async function generateStudyContent(action, input, language = "English") {

    const apiKey = process.env.GEMINI_API_KEY;

    const model =
        process.env.GEMINI_MODEL || "gemini-flash-latest";

    const promptBuilder = promptBuilders[action];

    if (!promptBuilder) {
        throw new Error("Invalid AI action: " + action);
    }

    try {
        const ai = new GoogleGenAI({
            apiKey: apiKey
        });

        const response = await ai.models.generateContent({
            model: model,
            contents: promptBuilder(input, language)
        });

        if (!response.text) {
            throw new Error("Gemini returned an empty response.");
        }

        return response.text;

    } catch (error) {
        console.error("Gemini API Error:", error);
        throw error;
    }
}