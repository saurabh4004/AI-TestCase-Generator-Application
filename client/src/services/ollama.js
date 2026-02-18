import { SYSTEM_PROMPT } from './templates';

const API_BASE = '/api';

export async function checkOllamaStatus() {
    try {
        const response = await fetch(`${API_BASE}/tags`);
        if (!response.ok) return "offline";
        const data = await response.json();
        // Check if deepseek-r1:8b is available
        const models = ["qwen2.5:0.5b", "deepseek-r1:8b"];
        const hasModel = data.models.some(m => models.some(target => m.name.includes(target)));
        return hasModel ? "ready" : "model_missing";
    } catch (error) {
        console.error("Ollama connection failed:", error);
        return "offline";
    }
}

export async function generateTestCases(input) {
    const prompt = `${SYSTEM_PROMPT}\n\nRequirements:\n${input}`;

    try {
        const response = await fetch(`${API_BASE}/generate`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                model: "qwen2.5:0.5b",
                prompt: prompt,
                stream: false,
                format: "json"
            })
        });

        if (!response.ok) {
            throw new Error(`API Error: ${response.statusText}`);
        }

        const data = await response.json();

        let cleanedResponse = data.response.trim();
        // Remove markdown code blocks if present
        if (cleanedResponse.startsWith("```")) {
            cleanedResponse = cleanedResponse.replace(/^```json\s*/, "").replace(/^```\s*/, "").replace(/```$/, "").trim();
        }

        try {
            return JSON.parse(cleanedResponse);
        } catch (parseError) {
            console.error("JSON Parse Error:", parseError);
            console.log("Raw Response:", data.response);
            throw new Error("Failed to parse AI response. Check console for raw output.");
        }
    } catch (error) {
        console.error("Generation failed:", error);
        throw error;
    }
}
