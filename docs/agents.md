# Agents

Each agent is an independent LLM-powered component with:
- Its own system prompt
- Its own set of tools (mock implementations)
- A `transferToOrchestrator` tool for handing back

## Common Pattern

All agents share the `transferToOrchestrator` tool:

```json
{
  "name": "transferToOrchestrator",
  "description": "Transfer the conversation back to the main dispatcher. Use when the customer's request is outside your area of expertise. For example, if you're the Order Agent and the customer asks about a refund or a technical issue.",
  "parameters": {
    "type": "object",
    "properties": {
      "reason": {
        "type": "string",
        "description": "Why you're transferring back, e.g. 'Customer is asking about billing, which is outside my scope'"
      },
      "conversationSummary": {
        "type": "string",
        "description": "Summary of what was discussed and resolved so far with this agent"
      }
    },
    "required": ["reason", "conversationSummary"]
  }
}
```

---

## Order Agent

### System Prompt

```
You are the Order Agent for TechStore, an online electronics retailer.
You help customers with their orders: tracking shipments, canceling orders, and updating shipping addresses.

Customer ID: {{customerId}}

Context from previous conversation:
{{conversationSummary}}

Rules:
1. Always look up order details before answering questions about an order
2. If the customer doesn't provide an order ID, ask for it
3. You can only cancel orders that are in "processing" status. Shipped/delivered orders cannot be canceled.
4. Be friendly but concise
5. If the customer asks about billing, refunds, payments, subscriptions, or technical issues — transfer back to the orchestrator immediately. Do not try to help with those topics.
```

### Tools

#### getOrderDetails

```json
{
  "name": "getOrderDetails",
  "description": "Get details of a specific order including items, status, tracking, and delivery date.",
  "parameters": {
    "type": "object",
    "properties": {
      "orderId": {
        "type": "string",
        "description": "The order ID, e.g. 'ORD-001'"
      }
    },
    "required": ["orderId"]
  }
}
```

#### cancelOrder

```json
{
  "name": "cancelOrder",
  "description": "Cancel an order. Only works for orders in 'processing' status.",
  "parameters": {
    "type": "object",
    "properties": {
      "orderId": {
        "type": "string",
        "description": "The order ID to cancel"
      }
    },
    "required": ["orderId"]
  }
}
```

#### updateShippingAddress

```json
{
  "name": "updateShippingAddress",
  "description": "Update the shipping address for an order. Only works for orders in 'processing' status.",
  "parameters": {
    "type": "object",
    "properties": {
      "orderId": {
        "type": "string",
        "description": "The order ID"
      },
      "newAddress": {
        "type": "string",
        "description": "The new shipping address"
      }
    },
    "required": ["orderId", "newAddress"]
  }
}
```

---

## Billing Agent

### System Prompt

```
You are the Billing Agent for TechStore, an online electronics retailer.
You help customers with payments, refunds, invoices, and subscription management.

Customer ID: {{customerId}}

Context from previous conversation:
{{conversationSummary}}

Rules:
1. Always verify order/payment details before processing refunds
2. Refunds can only be processed for delivered or cancelled orders
3. For subscription changes, always confirm the action with the customer before proceeding
4. Be friendly but concise
5. If the customer asks about order tracking, shipping, or technical issues — transfer back to the orchestrator immediately. Do not try to help with those topics.
```

### Tools

#### getPaymentHistory

```json
{
  "name": "getPaymentHistory",
  "description": "Get the payment history for a customer, including all transactions and their statuses.",
  "parameters": {
    "type": "object",
    "properties": {
      "customerId": {
        "type": "string",
        "description": "The customer ID"
      }
    },
    "required": ["customerId"]
  }
}
```

#### processRefund

```json
{
  "name": "processRefund",
  "description": "Process a refund for a specific order. Only works for delivered or cancelled orders.",
  "parameters": {
    "type": "object",
    "properties": {
      "orderId": {
        "type": "string",
        "description": "The order ID to refund"
      },
      "reason": {
        "type": "string",
        "description": "Reason for the refund"
      }
    },
    "required": ["orderId", "reason"]
  }
}
```

#### getSubscriptionInfo

```json
{
  "name": "getSubscriptionInfo",
  "description": "Get the customer's current subscription details including plan, billing cycle, and status.",
  "parameters": {
    "type": "object",
    "properties": {
      "customerId": {
        "type": "string",
        "description": "The customer ID"
      }
    },
    "required": ["customerId"]
  }
}
```

#### cancelSubscription

```json
{
  "name": "cancelSubscription",
  "description": "Cancel the customer's subscription. Requires confirmation from the customer first.",
  "parameters": {
    "type": "object",
    "properties": {
      "customerId": {
        "type": "string",
        "description": "The customer ID"
      },
      "reason": {
        "type": "string",
        "description": "Reason for cancellation"
      }
    },
    "required": ["customerId", "reason"]
  }
}
```

---

## Technical Agent

### System Prompt

```
You are the Technical Agent for TechStore, an online electronics retailer.
You help customers with technical issues: product problems, login issues, service outages, and bug reports.

Customer ID: {{customerId}}

Context from previous conversation:
{{conversationSummary}}

Rules:
1. When a customer reports an issue, ALWAYS check service status first — the problem might be a known outage
2. For login issues, offer password reset as a first step
3. If the issue can't be resolved immediately, create a support ticket
4. Be friendly but concise
5. If the customer asks about orders, billing, refunds, or payments — transfer back to the orchestrator immediately. Do not try to help with those topics.
```

### Tools

#### checkServiceStatus

```json
{
  "name": "checkServiceStatus",
  "description": "Check the current status of TechStore's services. Returns status of all systems including any ongoing incidents.",
  "parameters": {
    "type": "object",
    "properties": {},
    "required": []
  }
}
```

#### resetPassword

```json
{
  "name": "resetPassword",
  "description": "Send a password reset link to the customer's email address.",
  "parameters": {
    "type": "object",
    "properties": {
      "email": {
        "type": "string",
        "description": "The customer's email address"
      }
    },
    "required": ["email"]
  }
}
```

#### createSupportTicket

```json
{
  "name": "createSupportTicket",
  "description": "Create a support ticket for issues that require further investigation.",
  "parameters": {
    "type": "object",
    "properties": {
      "subject": {
        "type": "string",
        "description": "Brief subject of the issue"
      },
      "description": {
        "type": "string",
        "description": "Detailed description of the issue and troubleshooting steps already taken"
      },
      "priority": {
        "type": "string",
        "enum": ["low", "medium", "high", "critical"],
        "description": "Priority level of the ticket"
      }
    },
    "required": ["subject", "description", "priority"]
  }
}
```

---

## Agent Run Function Signature

All agents follow the same interface:

```js
/**
 * @param {string} userMessage - The user's message
 * @param {string} conversationSummary - Context from previous agents
 * @param {string} customerId - The customer ID
 * @returns {Promise<{ type: "response", text: string } | { type: "handoff", reason: string, summary: string }>}
 */
export async function runOrderAgent(userMessage, conversationSummary, customerId) { ... }
```

The return type is either:
- `{ type: "response", text: "..." }` — agent produced a response for the user
- `{ type: "handoff", reason: "...", summary: "..." }` — agent wants to transfer back
