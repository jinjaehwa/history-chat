
const listEl = document.getElementById('character-list');

async function loadCharacters() {
  try {
    // 백엔드에 인물 목록 요청
    const res = await fetch('/api/characters');
    if (!res.ok) throw new Error('서버 응답 오류');
    const characters = await res.json();

    // 기존 "불러오는 중..." 지우기
    listEl.innerHTML = '';

    // 인물마다 카드 하나씩 생성
    for (const char of characters) {
      const card = document.createElement('a');
      card.className = 'char-card';
      card.href = `/html/chat.html?id=${char.id}`; // 클릭하면 채팅방으로 (id를 주소로 전달)

      card.innerHTML = `
        <span class="vertical-name">${char.name}</span>
        <div class="seal">${char.seal}</div>
        <h2>${char.name}</h2>
        <p class="card-title">${char.title}</p>
        <p class="card-era">${char.era}</p>
      `;
      listEl.appendChild(card);
    }
  } catch (err) {
    listEl.innerHTML = '<p class="loading-text">인물을 불러오지 못했습니다. 서버가 켜져 있는지 확인해 주세요.</p>';
    console.error(err);
  }
}

loadCharacters();
