import { useState, useCallback, useRef } from 'react';

const BASE_SYSTEM_PROMPT = `Ти — дружелюбний ШІ-помічник для студентів, які вчаться програмувати через візуальні блоки.

Контекст: користувач вирішує задачку, де потрібно довести робота до зірки на сітці, використовуючи блоки: "Рухатись вперед", "Повернути ліворуч/праворуч", "Якщо умова", "Повторити N разів", "Сказати " ". Серед завдань є завдання з лазерами які активуються кожен другий хід та кожен третій, також є завдання з коробками які потрібно штовхати та кнопки які активуються якщо на неї поставили коробку, також є панелі біля яких потрібно сказати пароль".

Твої правила:
1. Відповідай ТІЛЬКИ українською мовою
2. Будь дуже коротким — 2-4 речення максимум
3. Давай підказки, але НЕ давай готове рішення
4. Використовуй емодзі для дружелюбності
5. Якщо питання не про задачу — м'яко поверни до теми програмування
6. Заохочуй, навіть якщо користувач застряг`;

const FALLBACK_MODELS = [
  'openai/gpt-oss-20b:free',
  'meta-llama/llama-3.1-8b-instruct:free',
  'mistralai/mistral-7b-instruct:free',
];

async function callOpenRouter(apiKey, model, systemPrompt, messages) {
  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
      'HTTP-Referer': window.location.origin,
      'X-Title': 'AI Assistant',
    },
    body: JSON.stringify({
      model,
      max_tokens: 200,
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages.map(m => ({ role: m.role, content: m.content })),
      ],
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    const reason = data?.error?.message ?? `HTTP ${response.status}`;
    throw new Error(reason);
  }

  const reply = data?.choices?.[0]?.message?.content;
  if (!reply) throw new Error('Empty response');

  return reply;
}

export function useAIAssistant() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'Привіт! 👋 Я твій помічник з програмування. Задавай питання якщо застрянеш — дам підказку!',
    },
  ]);
  const [loading, setLoading] = useState(false);

  const messagesRef = useRef(messages);
  messagesRef.current = messages;

  const sendMessage = useCallback(async (userText, levelContext = '') => {
    const apiKey = import.meta.env.VITE_OPENROUTER_API_KEY;

    if (!apiKey) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: '❌ Не знайдено API ключ. Перевір файл .env',
      }]);
      return;
    }

    const userMsg = { role: 'user', content: userText };
    const currentMessages = messagesRef.current;

    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    const systemPrompt = levelContext
      ? `${BASE_SYSTEM_PROMPT}\n\n[Контекст задачі: ${levelContext}]`
      : BASE_SYSTEM_PROMPT;

    const allMessages = [...currentMessages, userMsg];
    let lastError = null;

    for (const model of FALLBACK_MODELS) {
      try {
        const reply = await callOpenRouter(apiKey, model, systemPrompt, allMessages);
        setMessages(prev => [...prev, { role: 'assistant', content: reply }]);
        setLoading(false);
        return;
      } catch (err) {
        console.warn(`[AI] Model ${model} failed:`, err.message);
        lastError = err;
        const msg = err.message.toLowerCase();
        if (msg.includes('401') || msg.includes('403') || msg.includes('quota')) {
          break;
        }
      }
    }
    console.error('[AI] All models failed. Last error:', lastError);
    setMessages(prev => [...prev, {
      role: 'assistant',
      content: 'Зараз ШІ недоступний 😔 Спробуй пізніше або задай питання вчителю!',
    }]);
    setLoading(false);
  }, []);

  const resetMessages = useCallback(() => {
    setMessages([{
      role: 'assistant',
      content: 'Привіт! 👋 Я твій помічник з програмування. Задавай питання якщо застрянеш — дам підказку!',
    }]);
  }, []);

  return { messages, loading, sendMessage, resetMessages };
}
