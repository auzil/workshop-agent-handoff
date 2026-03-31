import { logToolCall, logToolResult, logError } from "./logger.js";

/**
 * Run a Gemini chat session with tool calling support.
 * Handles the loop: send message → check for tool calls → execute → send results → repeat.
 * Detects transfer tools and returns handoff instead of continuing.
 *
 * @param {ChatSession} chat - Gemini chat session
 * @param {string|Array} message - User message or function responses
 * @param {Function} toolExecutor - (name, args) => result object
 * @param {string[]} transferToolNames - names of tools that trigger handoff (e.g. ["transferToOrchestrator"])
 * @param {string} agentName - for logging
 * @returns {Promise<{ type: "response", text: string } | { type: "handoff", toolName: string, reason: string, summary: string }>}
 */
export async function runAgentLoop(chat, message, toolExecutor, transferToolNames, agentName) {
  let result = await chat.sendMessage(message);
  let parts = result.response.candidates[0].content.parts;

  while (true) {
    const functionCalls = parts.filter(p => p.functionCall);

    if (functionCalls.length === 0) {
      // No more tool calls — return text response
      const textParts = parts.filter(p => p.text);
      return { type: "response", text: textParts.map(p => p.text).join("\n") };
    }

    // Check if any function call is a transfer tool
    const transferCall = functionCalls.find(fc => transferToolNames.includes(fc.functionCall.name));
    if (transferCall) {
      const { name, args } = transferCall.functionCall;
      return {
        type: "handoff",
        toolName: name,
        reason: args.reason || "",
        summary: args.conversationSummary || "",
      };
    }

    // Execute all regular tool calls
    const functionResponses = functionCalls.map(fc => {
      const { name, args } = fc.functionCall;
      logToolCall(agentName, name, args);
      const toolResult = toolExecutor(name, args);
      logToolResult(toolResult);
      const response = Array.isArray(toolResult) ? { result: toolResult } : toolResult;
      return {
        functionResponse: {
          name,
          response,
        },
      };
    });

    // Send all results back to the model
    result = await chat.sendMessage(functionResponses);
    parts = result.response.candidates[0].content.parts;
  }
}
