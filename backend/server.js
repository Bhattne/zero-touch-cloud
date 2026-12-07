const express = require("express");
const cors = require("cors");
require("dotenv").config();

const commandRoutes = require("./routes/command");
const metricsRoutes = require("./routes/metrics");
const lbRoutes = require("./routes/lb");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/command", (req, res, next) => {
  const code = process.env.ACCESS_CODE;
  if (code && req.headers["x-access-code"] !== code)
    return res.status(401).json({ error: "Wrong or missing access code" });
  next();
});
app.use("/api/command", commandRoutes);
app.use("/api/metrics", metricsRoutes);
app.use("/api/lb", lbRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});