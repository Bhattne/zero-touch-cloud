const express = require('express');
const cors = require('cors');
require('dotenv').config();
const commandRoutes = require('./routes/command');
const metricsRoutes = require('./routes/metrics');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/command', commandRoutes);
app.use('/api/metrics', metricsRoutes);

app.get('/', (req, res) => {
  res.send('Zero-Touch Cloud Backend is running');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});