const db = require('../db/database');

// 단어 끝의 조사를 제거한다. 조사가 겹치는 경우가 있어 반복 처리
// 예: "명량에서" -> "명량에" -> "명량"
const PARTICLES = ['은', '는', '이', '가', '을', '를', '에', '의', '도', '로', '와', '과', '요', '만', '께', '서'];

function stripParticle(word) {
  while (word.length >= 3 && PARTICLES.includes(word[word.length - 1])) {
    word = word.slice(0, -1);
  }
  return word;
}

function extractKeywords(question) {
  return question
    .replace(/[?!.,~'"]/g, ' ')
    .split(/\s+/)
    .map(stripParticle)
    .filter(word => word.length >= 2);
}

// 질문 키워드로 해당 인물의 사료를 검색 (최대 3건)
function searchDocuments(characterId, question) {
  const words = extractKeywords(question);
  if (words.length === 0) return [];

  const found = new Map();

  const stmt = db.prepare(`
    SELECT id, source, content, link FROM documents
    WHERE character_id = ?
      AND (keywords LIKE ? OR content LIKE ?)
  `);

  for (const word of words) {
    const pattern = `%${word}%`;
    for (const row of stmt.all(characterId, pattern, pattern)) {
      found.set(row.id, row);
    }
  }

  return [...found.values()].slice(0, 3);
}

module.exports = { searchDocuments };
