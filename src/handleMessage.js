import { createOrchestrator, runOrchestrator } from "./orchestrator.js";
import { createOrderAgentSession, runOrderAgent } from "./agents/orderAgent.js";
import { createBillingAgentSession, runBillingAgent } from "./agents/billingAgent.js";
import { createTechnicalAgentSession, runTechnicalAgent } from "./agents/technicalAgent.js";
import { logHandoff, logOrchestrator, logAgentResponse } from "./logger.js";

export const AGENT_DISPLAY_NAMES = {
  orderAgent: "Order Agent",
  billingAgent: "Billing Agent",
  technicalAgent: "Technical Agent",
  orchestrator: "Orchestrator",
};

export function initState(customerId = "CUST-001") {
  const state = {
    activeAgent: "orchestrator",
    customerId,
    conversationSummary: "",
    orchestrator: null,
    chatSessions: {
      orderAgent: null,
      billingAgent: null,
      technicalAgent: null,
    },
  };
  state.orchestrator = createOrchestrator(state.customerId);
  return state;
}

function createAgentSession(state, agentName, summary) {
  switch (agentName) {
    case "orderAgent":
      return createOrderAgentSession(summary, state.customerId);
    case "billingAgent":
      return createBillingAgentSession(summary, state.customerId);
    case "technicalAgent":
      return createTechnicalAgentSession(summary, state.customerId);
    default:
      throw new Error(`Unknown agent: ${agentName}`);
  }
}

async function callAgent(state, agentName, userMessage) {
  const chat = state.chatSessions[agentName];
  switch (agentName) {
    case "orderAgent":
      return runOrderAgent(chat, userMessage);
    case "billingAgent":
      return runBillingAgent(chat, userMessage);
    case "technicalAgent":
      return runTechnicalAgent(chat, userMessage);
    default:
      throw new Error(`Unknown agent: ${agentName}`);
  }
}

function activateAgent(state, agentName, summary) {
  state.activeAgent = agentName;
  state.conversationSummary = summary;
  state.chatSessions[agentName] = createAgentSession(state, agentName, summary);
}

function deactivateAgent(state, agentName) {
  state.chatSessions[agentName] = null;
}

async function handleAgentResult(state, result, userMessage) {
  if (result.type === "response") {
    logAgentResponse(AGENT_DISPLAY_NAMES[state.activeAgent], result.text);
    return;
  }

  // Agent handed back to orchestrator
  const { reason, summary } = result;
  const fromAgent = AGENT_DISPLAY_NAMES[state.activeAgent];
  logHandoff(fromAgent, "Orchestrator", reason);
  deactivateAgent(state, state.activeAgent);
  state.activeAgent = "orchestrator";
  state.conversationSummary = summary;

  const contextMessage = `Previous agent transferred back. Reason: ${reason}. Summary: ${summary}. Customer's latest message: ${userMessage}`;
  const orchResult = await runOrchestrator(state.orchestrator, contextMessage);

  if (orchResult.type === "response") {
    logOrchestrator(orchResult.text);
    return;
  }

  const { target, reason: orchReason, summary: orchSummary } = orchResult;
  logHandoff("Orchestrator", AGENT_DISPLAY_NAMES[target], orchReason);
  activateAgent(state, target, orchSummary);

  const newAgentResult = await callAgent(state, target, userMessage);
  await handleAgentResult(state, newAgentResult, userMessage);
}

export async function processMessage(state, userMessage) {
  if (state.activeAgent === "orchestrator") {
    const result = await runOrchestrator(state.orchestrator, userMessage);

    if (result.type === "response") {
      logOrchestrator(result.text);
      return;
    }

    const { target, reason, summary } = result;
    logHandoff("Orchestrator", AGENT_DISPLAY_NAMES[target], reason);
    activateAgent(state, target, summary);

    const agentResult = await callAgent(state, target, userMessage);
    await handleAgentResult(state, agentResult, userMessage);
  } else {
    const result = await callAgent(state, state.activeAgent, userMessage);
    await handleAgentResult(state, result, userMessage);
  }
}
