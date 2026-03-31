import { EventEmitter } from "events";

// Singleton event bus for bridging agent events to HTTP responses
const eventBus = new EventEmitter();

export default eventBus;
