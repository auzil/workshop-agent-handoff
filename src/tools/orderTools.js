import { orders } from "../mockData.js";

export function getOrderDetails(orderId) {
  const order = orders[orderId];
  if (!order) return { error: "Order not found" };
  return order;
}

export function cancelOrder(orderId) {
  const order = orders[orderId];
  if (!order) return { success: false, error: "Order not found" };
  if (order.status !== "processing") {
    return {
      success: false,
      orderId,
      error: `Cannot cancel order with status '${order.status}'. Only orders in 'processing' status can be cancelled.`,
    };
  }
  return {
    success: true,
    orderId,
    refundAmount: order.total,
    message: "Order cancelled. Refund will be processed in 3-5 business days.",
  };
}

export function updateShippingAddress(orderId, newAddress) {
  const order = orders[orderId];
  if (!order) return { success: false, error: "Order not found" };
  if (order.status !== "processing") {
    return {
      success: false,
      orderId,
      error: `Cannot update address for order with status '${order.status}'.`,
    };
  }
  return {
    success: true,
    orderId,
    oldAddress: order.shippingAddress,
    newAddress,
    message: "Shipping address updated.",
  };
}

export function toolExecutor(name, args) {
  switch (name) {
    case "getOrderDetails":
      return getOrderDetails(args.orderId);
    case "cancelOrder":
      return cancelOrder(args.orderId);
    case "updateShippingAddress":
      return updateShippingAddress(args.orderId, args.newAddress);
    default:
      return { error: `Unknown tool: ${name}` };
  }
}
