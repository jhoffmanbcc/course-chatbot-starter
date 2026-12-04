// Course Chatbot Starter: the chatbot's "backend".
//
// This file runs on Vercel, not in the visitor's browser. It reads the
// chatbot's instructions from Environment Variables, adds the conversation
// so far, and asks the OpenAI API for the next reply. The API key never
// leaves the server.
//
// Environment Variables (set in Vercel > Environment Variables):
//   OPENAI_API_KEY        required  Your secret key from platform.openai.com
//   CHATBOT_INSTRUCTIONS  required  Your Agent Instructions from Chapter 4
//   KNOWLEDGE_BASE        optional  Your Knowledge Base from Chapter 4, pasted as text
//   OPENAI_MODEL          optional  Defaults to gpt-6-luna

const DEFAULT_MODEL = "gpt-6-luna";
const MAX_MESSAGES = 20; // only the most recent turns are sent
const MAX_MESSAGE_CHARS = 2000; // one visitor message cannot exceed this
const MAX_OUTPUT_TOKENS = 1200;
const API_URL = process.env.OPENAI_API_URL || "https://api.openai.com/v1/responses";

function buildInstructions() {
  const instructions = (process.env.CHATBOT_INSTRUCTIONS || "").trim();
  // CONTEXT_DNA is accepted as an older name for the same setting.
  const knowledge = (process.env.KNOWLEDGE_BASE || process.env.CONTEXT_DNA || "").trim();
  if (!knowledge) return instructions;
  return (
    instructions +
    "\n\n# KNOWLEDGE BASE\n" +
    "The text below is the Knowledge Base referred to in the instructions above. " +
    "Search it first when a user asks a factual question. " +
    "If the answer is not here, say so instead of inventing one.\n\n" +
    knowledge
  );
}

function cleanMessages(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (m) =>
        m &&
        (m.role === "user" || m.role === "assistant") &&
        typeof m.content === "string" &&
        m.content.trim() !== ""
    )
    .slice(-MAX_MESSAGES)
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_MESSAGE_CHARS) }));
}

function readReply(data) {
  if (!data || !Array.isArray(data.output)) return "";
  // The model can return more than one message (a short lead-in, then the
  // answer). Only the last message is the reply meant for the visitor.
  const messages = data.output.filter(
    (item) => item.type === "message" && Array.isArray(item.content)
  );
  if (messages.length === 0) return "";
  return messages[messages.length - 1].content
    .filter((part) => part.type === "output_text" && typeof part.text === "string")
    .map((part) => part.text)
    .join("")
    .trim();
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Use POST." });
    return;
  }

  if (!process.env.OPENAI_API_KEY) {
    res.status(500).json({
      error:
        "Setup needed: OPENAI_API_KEY is missing. Add it in Vercel under Environment Variables, then redeploy.",
    });
    return;
  }
  if (!(process.env.CHATBOT_INSTRUCTIONS || "").trim()) {
    res.status(500).json({
      error:
        "Setup needed: CHATBOT_INSTRUCTIONS is missing. Add it in Vercel under Environment Variables, then redeploy.",
    });
    return;
  }

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch (e) {
      body = {};
    }
  }
  const messages = cleanMessages(body && body.messages);
  if (messages.length === 0 || messages[messages.length - 1].role !== "user") {
    res.status(400).json({ error: "Send at least one user message." });
    return;
  }

  const model = (process.env.OPENAI_MODEL || "").trim() || DEFAULT_MODEL;
  const payload = {
    model,
    instructions: buildInstructions(),
    input: messages,
    max_output_tokens: MAX_OUTPUT_TOKENS,
  };
  // The default model answers faster and cheaper with reasoning turned off.
  if (model === DEFAULT_MODEL) payload.reasoning = { effort: "none" };

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + process.env.OPENAI_API_KEY,
      },
      body: JSON.stringify(payload),
    });
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      const detail = data && data.error && data.error.message ? data.error.message : "No details returned.";
      console.error("OpenAI error", response.status, detail);
      let hint = "The AI service returned an error.";
      if (response.status === 401) hint = "The API key was rejected. Check OPENAI_API_KEY in Vercel, then redeploy.";
      if (response.status === 429) hint = "The OpenAI account is out of credit or over its rate limit. Check Billing at platform.openai.com.";
      if (response.status === 404 || response.status === 400) hint = "The request was rejected. If you set OPENAI_MODEL, check the model name.";
      res.status(502).json({ error: hint, detail });
      return;
    }

    const reply = readReply(data);
    if (!reply) {
      res.status(502).json({ error: "The AI returned an empty reply. Please try again." });
      return;
    }
    res.status(200).json({ reply });
  } catch (err) {
    console.error("Request failed", err);
    res.status(502).json({ error: "Could not reach the AI service. Please try again." });
  }
};
