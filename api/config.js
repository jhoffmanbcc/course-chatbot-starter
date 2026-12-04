// Sends the chatbot's public display settings to the chat page.
// Nothing secret is returned here: no API key, no instructions.
//
// Optional Environment Variables:
//   CHATBOT_NAME     The name shown at the top of the chat window
//   OPENING_MESSAGE  The first message the chatbot shows, word for word

module.exports = function handler(req, res) {
  res.status(200).json({
    name: (process.env.CHATBOT_NAME || "").trim() || "Chatbot",
    openingMessage: (process.env.OPENING_MESSAGE || "").trim() || "Hello! How can I help you today?",
    ready: Boolean(process.env.OPENAI_API_KEY && (process.env.CHATBOT_INSTRUCTIONS || "").trim()),
  });
};
