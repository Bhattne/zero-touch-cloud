const express = require('express');
const router = express.Router();
const { interpretCommand, explainDiagnostics } = require('../services/geminiService');
const { executeAction } = require('../services/cloudService');

router.post('/', async (req, res) => {
  try {
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({ error: 'Command text is required' });
    }

    const interpreted = await interpretCommand(text);
    const result = await executeAction(interpreted.action, interpreted.value);

    // If it's a diagnosis, get Gemini to explain the raw data in plain English
    let diagnosisExplanation = null;
    if (interpreted.action === 'diagnose_server' && result.success) {
      diagnosisExplanation = await explainDiagnostics(result.diagnostics);
    }

    res.json({
      originalCommand: text,
      interpretedAction: interpreted,
      result,
      diagnosisExplanation,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;