const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');
const { sanitizeInput, checkRelevance } = require('../lib/guardrails');
const { embedText } = require('../lib/embedder');
const { search } = require('../lib/retriever');
const { generateResponse } = require('../lib/gemini');

const REFUSAL_MESSAGE = 'I am the official AI assistant of the CEO and can only answer questions related to the CEO and the company. Please ask a relevant question.';
const ERROR_MESSAGE = 'I apologize, but I am unable to process your request at the moment. Please try again later.';
const WELCOME_MESSAGE = 'Hello! I am the official AI assistant for the CEO. Feel free to ask me anything about the CEO, the companies, our services, or achievements.';

const GREETING_PATTERNS = /^(hi+|hello+|hey+|greetings|good\s*(morning|afternoon|evening)|howdy|sup|yo|hola|namaste)\b/i;

const chatLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: {
    success: false,
    reply: 'You have reached the message limit. Please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

router.post('/', chatLimiter, async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return res.status(400).json({
        success: false,
        reply: 'Please provide a valid message.'
      });
    }

    const sanitized = sanitizeInput(message);
    if (sanitized.length < 2) {
      return res.json({ success: true, reply: REFUSAL_MESSAGE });
    }

    // Handle greetings
    if (GREETING_PATTERNS.test(sanitized.trim()) && sanitized.trim().split(/\s+/).length <= 4) {
      return res.json({ success: true, reply: WELCOME_MESSAGE });
    }

    const relevance = await checkRelevance(sanitized);
    if (!relevance.allowed) {
      return res.json({ success: true, reply: REFUSAL_MESSAGE });
    }

    const queryEmbedding = await embedText(sanitized);

    const results = search(queryEmbedding, 5, 0.50);
    if (results.length === 0) {
      return res.json({
        success: true,
        reply: 'I do not have sufficient information to answer that question. Please contact us directly for more details.'
      });
    }

    const reply = await generateResponse(sanitized, results);

    return res.json({ success: true, reply });

  } catch (error) {
    console.error('CEO Chat error:', error.message);
    const isQuota = error.status === 429 || error.message?.includes('429') || error.message?.includes('quota');
    return res.status(500).json({
      success: false,
      reply: isQuota
        ? 'The AI service is currently experiencing high demand. Please try again in a few minutes.'
        : ERROR_MESSAGE
    });
  }
});

module.exports = router;
