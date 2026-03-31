# Gemini API Reference for Tool Calling

## Package

```bash
npm install @google/generative-ai
```

## Setup

```js
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
```

## Creating a Model with Tools

```js
const model = genAI.getGenerativeModel({
  model: "gemini-2.0-flash",
  tools: [{
    functionDeclarations: [
      {
        name: "getOrderDetails",
        description: "Get details of a specific order",
        parameters: {
          type: "object",
          properties: {
            orderId: {
              type: "string",
              description: "The order ID"
            }
          },
          required: ["orderId"]
        }
      },
      // ... more tools
    ]
  }],
});
```

## Starting a Chat with System Prompt

```js
const chat = model.startChat({
  systemInstruction: {
    parts: [{ text: "You are a helpful assistant..." }],
  },
  history: [], // optional: pre-fill conversation history
});
```

## Sending a Message

```js
const result = await chat.sendMessage("Where is my order?");
const response = result.response;
```

## Reading the Response

Response structure — `response.candidates[0].content.parts` is an array of parts.
Each part is either text or a function call:

```js
const parts = response.candidates[0].content.parts;

for (const part of parts) {
  if (part.text) {
    // Text response
    console.log(part.text);
  }

  if (part.functionCall) {
    // Tool call
    console.log(part.functionCall.name);  // "getOrderDetails"
    console.log(part.functionCall.args);  // { orderId: "ORD-001" }
  }
}
```

## Sending Tool Results Back

After executing a tool locally, send the result back as a `functionResponse`:

```js
const result2 = await chat.sendMessage([{
  functionResponse: {
    name: "getOrderDetails",
    response: {
      orderId: "ORD-001",
      status: "shipped",
      tracking: "TRK-7891234",
      // ... the actual tool result object
    }
  }
}]);
```

## Multiple Tool Calls

Gemini may request multiple tool calls in a single response.
All parts will have `functionCall`. Execute all of them and send all results back at once:

```js
const parts = response.candidates[0].content.parts;

const functionCalls = parts.filter(p => p.functionCall);

if (functionCalls.length > 0) {
  const functionResponses = functionCalls.map(fc => ({
    functionResponse: {
      name: fc.functionCall.name,
      response: executeTool(fc.functionCall.name, fc.functionCall.args),
    }
  }));

  const result2 = await chat.sendMessage(functionResponses);
}
```

## Full Tool Calling Loop

A model may need several rounds of tool calls before producing a final text answer.
This is the complete loop pattern:

```js
async function runWithTools(chat, message, toolExecutor) {
  let result = await chat.sendMessage(message);
  let parts = result.response.candidates[0].content.parts;

  while (true) {
    const functionCalls = parts.filter(p => p.functionCall);

    if (functionCalls.length === 0) {
      // No more tool calls — extract text response
      const textParts = parts.filter(p => p.text);
      return textParts.map(p => p.text).join("\n");
    }

    // Execute all tool calls
    const functionResponses = functionCalls.map(fc => ({
      functionResponse: {
        name: fc.functionCall.name,
        response: toolExecutor(fc.functionCall.name, fc.functionCall.args),
      }
    }));

    // Send results back
    result = await chat.sendMessage(functionResponses);
    parts = result.response.candidates[0].content.parts;
  }
}
```

## Important Notes

1. **Tool names** must match exactly between declaration and `functionResponse.name`
2. **`response` field** in `functionResponse` must be a plain object (not a string)
3. **System instruction** is set once at model or chat level, not per-message
4. **Chat history** is maintained automatically by the `chat` object between `sendMessage` calls
5. **Empty parameters** — if a tool has no parameters, use `parameters: { type: "object", properties: {}, required: [] }`
6. **API key** — set via `GEMINI_API_KEY` environment variable

## Error Handling

```js
try {
  const result = await chat.sendMessage(message);
  // ...
} catch (error) {
  if (error.message?.includes("SAFETY")) {
    console.error("Safety filter triggered");
  } else if (error.message?.includes("429")) {
    console.error("Rate limited — wait and retry");
  } else {
    throw error;
  }
}
```
