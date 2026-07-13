
// --- 화면 요소들 ---
const chatBox = document.getElementById('chat-box');
const input = document.getElementById('question-input');
const sendBtn = document.getElementById('send-btn');

// --- 상태 ---
// 주소에서 인물 id 꺼내기 (chat.html?id=1 → "1")
const characterId = new URLSearchParams(location.search).get('id');

// 대화 이력. AI는 기억이 없어서 이 배열을 매 요청마다 같이 보냄.
// 형식: { role: 'user' 또는 'model', text: '...' }
const history = [];

// ------------------------------------------------------------
// 말풍선 만들기
// who: 'user' | 'character' | 'thinking'
// sources: 참고 사료 배열 (인물 답변에만 존재)
// ------------------------------------------------------------
function addBubble(text, who, sources = []) {
  const bubble = document.createElement('div');
  bubble.className = `bubble ${who === 'thinking' ? 'character thinking' : who}`;
  bubble.textContent = text;

  // 근거 사료가 있으면 "근거 보기" 버튼 + 숨겨진 출처 패널 추가
  if (sources.length > 0) {
    const toggle = document.createElement('button');
    toggle.className = 'source-toggle';
    toggle.textContent = `근거 보기 (${sources.length})`;

    const panel = document.createElement('div');
    panel.className = 'source-panel';
    panel.hidden = true; // 처음엔 숨김
    // 사료마다: 출처 제목 + 내용 + (링크가 있으면) 원문 보기 링크
    // 원문 링크는 국사편찬위원회 사이트(조선왕조실록 등)의 해당 기사로 연결됨
    panel.innerHTML = sources
      .map(s => {
        const linkTag = s.link
          ? `<a href="${s.link}" target="_blank" rel="noopener">원문 보기 ↗</a>`
          : '';
        return `<div class="source-item"><strong>${s.source}</strong>${s.content} ${linkTag}</div>`;
      })
      .join('');

    // 버튼 누를 때마다 보이기/숨기기 전환
    toggle.addEventListener('click', () => {
      panel.hidden = !panel.hidden;
      toggle.textContent = panel.hidden ? `근거 보기 (${sources.length})` : '근거 접기';
    });

    bubble.appendChild(toggle);
    bubble.appendChild(panel);
  }

  chatBox.appendChild(bubble);
  chatBox.scrollTop = chatBox.scrollHeight; // 새 메시지로 자동 스크롤
  return bubble;
}

// ------------------------------------------------------------
// 인물 정보 불러와서 화면 세팅 (입장 시 1회)
// ------------------------------------------------------------
async function loadCharacter() {
  try {
    const res = await fetch(`/api/characters/${characterId}`);
    if (!res.ok) throw new Error('인물 정보를 불러오지 못했습니다');
    const char = await res.json();

    document.getElementById('char-name').textContent = char.name;
    document.getElementById('char-title').textContent = char.title;
    document.getElementById('char-seal').textContent = char.seal;
    document.title = `${char.name} — 역사 인물 채팅방`;

    // 첫 인사말 표시
    addBubble(char.greeting, 'character');
  } catch (err) {
    addBubble('인물을 불러오지 못했습니다. 첫 화면으로 돌아가 다시 시도해 주세요.', 'character');
    console.error(err);
  }
}

// ------------------------------------------------------------
// 질문 보내기 (핵심 함수)
// ------------------------------------------------------------
async function sendQuestion() {
  const question = input.value.trim();
  if (question === '') return;

  // 1) 유저 말풍선 표시 + 입력창 비우기 + 버튼 잠금(연타 방지)
  addBubble(question, 'user');
  input.value = '';
  sendBtn.disabled = true;

  // 2) "생각 중" 말풍선 표시 (응답 오면 교체)
  const thinkingBubble = addBubble('붓을 들어 생각을 정리하는 중...', 'thinking');

  try {
    // 3) 백엔드 호출 — 인물 id + 질문 + 대화 이력을 함께 보냄
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ characterId, question, history })
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || '서버 오류');

    // 4) "생각 중" 말풍선을 지우고 진짜 답변으로 교체
    thinkingBubble.remove();
    addBubble(data.answer, 'character', data.sources);

    // 5) 대화 이력에 이번 문답 추가 (다음 질문 때 맥락으로 전달됨)
    history.push({ role: 'user', text: question });
    history.push({ role: 'model', text: data.answer });

  } catch (err) {
    thinkingBubble.remove();
    addBubble('지금은 답하기 어렵소. 잠시 후 다시 물어봐 주시오.', 'character');
    console.error(err);
  } finally {
    sendBtn.disabled = false; // 성공하든 실패하든 버튼 잠금 해제
    input.focus();
  }
}

// --- 이벤트 연결: 버튼 클릭 또는 Enter로 전송 ---
sendBtn.addEventListener('click', sendQuestion);
input.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') sendQuestion();
});

// 시작!
loadCharacter();
