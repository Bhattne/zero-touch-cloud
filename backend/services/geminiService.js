const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const MODEL = "gemini-3.6-flash";

function withTimeout(promise, ms) {
  return Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error("Gemini timeout")), ms)
    ),
  ]);
}

function cleanJson(text) {
  return text.replace(/```json/g, "").replace(/```/g, "").trim();
}

// Backup: agar Gemini slow/down ho toh keywords se command samjho
function keywordFallback(userText) {
  const t = userText.toLowerCase();
  const note =   " (understood locally because Gemini was slow)";
    if (/(balanc|traffic|distribut)/.test(t))
    return { action: "balance_load", value: null, explanation: "Distributing traffic across the server pool." + note };

  if (/(diagnos|slow|wrong|problem|issue|health)/.test(t))
    return { action: "diagnose_server", value: null, explanation: "Running a health diagnosis on the server." + note };
  if (/(stop|shut|turn off|power off)/.test(t))
    return { action: "stop_server", value: null, explanation: "Stopping the server." + note };
  if (/(start|boot|turn on|power on|launch)/.test(t))
    return { action: "start_server", value: null, explanation: "Starting the server." + note };
  if (/(status|check|running|state)/.test(t))
    return { action: "check_status", value: null, explanation: "Checking the server status." + note };

  return null;
}

async function interpretCommand(userText) {
  const prompt = `
You are a cloud infrastructure assistant.

Convert the user's plain English command into JSON.

Possible actions:
- start_server
- stop_server
- resize_storage
- check_status
- diagnose_server  (use when user asks "why is my server slow", "diagnose issue", "what's wrong")
- balance_load  (use when user asks to balance load, distribute traffic, load balancing)
User command:
"${userText}"

Return ONLY valid JSON, nothing else:

{
  "action": "",
  "value": null,
  "explanation": ""
}
`;

  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const response = await withTimeout(
        ai.models.generateContent({ model: MODEL, contents: prompt }),
        8000
      );
      return JSON.parse(cleanJson(response.text));
    } catch (err) {
      console.error(`Gemini attempt ${attempt} failed:`, err.message);
    }
  }

  const fallback = keywordFallback(userText);
  if (fallback) return fallback;
  throw new Error("Could not understand the command. Try 'start my server' or 'check status'.");
}

async function explainDiagnostics(diagnosticData) {
  const prompt = `
You are a cloud infrastructure assistant helping a non-technical user understand their server's health.

Raw diagnostic data:
${JSON.stringify(diagnosticData)}

1. Explain in 1-2 simple sentences whether the server is healthy or has an issue.
2. If there is a potential issue (CPU above 80%, or system/instance status not "ok"), explain it and suggest one clear action.
3. If everything looks fine, say so reassuringly.

Return ONLY valid JSON:
{
  "healthy": true or false,
  "summary": "",
  "suggestion": ""
}
`;

  try {
    const response = await withTimeout(
      ai.models.generateContent({ model: MODEL, contents: prompt }),
      10000
    );
    return JSON.parse(cleanJson(response.text));
  } catch (err) {
    console.error("Gemini diagnosis failed, using local summary:", err.message);
    const cpu = parseFloat(diagnosticData.cpu);
    const ok =
      diagnosticData.instanceState === "running" &&
      diagnosticData.systemStatus === "ok" &&
      diagnosticData.instanceStatus === "ok" &&
      (isNaN(cpu) || cpu < 80);
    return {
      healthy: ok,
      summary: ok
        ? `Server is ${diagnosticData.instanceState} and all health checks pass. CPU is ${diagnosticData.cpu}.`
        : `Server may have an issue: state is ${diagnosticData.instanceState}, system check ${diagnosticData.systemStatus}, instance check ${diagnosticData.instanceStatus}, CPU ${diagnosticData.cpu}.`,
      suggestion: ok ? "No action needed." : "Check the instance in the AWS console or try restarting it.",
    };
  }
}

module.exports = { interpretCommand, explainDiagnostics };