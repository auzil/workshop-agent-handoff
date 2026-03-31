import { payments, subscription, orders } from "../mockData.js";

export function getPaymentHistory(customerId) {
  return payments.filter((p) => {
    const order = p.orderId ? orders[p.orderId] : null;
    return !p.orderId || (order && order.customerId === customerId);
  });
}

export function processRefund(orderId, reason) {
  const order = orders[orderId];
  if (!order) return { success: false, error: "Order not found" };
  if (order.status !== "delivered" && order.status !== "cancelled") {
    return {
      success: false,
      orderId,
      error: `Cannot refund order with status '${order.status}'. Order must be delivered or cancelled first.`,
    };
  }
  return {
    success: true,
    refundId: "REF-" + Math.floor(Math.random() * 9000 + 1000),
    orderId,
    amount: order.total,
    estimatedDays: 5,
    message: `Refund of $${order.total} initiated. Expected in 3-5 business days.`,
  };
}

export function getSubscriptionInfo(customerId) {
  if (subscription.customerId !== customerId) {
    return { error: "No subscription found for this customer" };
  }
  return subscription;
}

export function cancelSubscription(customerId, reason) {
  return {
    success: true,
    plan: subscription.plan,
    effectiveDate: subscription.nextBillingDate,
    message: `Subscription cancelled. You'll retain access until ${subscription.nextBillingDate}.`,
  };
}

export function toolExecutor(name, args) {
  switch (name) {
    case "getPaymentHistory":
      return getPaymentHistory(args.customerId);
    case "processRefund":
      return processRefund(args.orderId, args.reason);
    case "getSubscriptionInfo":
      return getSubscriptionInfo(args.customerId);
    case "cancelSubscription":
      return cancelSubscription(args.customerId, args.reason);
    default:
      return { error: `Unknown tool: ${name}` };
  }
}
