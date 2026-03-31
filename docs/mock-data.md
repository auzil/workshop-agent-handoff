# Mock Data

All mock data for the Customer Support Hub. Lives in `src/mockData.js`.

## Customer

```js
const customer = {
  id: "CUST-001",
  name: "Alex Johnson",
  email: "alex.johnson@email.com",
  phone: "+1-555-0123",
  memberSince: "2023-03-15",
  subscriptionPlan: "Pro",
};
```

## Orders

4 orders in different statuses to enable various scenarios:

```js
const orders = {
  "ORD-001": {
    orderId: "ORD-001",
    customerId: "CUST-001",
    status: "shipped",
    items: [
      { name: "Wireless Headphones XR-500", quantity: 1, price: 89.99 },
      { name: "USB-C Charging Cable 2m", quantity: 2, price: 12.99 },
    ],
    total: 115.97,
    orderDate: "2026-03-10",
    shippingAddress: "123 Main St, Springfield, IL 62701",
    tracking: {
      carrier: "FedEx",
      trackingNumber: "TRK-7891234",
      estimatedDelivery: "2026-03-27",
      lastUpdate: "2026-03-22 - In transit, Memphis TN",
    },
  },

  "ORD-002": {
    orderId: "ORD-002",
    customerId: "CUST-001",
    status: "processing",
    items: [
      { name: "Mechanical Keyboard MK-Pro", quantity: 1, price: 149.99 },
    ],
    total: 149.99,
    orderDate: "2026-03-20",
    shippingAddress: "123 Main St, Springfield, IL 62701",
    tracking: null,
  },

  "ORD-003": {
    orderId: "ORD-003",
    customerId: "CUST-001",
    status: "delivered",
    items: [
      { name: "4K Monitor UltraView 27\"", quantity: 1, price: 399.99 },
      { name: "Monitor Arm Adjustable", quantity: 1, price: 49.99 },
    ],
    total: 449.98,
    orderDate: "2026-02-28",
    shippingAddress: "123 Main St, Springfield, IL 62701",
    tracking: {
      carrier: "UPS",
      trackingNumber: "TRK-5554321",
      estimatedDelivery: "2026-03-05",
      lastUpdate: "2026-03-04 - Delivered, signed by A. Johnson",
    },
  },

  "ORD-004": {
    orderId: "ORD-004",
    customerId: "CUST-001",
    status: "cancelled",
    items: [
      { name: "Gaming Mouse RGB-X", quantity: 1, price: 59.99 },
    ],
    total: 59.99,
    orderDate: "2026-03-01",
    shippingAddress: "123 Main St, Springfield, IL 62701",
    tracking: null,
    cancelledAt: "2026-03-02",
    cancelReason: "Changed my mind",
  },
};
```

## Payments

```js
const payments = [
  {
    transactionId: "TXN-001",
    orderId: "ORD-001",
    amount: 115.97,
    method: "Visa ending 4242",
    status: "completed",
    date: "2026-03-10",
  },
  {
    transactionId: "TXN-002",
    orderId: "ORD-002",
    amount: 149.99,
    method: "Visa ending 4242",
    status: "completed",
    date: "2026-03-20",
  },
  {
    transactionId: "TXN-003",
    orderId: "ORD-003",
    amount: 449.98,
    method: "Visa ending 4242",
    status: "completed",
    date: "2026-02-28",
  },
  {
    transactionId: "TXN-004",
    orderId: "ORD-004",
    amount: 59.99,
    method: "Visa ending 4242",
    status: "refunded",
    date: "2026-03-01",
    refundDate: "2026-03-03",
  },
  {
    transactionId: "TXN-SUB-001",
    orderId: null,
    amount: 9.99,
    method: "Visa ending 4242",
    status: "completed",
    date: "2026-03-01",
    description: "Pro Plan - Monthly subscription",
  },
  {
    transactionId: "TXN-SUB-002",
    orderId: null,
    amount: 9.99,
    method: "Visa ending 4242",
    status: "completed",
    date: "2026-02-01",
    description: "Pro Plan - Monthly subscription",
  },
];
```

## Subscription

```js
const subscription = {
  customerId: "CUST-001",
  plan: "Pro",
  price: 9.99,
  billingCycle: "monthly",
  status: "active",
  startDate: "2025-06-15",
  nextBillingDate: "2026-04-01",
  features: [
    "Priority support",
    "Extended warranty on all purchases",
    "Free express shipping",
    "Early access to new products",
  ],
};
```

## Service Status

One service is intentionally "degraded" for the demo scenario:

```js
const serviceStatus = {
  services: [
    { name: "Website", status: "operational", uptime: "99.98%" },
    { name: "Mobile App", status: "operational", uptime: "99.95%" },
    { name: "API Gateway", status: "degraded", uptime: "97.2%",
      incident: {
        title: "Elevated error rates on file upload endpoint",
        startedAt: "2026-03-24T08:30:00Z",
        severity: "medium",
        description: "Some customers may experience failures when uploading files. Our engineering team is investigating.",
      }
    },
    { name: "Payment Processing", status: "operational", uptime: "99.99%" },
    { name: "Email Service", status: "operational", uptime: "99.90%" },
  ],
  lastChecked: "2026-03-24T14:00:00Z",
};
```

## Tool Return Values

### cancelOrder

Success (status is "processing"):
```js
{ success: true, orderId: "ORD-002", refundAmount: 149.99, message: "Order cancelled. Refund will be processed in 3-5 business days." }
```

Failure (status is NOT "processing"):
```js
{ success: false, orderId: "ORD-001", error: "Cannot cancel order with status 'shipped'. Only orders in 'processing' status can be cancelled." }
```

### updateShippingAddress

Success:
```js
{ success: true, orderId: "ORD-002", oldAddress: "123 Main St...", newAddress: "456 Oak Ave...", message: "Shipping address updated." }
```

Failure:
```js
{ success: false, orderId: "ORD-001", error: "Cannot update address for order with status 'shipped'." }
```

### processRefund

Success (status is "delivered" or "cancelled"):
```js
{ success: true, refundId: "REF-001", orderId: "ORD-003", amount: 449.98, estimatedDays: 5, message: "Refund of $449.98 initiated. Expected in 3-5 business days." }
```

Failure:
```js
{ success: false, orderId: "ORD-002", error: "Cannot refund order with status 'processing'. Order must be delivered or cancelled first." }
```

### cancelSubscription

```js
{ success: true, plan: "Pro", effectiveDate: "2026-04-01", message: "Subscription cancelled. You'll retain access until April 1, 2026." }
```

### resetPassword

```js
{ success: true, email: "alex.johnson@email.com", message: "Password reset link sent. It will expire in 30 minutes." }
```

### createSupportTicket

```js
{ success: true, ticketId: "TKT-2847", subject: "File upload failing", priority: "high", estimatedResponse: "2 hours", message: "Support ticket created. You'll receive updates via email." }
```
