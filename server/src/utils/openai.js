const OPENAI_API_KEY = process.env.OPENAI_API_KEY || '';

export async function generateWithAI(keywords, count = 10) {
  if (!OPENAI_API_KEY) {
    return null;
  }

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content:
              'You are a brand naming expert. Generate creative, memorable brand names based on given keywords. Return a JSON array of objects with "name" and "score" (1-100) properties. Names should be unique, catchy, and brandable.',
          },
          {
            role: 'user',
            content: `Generate ${count} brand names from these keywords: ${keywords.join(', ')}. Return only valid JSON.`,
          },
        ],
        temperature: 0.8,
        max_tokens: 800,
      }),
    });

    if (!response.ok) {
      console.warn('OpenAI API error:', response.status, await response.text());
      return null;
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '';
    const jsonMatch = content.match(/\[[\s\S]*\]/);
    if (!jsonMatch) return null;

    const parsed = JSON.parse(jsonMatch[0]);
    return parsed.filter((item) => item.name && item.score != null).slice(0, count);
  } catch (error) {
    console.warn('OpenAI request failed:', error.message);
    return null;
  }
}
