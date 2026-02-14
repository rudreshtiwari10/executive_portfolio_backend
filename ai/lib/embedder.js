const { GoogleGenerativeAI } = require('@google/generative-ai');

let model = null;

function getModel() {
  if (!model) {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    model = genAI.getGenerativeModel({ model: 'gemini-embedding-001' });
  }
  return model;
}

async function embedText(text) {
  const m = getModel();
  const result = await m.embedContent(text);
  return result.embedding.values;
}

async function embedBatch(texts) {
  const embeddings = [];
  for (const text of texts) {
    const embedding = await embedText(text);
    embeddings.push(embedding);
    await new Promise(r => setTimeout(r, 100));
  }
  return embeddings;
}

module.exports = { embedText, embedBatch };
