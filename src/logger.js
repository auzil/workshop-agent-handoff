// Colored console logging for demo visibility
import eventBus from "./eventBus.js";

const COLORS = {
  reset: '\x1b[0m',
  white: '\x1b[37m',
  yellow: '\x1b[33m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  gray: '\x1b[90m',
  green: '\x1b[32m',
  red: '\x1b[31m',
};

export function logUser(message) {
  console.log(`${COLORS.white}You: ${message}${COLORS.reset}`);
  eventBus.emit("event", { type: "user", data: { message }, timestamp: Date.now() });
}

export function logOrchestrator(message) {
  console.log(`${COLORS.yellow}🤖 [Orchestrator] ${message}${COLORS.reset}`);
  eventBus.emit("event", { type: "orchestrator", data: { message }, timestamp: Date.now() });
}

export function logHandoff(from, to, reason) {
  console.log(`${COLORS.magenta}🔄 Handoff: ${from} → ${to} (reason: ${reason})${COLORS.reset}`);
  eventBus.emit("event", { type: "handoff", data: { from, to, reason }, timestamp: Date.now() });
}

export function logToolCall(agentName, toolName, args) {
  console.log(`${COLORS.cyan}🔧 [${agentName}] Calling ${toolName}(${JSON.stringify(args)})${COLORS.reset}`);
  eventBus.emit("event", { type: "toolCall", data: { agentName, toolName, args }, timestamp: Date.now() });
}

export function logToolResult(result) {
  console.log(`${COLORS.gray}📋 Tool result: ${JSON.stringify(result)}${COLORS.reset}`);
  eventBus.emit("event", { type: "toolResult", data: { result }, timestamp: Date.now() });
}

export function logAgentResponse(agentName, message) {
  console.log(`${COLORS.green}💬 [${agentName}]: ${message}${COLORS.reset}`);
  eventBus.emit("event", { type: "agentResponse", data: { agentName, message }, timestamp: Date.now() });
}

export function logError(message) {
  console.log(`${COLORS.red}❌ ${message}${COLORS.reset}`);
  eventBus.emit("event", { type: "error", data: { message }, timestamp: Date.now() });
}
