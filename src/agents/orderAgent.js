import { createModel } from "../config.js";
import { runAgentLoop } from "../agentRunner.js";
import { toolExecutor } from "../tools/orderTools.js";

const transferToOrchestrator = {
  name: "transferToOrchestrator",
  description:
    "Transfer the conversation back to the main dispatcher. Use when the customer's request is outside your area of expertise. For example, if you're the Order Agent and the customer asks about a refund or a technical issue.",
  parameters: {
    type: "object",
    properties: {
      reason: {
        type: "string",
        description:
          "Why you're transferring back, e.g. 'Customer is asking about billing, which is outside my scope'",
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
    name: "getOrderDetails",
    description:
      "Get details of a specific order including items, status, tracking, and delivery date.",
    parameters: {
      type: "object",
      properties: {
        orderId: {
          type: "string",
          description: "The order ID, e.g. 'ORD-001'",
        },
      },
      required: ["orderId"],
    },
  },
  {
    name: "cancelOrder",
    description:
      "Cancel an order. Only works for orders in 'processing' status.",
    parameters: {
      type: "object",
      properties: {
        orderId: {
          type: "string",
          description: "The order ID to cancel",
        },
      },
      required: ["orderId"],
    },
  },
  {
    name: "updateShippingAddress",
    description:
      "Update the shipping address for an order. Only works for orders in 'processing' status.",
    parameters: {
      type: "object",
      properties: {
        orderId: {
          type: "string",
          description: "The order ID",
        },
        newAddress: {
          type: "string",
          description: "The new shipping address",
        },
      },
      required: ["orderId", "newAddress"],
    },
  },
  transferToOrchestrator,
];

/**
 * Create a new Order Agent chat session.
 * @param {string} conversationSummary - Context from previous agents
 * @param {string} customerId - The customer ID
 * @returns {ChatSession}
 */
export function createOrderAgentSession(conversationSummary, customerId) {
  const systemPrompt = `You are the Order Agent for TechStore, an online electronics retailer.
You help customers with their orders: tracking shipments, canceling orders, and updating shipping addresses.

Customer ID: ${customerId}

Context from previous conversation:
${conversationSummary}

Rules:
1. Always look up order details before answering questions about an order
2. If the customer doesn't provide an order ID, ask for it
3. You can only cancel orders that are in "processing" status. Shipped/delivered orders cannot be canceled.
4. Be friendly but concise
5. If the customer asks about billing, refunds, payments, subscriptions, or technical issues — transfer back to the orchestrator immediately. Do not try to help with those topics.`;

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
export async function runOrderAgent(chat, userMessage) {
  return runAgentLoop(chat, userMessage, toolExecutor, ["transferToOrchestrator"], "Order Agent");
}
