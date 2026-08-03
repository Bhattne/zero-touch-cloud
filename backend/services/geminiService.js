const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

async function interpretCommand(userText) {
  const prompt = `
You are a cloud infrastructure assistant.

Convert the user's plain English command into JSON.

Possible actions:
- start_server
- stop_server
- resize_storage
- check_status
- diagnose_server  (use this when user asks things like "why is my server slow", "diagnose issue", "what's wrong", "is something wrong with my server")

User command:
"${userText}"

Return ONLY valid JSON, nothing else:

{
  "action": "",
  "value": null,
  "explanation": ""
}
`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
    });

    const text = response.text;

    const cleaned = text
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    return JSON.parse(cleaned);
  } catch (err) {
    console.error("Gemini Error:", err);
    throw err;
  }
}

// New function: takes raw diagnostic data and asks Gemini to explain it in plain English
async function explainDiagnostics(diagnosticData) {
  const prompt = `
You are a cloud infrastructure assistant helping a non-technical user understand their server's health.

Here is the raw diagnostic data:
${JSON.stringify(diagnosticData)}

Based on this data:
1. Explain in 1-2 simple sentences whether the server is healthy or has an issue.
2. If there's a potential issue (e.g. very high CPU like above 80%, or system/instance status not "ok"), explain what it likely means and suggest one clear action.
3. If everything looks fine, just say so clearly and reassuringly.

Return ONLY valid JSON, nothing else:
{
  "healthy": true or false,
  "summary": "",
  "suggestion": ""
}
`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
    });

    const text = response.text;
    const cleaned = text.replace(/```json/g, "").replace(/```/g, "").trim();
    return JSON.parse(cleaned);
  } catch (err) {
    console.error("Gemini Diagnosis Error:", err);
    throw err;
  }
}

module.exports = { interpretCommand, explainDiagnostics };