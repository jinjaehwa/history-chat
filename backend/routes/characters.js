const express = require('express');
const db = require('../db/database');

const router = express.Router();

// 인물 목록 (system_prompt는 서버에서만 사용하므로 내려주지 않는다)
router.get('/', (req, res) => {
  const characters = db.prepare(
    'SELECT id, name, title, era, seal, greeting FROM characters'
  ).all();
  res.json(characters);
});

// 인물 상세
router.get('/:id', (req, res) => {
  const character = db.prepare(
    'SELECT id, name, title, era, seal, greeting FROM characters WHERE id = ?'
  ).get(req.params.id);

  if (!character) {
    return res.status(404).json({ error: '존재하지 않는 인물입니다.' });
  }
  res.json(character);
});

module.exports = router;
