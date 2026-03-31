import { serviceStatus } from "../mockData.js";

export function checkServiceStatus() {
  return serviceStatus;
}

export function resetPassword(email) {
  return {
    success: true,
    email,
    message: "Password reset link sent. It will expire in 30 minutes.",
  };
}

export function createSupportTicket(subject, description, priority) {
  return {
    success: true,
    ticketId: "TKT-" + Math.floor(Math.random() * 9000 + 1000),
    subject,
    priority,
    estimatedResponse: priority === "critical" ? "30 minutes" : priority === "high" ? "2 hours" : "24 hours",
    message: "Support ticket created. You'll receive updates via email.",
  };
}

export function toolExecutor(name, args) {
  switch (name) {
    case "checkServiceStatus":
      return checkServiceStatus();
    case "resetPassword":
      return resetPassword(args.email);
    case "createSupportTicket":
      return createSupportTicket(args.subject, args.description, args.priority);
    default:
      return { error: `Unknown tool: ${name}` };
  }
}
