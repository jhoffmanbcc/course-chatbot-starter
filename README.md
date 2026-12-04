# Course Chatbot Starter

A small chatbot you can publish on Vercel and embed in a web page. It has no
framework and no build step: one chat page and two short server files.

It replaces the earlier OpenAI Agent Builder + ChatKit setup, which stopped
working when OpenAI shut down Agent Builder on November 30, 2026.

## How it works

| File | What it does |
|---|---|
| `index.html` | The chat window visitors see |
| `api/chat.js` | Runs on Vercel. Sends your instructions and the conversation to the OpenAI API and returns the reply |
| `api/config.js` | Tells the chat window your chatbot's name and opening message |

Your chatbot's behavior is not written in the code. It comes from
Environment Variables that you enter in Vercel.

## Environment Variables

| Name | Required | Value |
|---|---|---|
| `OPENAI_API_KEY` | Yes | Your secret key from platform.openai.com |
| `CHATBOT_INSTRUCTIONS` | Yes | The Agent Instructions you wrote and tested in Chapter 4 |
| `KNOWLEDGE_BASE` | Recommended | The full text of the Knowledge Base you created in Chapter 4 |
| `CHATBOT_NAME` | Optional | The name shown at the top of the chat window |
| `OPENING_MESSAGE` | Optional | The first message your chatbot shows, word for word |
| `OPENAI_MODEL` | Optional | Defaults to `gpt-6-luna` |

Type the names exactly as shown. After you change any value, redeploy the
project in Vercel so the change takes effect.

## Publish it

1. Fork this repository into your own GitHub account.
2. In Vercel, add a new project and import your fork.
3. Add the Environment Variables above.
4. Press Deploy, then open the address Vercel gives you.

## Limits built in

- Only the most recent 20 messages are sent with each request.
- A visitor message is cut off at 2,000 characters.
- Each reply is capped in length.

These keep costs small, but the chatbot is public: anyone with the address
can use it, and each reply is charged to your OpenAI account. Set a monthly
budget under Billing at platform.openai.com.
