const express = require('express');
const router = express.Router();
const { getCpuHistory } = require('../services/cloudService');

router.get('/', async (req, res) => {
  try {
    const history = await getCpuHistory();
    res.json({ history });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;