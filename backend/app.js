const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const charactersRouter = require('./routes/characters');
const chatRouter = require('./routes/chat');

const app = express();

app.use(cors());
app.use(express.json());

// 프론트엔드 정적 파일 서빙
app.use(express.static(path.join(__dirname, '..', 'frontend')));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'html', 'index.html'));
});

app.use('/api/characters', charactersRouter);
app.use('/api/chat', chatRouter);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`서버 시작: http://localhost:${PORT}`);
});
