import express from "express";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import "dotenv/config";
import eventBus from "./eventBus.js";
import { initState, processMessage } from "./handleMessage.js";
import { logError } from "./logger.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(express.json());
app.use(express.static(join(__dirname, "../public")));

let state = initState("CUST-001");
let busy = false;

app.post("/api/chat", async (req, res) => {
  const { message } = req.body;
  if (!message || typeof message !== "string" || !message.trim()) {
    return res.status(400).json({ error: "message is required" });
  }

  if (busy) {
    return res.status(409).json({ error: "Processing another message, please wait" });
  }

  busy = true;
  const events = [];

  const collector = (event) => events.push(event);
  eventBus.on("event", collector);

  try {
    await processMessage(state, message.trim());
  } catch (err) {
    logError(`Error: ${err.message}`);
  } finally {
    eventBus.off("event", collector);
    busy = false;
  }

  res.json({ events, activeAgent: state.activeAgent });
});

app.post("/api/reset", (_req, res) => {
  state = initState("CUST-001");
  res.json({ ok: true });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\x1b[36m╔═══════════════════════════════════════╗\x1b[0m`);
  console.log(`\x1b[36m║  TechStore Support Hub — Web Mode     ║\x1b[0m`);
  console.log(`\x1b[36m╚═══════════════════════════════════════╝\x1b[0m`);
  console.log(`Open http://localhost:${PORT} in your browser\n`);
});
