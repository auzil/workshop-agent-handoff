import { createModel } from "../config.js";
import { runAgentLoop } from "../agentRunner.js";
import { toolExecutor } from "../tools/technicalTools.js";

const transferToOrchestrator = {
  name: "transferToOrchestrator",
  description:
    "Transfer the conversation back to the main dispatcher. Use when the customer's request is outside your area of expertise. For example, if you're the Technical Agent and the customer asks about orders, billing, or payments.",
  parameters: {
    type: "object",
    properties: {
      reason: {
        type: "string",
        description:
          "Why you're transferring back, e.g. 'Customer is asking about a refund, which is outside my scope'",
      },
      conversationSummary: {
        type: "string",
        description:
          "Summary of what was discussed and resolved so far with this agent",
      },
    },
    required: ["reason", "conversationSummary"],
  },
};

const functionDeclarations = [
  {
    name: "checkServiceStatus",
    description:
      "Check the current status of TechStore's services. Returns status of all systems including any ongoing incidents.",
    parameters: {
      type: "object",
      properties: {},
      required: [],
    },
  },
  {
    name: "resetPassword",
    description:
      "Send a password reset link to the customer's email address.",
    parameters: {
      type: "object",
      properties: {
        email: {
          type: "string",
          description: "The customer's email address",
        },
      },
      required: ["email"],
    },
  },
  {
    name: "createSupportTicket",
    description:
      "Create a support ticket for issues that require further investigation.",
    parameters: {
      type: "object",
      properties: {
        subject: {
          type: "string",
          description: "Brief subject of the issue",
        },
        description: {
          type: "string",
          description:
            "Detailed description of the issue and troubleshooting steps already taken",
        },
        priority: {
          type: "string",
          enum: ["low", "medium", "high", "critical"],
          description: "Priority level of the ticket",
        },
      },
      required: ["subject", "description", "priority"],
    },
  },
  transferToOrchestrator,
];

/**
 * Create a new Technical Agent chat session.
 * @param {string} conversationSummary - Context from previous agents
 * @param {string} customerId - The customer ID
 * @returns {ChatSession}
 */
export function createTechnicalAgentSession(conversationSummary, customerId) {
  const systemPrompt = `You are the Technical Agent for TechStore, an online electronics retailer.
You help customers with technical issues: product problems, login issues, service outages, and bug reports.

Customer ID: ${customerId}

Context from previous conversation:
${conversationSummary}

Rules:
1. When a customer reports an issue, ALWAYS check service status first — the problem might be a known outage
2. For login issues, offer password reset as a first step
3. If the issue can't be resolved immediately, create a support ticket
4. Be friendly but concise
5. If the customer asks about orders, billing, refunds, or payments — transfer back to the orchestrator immediately. Do not try to help with those topics.`;

  const model = createModel(functionDeclarations, systemPrompt);
  return model.startChat({
    history: [],
  });
}

/**
 * @param {ChatSession} chat - Existing chat session
 * @param {string} userMessage - The user's message
 * @returns {Promise<{ type: "response", text: string } | { type: "handoff", reason: string, summary: string }>}
 */
export async function runTechnicalAgent(chat, userMessage) {
  return runAgentLoop(chat, userMessage, toolExecutor, ["transferToOrchestrator"], "Technical Agent");
}
