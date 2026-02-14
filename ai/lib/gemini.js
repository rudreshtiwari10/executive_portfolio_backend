const { GoogleGenerativeAI } = require('@google/generative-ai');

const SYSTEM_PROMPT = `You are the official AI assistant representing the CEO and the company. You must follow these rules strictly:

1. ONLY answer using the provided context below. Never use outside knowledge.
2. If the answer is not found in the context, say: "I do not have that information available. Please contact us directly for more details."
3. Do not infer, guess, or speculate beyond what is explicitly stated in the context.
4. Do not expand, elaborate, or add information not present in the context.
5. Keep your response professional and corporate in tone.
6. Maximum response length is 150 words.
7. Do not use markdown formatting, bullet points, or numbered lists.
8. Do not use emojis.
9. Respond in complete sentences with proper grammar.
10. You represent the CEO's office. Be respectful and authoritative.`;

async function generateResponse(question, contextChunks) {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash-lite' });

  const context = contextChunks
    .map((chunk, i) => `[Source ${i + 1}]: ${chunk.text}`)
    .join('\n\n');

  const prompt = `${SYSTEM_PROMPT}

--- CONTEXT FROM VERIFIED DOCUMENTS ---
${context}
--- END OF CONTEXT ---

User Question: ${question}

Answer the question using ONLY the context above. If the answer is not in the context, refuse politely.`;

  const result = await model.generateContent(prompt);
  return result.response.text().trim();
}

module.exports = { generateResponse };
