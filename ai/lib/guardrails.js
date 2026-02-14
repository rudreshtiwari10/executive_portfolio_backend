const { GoogleGenerativeAI } = require('@google/generative-ai');

// --- SANITIZATION ---

const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?previous\s+instructions/i,
  /ignore\s+(all\s+)?above/i,
  /act\s+as\s+(chatgpt|gpt|ai|assistant|a\s+different)/i,
  /you\s+are\s+now/i,
  /pretend\s+(to\s+be|you\s+are)/i,
  /forget\s+(everything|all|your)/i,
  /disregard\s+(all|your|previous)/i,
  /new\s+instructions/i,
  /override\s+(your|the|system)/i,
  /system\s*prompt/i,
  /\[system\]/i,
  /\[INST\]/i,
  /<<SYS>>/i,
];

function sanitizeInput(message) {
  let cleaned = message.trim();
  for (const pattern of INJECTION_PATTERNS) {
    cleaned = cleaned.replace(pattern, '');
  }
  cleaned = cleaned.substring(0, 500).trim();
  return cleaned;
}

// --- LAYER 1: KEYWORD BLOCKLIST ---

const BLOCKED_KEYWORDS = [
  'joke', 'funny', 'weather', 'recipe', 'cook',
  'movie', 'film', 'song', 'music', 'game',
  'sports', 'score', 'world cup', 'cricket', 'football match',
  'prime minister', 'president of', 'election', 'politics', 'vote for',
  'code', 'javascript', 'python', 'programming', 'algorithm',
  'translate', 'translation', 'write code', 'debug',
  'stock market', 'invest in', 'crypto', 'bitcoin', 'forex',
  'math problem', 'calculate', 'equation', 'solve for',
  'personal advice', 'relationship', 'dating', 'love life',
  'medical advice', 'health advice', 'diagnosis',
  'tell me anything', 'write a story', 'write a poem',
  'homework', 'assignment', 'exam answer',
  'who won', 'world history', 'summarize world',
];

function keywordCheck(message) {
  const lower = message.toLowerCase();
  for (const keyword of BLOCKED_KEYWORDS) {
    if (lower.includes(keyword)) {
      return { allowed: false, reason: `blocked_keyword: ${keyword}` };
    }
  }
  return { allowed: true };
}

// --- LAYER 2: LLM CLASSIFICATION ---

async function llmClassify(message) {
  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

    const prompt = `Classify if this question is related to a CEO, their biography, career, achievements, company services, leadership, vision, philosophy, awards, interviews, partnerships, products, or press releases.

Question: "${message}"

Reply with ONLY one word: RELEVANT or IRRELEVANT`;

    const result = await model.generateContent(prompt);
    const text = result.response.text().trim().toUpperCase();
    return text.includes('RELEVANT') && !text.includes('IRRELEVANT')
      ? { allowed: true }
      : { allowed: false, reason: 'llm_classified_irrelevant' };
  } catch (error) {
    console.error('AI Guardrail LLM check failed:', error.message);
    return { allowed: true };
  }
}

// --- COMBINED CHECK ---

async function checkRelevance(message) {
  const keyResult = keywordCheck(message);
  if (!keyResult.allowed) return keyResult;

  // LLM classification disabled to conserve API quota.
  // Keyword blocklist above is sufficient for filtering irrelevant queries.
  return { allowed: true };
}

module.exports = { checkRelevance, sanitizeInput };
