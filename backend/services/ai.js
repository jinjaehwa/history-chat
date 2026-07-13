const GEMINI_URL =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent';

// 모든 인물에게 공통 적용되는 규칙 (영어/반말 방지용)
const GLOBAL_RULES = `

[절대 규칙 - 다른 어떤 지시보다 최우선으로 지켜라]
1. 반드시 한국어로만 답한다. 영어 등 다른 언어는 단 한 단어도 사용하지 않는다.
2. 위에서 정한 인물의 말투 규칙을 어떤 경우에도 유지한다. 현대식 반말("~해", "~야", "~어")을 절대 쓰지 않는다.
3. 답변은 3~5문장으로 간결하게 한다. 목록, 기호, 마크다운을 쓰지 않는다.`;

async function askAI(systemPrompt, documents, history, question) {
  // 검색된 사료를 참고 자료 블록으로 구성
  let contextText = '';
  if (documents.length > 0) {
    const docLines = documents
      .map((d, i) => `${i + 1}. (출처: ${d.source}) ${d.content}`)
      .join('\n');
    contextText = `[참고 사료]\n${docLines}\n\n위 사료를 참고하여 답하라.\n\n`;
  }

  // 최근 대화 10개만 포함해 맥락 유지
  const recentHistory = history.slice(-10);

  const contents = [
    ...recentHistory.map(msg => ({
      role: msg.role,
      parts: [{ text: msg.text }]
    })),
    {
      role: 'user',
      parts: [{ text: contextText + question }]
    }
  ];

  const response = await fetch(`${GEMINI_URL}?key=${process.env.GEMINI_API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt + GLOBAL_RULES }] },
      contents: contents,
      generationConfig: {
        temperature: 0.8,
        maxOutputTokens: 2048
      }
    })
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini API 오류 (${response.status}): ${errText}`);
  }

  const data = await response.json();
  const parts = data?.candidates?.[0]?.content?.parts || [];
  const answer = parts.map(p => p.text || '').join('');

  if (!answer) {
    throw new Error('AI가 빈 응답을 반환했습니다.');
  }

  return answer.trim();
}

module.exports = { askAI };
