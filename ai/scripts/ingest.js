require('dotenv').config({ path: require('path').join(__dirname, '..', '..', '.env') });
const fs = require('fs');
const path = require('path');
const { embedText } = require('../lib/embedder');
const { saveVectors } = require('../lib/retriever');

const TXT_PATH = path.join(__dirname, '..', 'data', 'ceo.txt');
const PDF_PATH = path.join(__dirname, '..', 'data', 'ceo.pdf');
const CHUNK_SIZE = 600;
const CHUNK_OVERLAP = 80;

function estimateTokens(text) {
  return Math.ceil(text.length / 4);
}

function chunkText(fullText) {
  const chunks = [];
  // Split by double newlines to get sections
  const sections = fullText.split(/\n\s*\n/).filter(s => s.trim().length > 20);

  let currentChunk = '';
  let chunkIndex = 0;

  for (const section of sections) {
    const cleaned = section.replace(/\s+/g, ' ').trim();
    const combined = currentChunk ? currentChunk + ' ' + cleaned : cleaned;

    if (estimateTokens(combined) > CHUNK_SIZE + 100) {
      if (currentChunk.trim()) {
        chunks.push({
          text: currentChunk.trim(),
          metadata: { chunk: ++chunkIndex }
        });
      }
      const words = currentChunk.split(' ');
      const overlapWords = words.slice(-CHUNK_OVERLAP);
      currentChunk = overlapWords.join(' ') + ' ' + cleaned;
    } else {
      currentChunk = combined;
    }
  }

  if (currentChunk.trim() && estimateTokens(currentChunk) > 50) {
    chunks.push({
      text: currentChunk.trim(),
      metadata: { chunk: ++chunkIndex }
    });
  }

  return chunks;
}

async function loadText() {
  // Prefer .txt file, fall back to .pdf
  if (fs.existsSync(TXT_PATH)) {
    console.log('Reading text file:', TXT_PATH);
    return fs.readFileSync(TXT_PATH, 'utf-8');
  }
  if (fs.existsSync(PDF_PATH)) {
    console.log('Reading PDF file:', PDF_PATH);
    const pdfParse = require('pdf-parse');
    const buffer = fs.readFileSync(PDF_PATH);
    const data = await pdfParse(buffer);
    return data.text;
  }
  console.error('ERROR: No source file found.');
  console.error('Place ceo.txt or ceo.pdf in backend/ai/data/');
  process.exit(1);
}

async function ingest() {
  console.log('=== CEO Knowledge Base Ingestion ===\n');

  if (!process.env.GEMINI_API_KEY) {
    console.error('ERROR: GEMINI_API_KEY not found in .env');
    process.exit(1);
  }

  const fullText = await loadText();
  console.log(`  Total chars: ${fullText.length}`);

  console.log('\nChunking text...');
  const chunks = chunkText(fullText);
  console.log(`  Created ${chunks.length} chunks`);

  if (chunks.length === 0) {
    console.error('ERROR: No chunks created. The file may be empty.');
    process.exit(1);
  }

  console.log('\nEmbedding chunks (this may take a minute)...');
  const embeddedChunks = [];
  for (let i = 0; i < chunks.length; i++) {
    const embedding = await embedText(chunks[i].text);
    embeddedChunks.push({
      text: chunks[i].text,
      metadata: chunks[i].metadata,
      embedding: embedding
    });
    process.stdout.write(`  Embedded ${i + 1}/${chunks.length}\r`);
    await new Promise(r => setTimeout(r, 200));
  }
  console.log(`\n  Embedded all ${embeddedChunks.length} chunks`);

  console.log('\nSaving vector store...');
  saveVectors(embeddedChunks);

  console.log('\n=== Ingestion Complete ===');
  console.log('Vector store ready. Start the server with: npm run dev');
}

ingest().catch(err => {
  console.error('Ingestion failed:', err);
  process.exit(1);
});
