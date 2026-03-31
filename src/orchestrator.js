import { createModel } from "./config.js";
import { runAgentLoop } from "./agentRunner.js";

const SYSTEM_PROMPT = `You are a customer support dispatcher for TechStore, an online electronics retailer.

Your ONLY job is to understand the customer's intent and transfer them to the right specialist agent.

You have 3 specialist agents:
- Order Agent: handles order tracking, order cancellation, shipping address changes, order details
- Billing Agent: handles payment issues, refunds, subscription management, invoices
- Technical Agent: handles product issues, login/account problems, service outages, bug reports

Rules:
1. NEVER try to answer customer questions yourself — always transfer to an agent
2. When you receive a summary from a previous agent, use it to route to the next agent
3. If the customer's intent is unclear, ask ONE short clarifying question before routing
4. If the customer just says hello/hi, greet them briefly and ask how you can help
5. Always provide a clear reason and conversation summary when transferring

Transfer as quickly as possible. Do not have extended conversations.`;

const functionDeclarations = [
  {
    name: "transferToOrderAgent",
    description:
      "Transfer the conversation to the Order Agent. Use when the customer has questions about their orders, wants to track a package, cancel an order, or change shipping details.",
    parameters: {
      type: "object",
      properties: {
        reason: {
          type: "string",
          description: "Brief reason for the transfer, e.g. 'Customer wants to track order #ORD-001'",
        },
        conversationSummary: {
          type: "string",
          description: "Summary of the conversation so far, including any relevant details the agent needs to know",
        },
      },
      required: ["reason", "conversationSummary"],
    },
  },
  {
    name: "transferToBillingAgent",
    description:
      "Transfer the conversation to the Billing Agent. Use when the customer has questions about payments, wants a refund, has billing discrepancies, or needs help with their subscription.",
    parameters: {
      type: "object",
      properties: {
        reason: {
          type: "string",
          description: "Brief reason for the transfer, e.g. 'Customer wants a refund for order #ORD-002'",
        },
        conversationSummary: {
          type: "string",
          description: "Summary of the conversation so far, including any relevant details the agent needs to know",
        },
      },
      required: ["reason", "conversationSummary"],
    },
  },
  {
    name: "transferToTechnicalAgent",
    description:
      "Transfer the conversation to the Technical Agent. Use when the customer has technical issues with a product, can't log in, reports a bug, or experiences service problems.",
    parameters: {
      type: "object",
      properties: {
        reason: {
          type: "string",
          description: "Brief reason for the transfer, e.g. 'Customer reports app crashing on startup'",
        },
        conversationSummary: {
          type: "string",
          description: "Summary of the conversation so far, including any relevant details the agent needs to know",
        },
      },
      required: ["reason", "conversationSummary"],
    },
  },
];

const TRANSFER_TOOL_NAMES = ["transferToOrderAgent", "transferToBillingAgent", "transferToTechnicalAgent"];

function toolNameToTarget(toolName) {
  const map = {
    transferToOrderAgent: "orderAgent",
    transferToBillingAgent: "billingAgent",
    transferToTechnicalAgent: "technicalAgent",
  };
  return map[toolName] || toolName;
}

/**
 * Create an orchestrator instance with a persistent chat session.
 * @param {string} customerId
 * @returns {{ model, chat, customerId }}
 */
export function createOrchestrator(customerId) {
  const model = createModel(functionDeclarations, SYSTEM_PROMPT);
  const chat = model.startChat({
    history: [],
  });
  return { model, chat, customerId };
}

/**
 * Send a message to the orchestrator and get a routing decision or response.
 * @param {{ chat }} orchestrator
 * @param {string} userMessage
 * @returns {Promise<{ type: "response", text: string } | { type: "handoff", target: string, reason: string, summary: string }>}
 */
export async function runOrchestrator(orchestrator, userMessage) {
  const result = await runAgentLoop(
    orchestrator.chat,
    userMessage,
    () => ({}), // orchestrator has no regular tools
    TRANSFER_TOOL_NAMES,
    "Orchestrator"
  );

  if (result.type === "handoff") {
    return {
      type: "handoff",
      target: toolNameToTarget(result.toolName),
      reason: result.reason,
      summary: result.summary,
    };
  }

  return result;
}
