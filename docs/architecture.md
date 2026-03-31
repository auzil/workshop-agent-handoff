# Architecture

## System Overview

The system has 4 LLM-powered components:

1. **Orchestrator** — dispatcher, routes messages to agents
2. **Order Agent** — handles order inquiries, cancellations, address changes
3. **Billing Agent** — handles payments, refunds, subscriptions
4. **Technical Agent** — handles technical issues, account problems

## Message Flow

### Initial Message
```
User types message
    ↓
Orchestrator receives message
    ↓
Orchestrator calls transferTo{Agent}(reason, conversationSummary)
    ↓
Code detects transfer tool call
    ↓
Code switches activeAgent to target agent
    ↓
Agent receives message + context from conversationSummary
    ↓
Agent responds to user (may call its own tools along the way)
```

### Subsequent Messages (same agent)
```
User types message
    ↓
activeAgent is "orderAgent" (for example)
    ↓
Message goes directly to Order Agent's chat session
    ↓
Agent processes (may call tools)
    ↓
Agent responds to user
```

### Agent-to-Agent Switch
```
User types message (e.g., "actually, refund me")
    ↓
Current agent (Order Agent) receives message
    ↓
Agent calls transferToOrchestrator(reason, summary)
    ↓
Code detects transfer, switches activeAgent to "orchestrator"
    ↓
Orchestrator receives user message + summary from previous agent
    ↓
Orchestrator calls transferToBillingAgent(reason, conversationSummary)
    ↓
Code switches to Billing Agent
    ↓
Billing Agent responds to user
```

## State Management

Global mutable state (simple object):

```js
const state = {
  activeAgent: "orchestrator",  // "orchestrator" | "orderAgent" | "billingAgent" | "technicalAgent"
  chatSessions: {
    orchestrator: null,   // Gemini ChatSession instance
    orderAgent: null,
    billingAgent: null,
    technicalAgent: null,
  },
  conversationSummary: "", // passed between agents for context
  customerId: "CUST-001", // hardcoded for demo
};
```

### Why mutable state and not something fancier

This is a workshop demo. The goal is clarity, not production patterns.
Participants need to see exactly what changes when a handoff happens.

## Chat Session Lifecycle

- **Orchestrator** session is created once at startup and persists
- **Agent** sessions are created fresh on each handoff (they receive context via system prompt + conversationSummary)
- When an agent transfers back → its session is discarded
- When the same agent gets re-activated → new session with new context

This means agents are stateless between handoffs. All context is carried via `conversationSummary`.

## Tool Calling Loop

Both orchestrator and agents may need multiple tool calls before producing a final text response.
The pattern is the same everywhere:

```
Send message to LLM
    ↓
While response contains functionCall:
    ├── Is it a transfer tool? → return { type: "handoff", target, reason, summary }
    ├── Is it a regular tool? → execute tool, send functionResponse back to LLM
    ↓
Response contains text → return { type: "response", text }
```

This loop is generic and reusable. Implement it once in a helper function.

## Console Output for Demo

Every significant event should be logged with color:

| Event | Color | Example |
|-------|-------|---------|
| User input | white | `You: Where is my order?` |
| Orchestrator thinking | yellow | `🤖 [Orchestrator] Routing to Order Agent...` |
| Handoff | magenta | `🔄 Handoff: Orchestrator → Order Agent (reason: user asking about order status)` |
| Tool call | cyan | `🔧 [Order Agent] Calling getOrderDetails({ orderId: "ORD-001" })` |
| Tool result | gray | `📋 Tool result: { status: "shipped", tracking: "TRK-..." }` |
| Agent response | green | `💬 [Order Agent]: Your order #ORD-001 has been shipped...` |
| Transfer back | magenta | `🔄 Handoff: Order Agent → Orchestrator (reason: user asking about billing)` |
