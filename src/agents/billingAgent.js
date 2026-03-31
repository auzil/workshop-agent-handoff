import { createModel } from "../config.js";
import { runAgentLoop } from "../agentRunner.js";
import { toolExecutor } from "../tools/billingTools.js";

const transferToOrchestrator = {
  name: "transferToOrchestrator",
  description:
    "Transfer the conversation back to the main dispatcher. Use when the customer's request is outside your area of expertise. For example, if you're the Billing Agent and the customer asks about order tracking or a technical issue.",
  parameters: {
    type: "object",
    properties: {
      reason: {
        type: "string",
        description:
          "Why you're transferring back, e.g. 'Customer is asking about order shipping, which is outside my scope'",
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
    name: "getPaymentHistory",
    description:
      "Get the payment history for a customer, including all transactions and their statuses.",
    parameters: {
      type: "object",
      properties: {
        customerId: {
          type: "string",
          description: "The customer ID",
        },
      },
      required: ["customerId"],
    },
  },
  {
    name: "processRefund",
    description:
      "Process a refund for a specific order. Only works for delivered or cancelled orders.",
    parameters: {
      type: "object",
      properties: {
        orderId: {
          type: "string",
          description: "The order ID to refund",
        },
        reason: {
          type: "string",
          description: "Reason for the refund",
        },
      },
      required: ["orderId", "reason"],
    },
  },
  {
    name: "getSubscriptionInfo",
    description:
      "Get the customer's current subscription details including plan, billing cycle, and status.",
    parameters: {
      type: "object",
      properties: {
        customerId: {
          type: "string",
          description: "The customer ID",
        },
      },
      required: ["customerId"],
    },
  },
  {
    name: "cancelSubscription",
    description:
      "Cancel the customer's subscription. Requires confirmation from the customer first.",
    parameters: {
      type: "object",
      properties: {
        customerId: {
          type: "string",
          description: "The customer ID",
        },
        reason: {
          type: "string",
          description: "Reason for cancellation",
        },
      },
      required: ["customerId", "reason"],
    },
  },
  transferToOrchestrator,
];

/**
 * Create a new Billing Agent chat session.
 * @param {string} conversationSummary - Context from previous agents
 * @param {string} customerId - The customer ID
 * @returns {ChatSession}
 */
export function createBillingAgentSession(conversationSummary, customerId) {
  const systemPrompt = `You are the Billing Agent for TechStore, an online electronics retailer.
You help customers with payments, refunds, invoices, and subscription management.

Customer ID: ${customerId}

Context from previous conversation:
${conversationSummary}

Rules:
1. Always verify order/payment details before processing refunds
2. Refunds can only be processed for delivered or cancelled orders
3. For subscription changes, always confirm the action with the customer before proceeding
4. Be friendly but concise
5. If the customer asks about order tracking, shipping, or technical issues — transfer back to the orchestrator immediately. Do not try to help with those topics.`;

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
export async function runBillingAgent(chat, userMessage) {
  return runAgentLoop(chat, userMessage, toolExecutor, ["transferToOrchestrator"], "Billing Agent");
}
