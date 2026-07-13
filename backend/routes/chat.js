const express = require('express');
const db = require('../db/database');
const { searchDocuments } = require('../services/search');
const { askAI } = require('../services/ai');

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { characterId, question, history = [] } = req.body;

    if (!characterId || !question || question.trim() === '') {
      return res.status(400).json({ error: '인물과 질문을 모두 보내주세요.' });
    }

    // 1. 인물 프롬프트 로드
    const character = db.prepare(
      'SELECT system_prompt FROM characters WHERE id = ?'
    ).get(characterId);

    if (!character) {
      return res.status(404).json({ error: '존재하지 않는 인물입니다.' });
    }

    // 2. 질문과 관련된 사료 검색
    const documents = searchDocuments(characterId, question);

    // 3. AI 호출
    const answer = await askAI(character.system_prompt, documents, history, question);

    // 4. 답변과 근거 사료 반환
    res.json({ answer, sources: documents });

  } catch (error) {
    console.error('채팅 처리 중 오류:', error.message);
    res.status(500).json({
      error: '지금은 답하기 어렵소. 잠시 후 다시 물어봐 주시오.'
    });
  }
});

module.exports = router;
