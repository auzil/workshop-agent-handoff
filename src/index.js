import readline from "readline";
import { initState, processMessage } from "./handleMessage.js";
import { logUser, logError } from "./logger.js";

async function main() {
  console.log("\x1b[36m╔═══════════════════════════════════════╗\x1b[0m");
  console.log("\x1b[36m║  TechStore Customer Support Hub       ║\x1b[0m");
  console.log("\x1b[36m║  Multi-Agent System with Handoff      ║\x1b[0m");
  console.log("\x1b[36m╚═══════════════════════════════════════╝\x1b[0m");
  console.log("Type your message or 'exit' to quit.\n");

  const state = initState("CUST-001");

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const prompt = () => {
    rl.question("\nYou: ", async (input) => {
      const userMessage = input.trim();

      if (!userMessage) {
        prompt();
        return;
      }

      if (userMessage.toLowerCase() === "exit" || userMessage.toLowerCase() === "quit") {
        console.log("Goodbye!");
        rl.close();
        return;
      }

      logUser(userMessage);

      try {
        await processMessage(state, userMessage);
      } catch (err) {
        logError(`Error: ${err.message}`);
      }

      prompt();
    });
  };

  prompt();
}

main();
