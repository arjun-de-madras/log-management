const dotenv = require("dotenv");
const express = require("express");
const cors = require("cors");
const { driver } = require("./src/db/neo4j");
const migrate = require("./src/scripts/migrate");
const errorHandler = require("./src/middleware/errorHandler");
const { startAlertEngine } = require("./src/workers/alertEngine");

dotenv.config();

const authRoutes = require("./src/routes/auth");
const appRoutes = require("./src/routes/applications");
const logsRoutes = require("./src/routes/logs");
const alertRulesRoutes = require("./src/routes/alertRules");
const alertsRoutes = require("./src/routes/alerts");
const usersRoutes = require("./src/routes/users");
const statsRoutes = require("./src/routes/stats");

const app = express();
const port = Number(process.env.PORT || 4000);

const allowedOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
];

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);

app.use(express.json({ limit: "2mb" }));

app.get("/health", (req, res) => {
  res.json({ ok: true });
});

app.use("/api/auth", authRoutes);
app.use("/api/applications", appRoutes);
app.use("/api/logs", logsRoutes);
app.use("/api/alert-rules", alertRulesRoutes);
app.use("/api/alerts", alertsRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/stats", statsRoutes);

app.use(errorHandler);

let alertEngineInterval;

async function bootstrap() {
  await migrate();
  app.listen(port, () => {
    console.log(`RT-LMS API listening on port ${port}`);
  });
  alertEngineInterval = startAlertEngine();
}

bootstrap().catch(async (error) => {
  console.error("Failed to boot app", error);
  await driver.close();
  process.exit(1);
});

async function shutdown() {
  if (alertEngineInterval) {
    clearInterval(alertEngineInterval);
  }

  await driver.close();
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
