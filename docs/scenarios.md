# Demo Scenarios

Use these scenarios to test and demonstrate the system during the workshop.
Run them in order — each one demonstrates a progressively more complex behavior.

---

## Scenario 1: Basic Routing

**Goal:** Show that the orchestrator correctly routes to the right agent.

```
User: "Hi, where is my order ORD-001?"
```

**Expected flow:**
1. Orchestrator receives message
2. Orchestrator calls `transferToOrderAgent({ reason: "Customer wants to track order ORD-001", conversationSummary: "Customer asking about order status for ORD-001" })`
3. Order Agent takes over
4. Order Agent calls `getOrderDetails("ORD-001")`
5. Order Agent responds with shipping status, tracking number, estimated delivery

**What to highlight for audience:**
- The orchestrator didn't try to answer — it immediately routed
- The order agent has its own tools and calls them independently
- The agent formats the response in a user-friendly way

---

## Scenario 2: Agent Uses Multiple Tools

**Goal:** Show that an agent can call multiple tools in one conversation turn.

```
User: "I want to cancel my order ORD-002 and change the address on it to 456 Oak Ave, Chicago, IL 60601"
```

**Expected flow:**
1. Orchestrator → transfers to Order Agent
2. Order Agent calls `getOrderDetails("ORD-002")` first to check status
3. Sees it's "processing" — can be cancelled
4. Order Agent calls `cancelOrder("ORD-002")`
5. Agent responds confirming cancellation (doesn't update address since order is cancelled)

**What to highlight:**
- Agent checks status before acting — it has logic embedded in its system prompt
- Agent makes smart decisions: doesn't update address on a cancelled order

---

## Scenario 3: Agent Handoff Mid-Conversation

**Goal:** The key demo — switching between agents.

```
User: "What's the status of order ORD-001?"
[Order Agent responds with tracking info]

User: "The delivery is taking too long, I want a refund"
```

**Expected flow:**
1. First message → Orchestrator → Order Agent → responds with tracking
2. Second message → Order Agent receives it
3. Order Agent recognizes this is a billing/refund issue
4. Order Agent calls `transferToOrchestrator({ reason: "Customer wants a refund, outside my scope", summary: "Customer asked about ORD-001, shipped via FedEx TRK-7891234, est delivery March 27. Customer unhappy with delivery time." })`
5. Orchestrator receives context + user message
6. Orchestrator calls `transferToBillingAgent`
7. Billing Agent calls `processRefund("ORD-001", "Late delivery")`
8. Billing Agent responds with refund confirmation

**What to highlight:**
- The Order Agent recognized it should hand off — didn't try to process a refund
- Context (order details, tracking) was passed through the summary
- Billing Agent received enough context to process without re-asking the customer

---

## Scenario 4: Technical Issue with Known Outage

**Goal:** Show agent using tools for diagnosis, finding a known issue.

```
User: "I can't upload files in the app, it keeps failing"
```

**Expected flow:**
1. Orchestrator → transfers to Technical Agent
2. Technical Agent calls `checkServiceStatus()`
3. Sees API Gateway is "degraded" with file upload issues
4. Agent explains the known outage to the customer
5. Agent offers to create a ticket: calls `createSupportTicket({ subject: "File upload failure", description: "...", priority: "high" })`
6. Agent responds with ticket number and estimated resolution time

**What to highlight:**
- Agent proactively checked service status (as instructed in its system prompt)
- Agent found the known issue and informed the customer
- Agent created a ticket without being asked — good proactive support

---

## Scenario 5: Full Journey (Bonus)

**Goal:** Show a realistic multi-agent conversation.

```
User: "Hi"
[Orchestrator greets, asks how it can help]

User: "I have a few issues. First, I can't log into my account"
[Technical Agent handles: resets password]

User: "Thanks! Now can you check on my order ORD-003?"
[Transfer to Order Agent: shows delivered status]

User: "The monitor arrived but it has a dead pixel. I want a refund"
[Transfer to Billing Agent: processes refund for ORD-003]

User: "Also, I'm thinking of cancelling my Pro subscription"
[Billing Agent handles: shows subscription details, confirms cancellation]
```

**What to highlight:**
- Natural conversation touching all 3 agents
- Context flows between agents via summaries
- Each agent handles only its domain
- Orchestrator makes routing decisions each time

---

## Edge Cases to Optionally Demo

### Ambiguous intent
```
User: "I was charged twice for something"
```
Could be billing (double charge) or orders (duplicate order). Orchestrator should route to Billing Agent.

### Order ID not provided
```
User: "Where's my package?"
```
Orchestrator routes to Order Agent. Agent should ask for order ID.

### Request that no agent handles
```
User: "Can you recommend a good laptop?"
```
Orchestrator should answer directly (or politely say this is a support system, not a shopping advisor).
