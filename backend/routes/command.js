const express = require("express");
const router = express.Router();
const { interpretCommand, explainDiagnostics } = require("../services/geminiService");
const { executeAction } = require("../services/cloudService");
const lb = require("../services/loadBalancer");

router.post("/", async (req, res) => {
  try {
    const { text } = req.body;
    const action = await interpretCommand(text);

    let result;
    if (action.action === "balance_load") {
      result = lb.handle(action.value);
    } else {
      result = await executeAction(action.action, action.value);
    }

    let diagnosisExplanation = null;
    if (action.action === "diagnose_server" && result.success) {
      diagnosisExplanation = await explainDiagnostics(result.diagnostics);
    }

    res.json({
      originalCommand: text,
      interpretedAction: action,
      result,
      diagnosisExplanation,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;