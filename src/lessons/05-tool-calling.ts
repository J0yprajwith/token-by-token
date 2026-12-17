import type { Lesson } from "./types";

const TOOLS = `tools = [{
  "name": "get_weather",
  "description": "Current weather for a city",
  "input_schema": {
    "type": "object",
    "properties": {
      "city": { "type": "string" }
    },
    "required": ["city"]
  }
}]`;

const LOOP = `def run_agent(question, max_steps=5):
    messages = [{"role": "user", "content": question}]
    for _ in range(max_steps):
        reply = llm(messages, tools=TOOLS)
        if not reply.tool_calls:          # model is done
            return reply.text
        messages.append(reply)
        for call in reply.tool_calls:
            args = validate(call.name, call.args)  # never trust blindly
            result = TOOL_FUNCS[call.name](**args)
            messages.append(tool_result(call.id, result))
    raise RuntimeError("agent hit max_steps")`;

export const toolCalling: Lesson = {
  slug: "tool-calling",
  number: 5,
  title: "Tool calling & agents",
  question: "How does a text model check the weather or book a meeting?",
  summary: "The model asks for a tool in structured JSON. Your code runs it and reports back. Loop that and you have an agent.",
  minutes: 5,
  level: "intermediate",
  nodes: [
    { id: "user", kind: "user", title: "User", subtitle: "asks a question", x: 0, y: 0, w: 220 },
    { id: "app", kind: "app", title: "Your app", subtitle: "runs the loop", x: 340, y: 0, w: 240 },
    { id: "llm", kind: "model", title: "LLM", subtitle: "decides what to do", x: 720, y: 0, w: 260 },
    { id: "tool", kind: "tool", title: "get_weather()", subtitle: "a normal function", x: 340, y: 300, w: 240 },
  ],
  edges: [
    { id: "user-app", from: "user", to: "app", label: "question" },
    { id: "app-user", from: "app", to: "user", label: "answer" },
    { id: "app-llm", from: "app", to: "llm", label: "messages + tools" },
    { id: "llm-app", from: "llm", to: "app", label: "tool call" },
    { id: "app-tool", from: "app", to: "tool", label: "execute" },
    { id: "tool-app", from: "tool", to: "app", label: "result" },
  ],
  steps: [
    {
      title: "A model can only produce text",
      tag: "concept",
      body: [
        "An [[LLM]] can't open a website, check the weather or send an email. All it can do is write text (lesson 2).",
        "[[Tool calling]] gets around this. When the model needs outside information, it writes a short, structured request, and **your code** does the actual work.",
      ],
      analogy: "A manager who can't leave the office: they write instructions on a note, and an assistant goes out and does the job.",
      nodes: {
        user: { tone: "active", lines: [{ text: "Do I need an umbrella in Hyderabad today?", hl: true }] },
        app: { tone: "dim" },
        llm: { tone: "dim" },
        tool: { tone: "dim" },
      },
      edges: { "user-app": "flow" },
      inspector: { kind: "empty", title: "Messages", note: "Nothing sent to the model yet." },
    },
    {
      title: "Send the question and a list of tools",
      tag: "action",
      body: [
        "Your app sends the user's question **plus a list of tools** the model is allowed to ask for. Each tool has a name, a plain-English description, and a [[JSON Schema]] that describes its inputs.",
        "Write the description carefully: it's how the model decides **when** to use the tool.",
      ],
      analogy: "A restaurant menu. The model can only order what's on it, and the descriptions help it choose.",
      nodes: {
        user: { tone: "done" },
        app: { tone: "active", lines: [{ text: "1 message, 1 tool" }] },
        llm: { tone: "active", badge: "thinking" },
      },
      edges: { "user-app": "done", "app-llm": "flow" },
      inspector: { kind: "code", title: "Tool definitions", code: TOOLS },
    },
    {
      title: "The model asks for a tool",
      tag: "action",
      body: [
        "Instead of answering, the model replies with a [[tool call]]: the tool's name and the inputs to use, written in [[JSON]].",
        "Nothing has happened yet. It's only a request, and your code decides whether to carry it out.",
      ],
      nodes: {
        llm: { tone: "active", badge: "tool call", lines: [{ text: 'get_weather(city="Hyderabad")', mono: true, hl: true }] },
        app: { tone: "idle", lines: [{ text: "received tool call", hl: true }] },
      },
      edges: { "app-llm": "done", "llm-app": "flow" },
      inspector: {
        kind: "code",
        title: "Model reply",
        code: '{\n  "type": "tool_use",\n  "id": "call_01",\n  "name": "get_weather",\n  "input": { "city": "Hyderabad" }\n}',
      },
    },
    {
      title: "Your code runs the tool",
      tag: "action",
      body: [
        "Your app first [[validates|validate]] the inputs, then calls the real function. Here, that means asking a weather [[API]].",
        "This is where safety lives. The model only **suggests**; your code decides. Check the inputs, check permissions, and ask a human before anything that can't be undone.",
      ],
      nodes: {
        llm: { tone: "done", badge: "waiting" },
        app: { tone: "active", badge: "executing", lines: [{ text: "✓ city is a string", mono: true }, { text: "→ GET /weather?city=…", mono: true, hl: true }] },
        tool: { tone: "active", badge: "200 OK" },
      },
      edges: { "llm-app": "done", "app-tool": "flow" },
    },
    {
      title: "The result goes back to the model",
      tag: "action",
      body: [
        "The weather data is added to the conversation as a **tool result**, tagged with the same ID as the request, and everything is sent back to the model.",
      ],
      nodes: {
        tool: { tone: "done", lines: [{ text: '{ "rain_chance": 0.7, "temp_c": 27 }', mono: true }] },
        app: { tone: "active", badge: null, lines: [{ text: "3 messages now", hl: true }] },
        llm: { tone: "active", badge: "thinking" },
      },
      edges: { "app-tool": "done", "tool-app": "flow", "app-llm": "flow" },
      inspector: {
        kind: "code",
        title: "Tool result",
        code: '{\n  "type": "tool_result",\n  "tool_use_id": "call_01",\n  "content": { "rain_chance": 0.7, "temp_c": 27 }\n}',
      },
    },
    {
      title: "The model writes the final answer",
      tag: "action",
      body: [
        "Now the model has real weather data in its [[context]], so it writes a normal answer. There's no tool call this time, so your app knows it's finished.",
      ],
      nodes: {
        llm: { tone: "done", badge: "answer", lines: null },
        app: { tone: "done", lines: null },
        user: { tone: "active", lines: [{ text: "Yes, there's a 70% chance of rain in Hyderabad today. Take the umbrella. ☔", hl: true }] },
      },
      edges: { "tool-app": "done", "app-llm": "done", "llm-app": "done", "app-user": "flow" },
    },
    {
      title: "An agent is this loop, repeated",
      tag: "insight",
      body: [
        "Give the model several tools and keep repeating this loop until it stops asking for them. That's an [[agent]]: it might search, then read, then calculate, then write, choosing each step itself.",
        "Safety rules for real apps: limit the number of steps, validate every input, log every tool call, and ask a human before anything that sends, pays or deletes.",
      ],
      analogy: "Giving the assistant a to-do list and letting them decide the order, but they must call you before spending money.",
      nodes: { app: { tone: "active", badge: "loop" }, user: { tone: "done" } },
      edges: { "app-user": "done" },
      inspector: { kind: "code", title: "agent.py (simplified)", code: LOOP },
    },
  ],
};
