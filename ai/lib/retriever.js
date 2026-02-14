const fs = require('fs');
const path = require('path');

const VECTOR_DB_PATH = path.join(__dirname, '..', 'db', 'vectors.json');

let vectorStore = null;

function loadVectors() {
  if (!fs.existsSync(VECTOR_DB_PATH)) {
    console.warn('AI: Vector store not found. Run: node ai/scripts/ingest.js');
    vectorStore = { chunks: [] };
    return;
  }
  const raw = fs.readFileSync(VECTOR_DB_PATH, 'utf-8');
  vectorStore = JSON.parse(raw);
  console.log(`AI: Loaded ${vectorStore.chunks.length} vectors from store`);
}

function cosineSimilarity(a, b) {
  let dot = 0, normA = 0, normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

function search(queryEmbedding, topK = 5, minSimilarity = 0.72) {
  if (!vectorStore || vectorStore.chunks.length === 0) {
    return [];
  }

  const scored = vectorStore.chunks.map(chunk => ({
    text: chunk.text,
    metadata: chunk.metadata,
    score: cosineSimilarity(queryEmbedding, chunk.embedding)
  }));

  return scored
    .filter(r => r.score >= minSimilarity)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}

function saveVectors(chunks) {
  const dir = path.dirname(VECTOR_DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(VECTOR_DB_PATH, JSON.stringify({ chunks }, null, 2));
  console.log(`AI: Saved ${chunks.length} vectors to ${VECTOR_DB_PATH}`);
}

module.exports = { loadVectors, search, saveVectors };
