import OpenAI from 'openai'

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

export async function cleanProductName(
  rawName: string
): Promise<{ name: string; needsReview: boolean }> {
  try {
    const response = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'user',
          content: `Shorten this product name to under 40 characters, keeping brand and key specs. Return only the shortened name, nothing else.\n\n${rawName}`,
        },
      ],
      max_tokens: 60,
    })
    const name = response.choices[0]?.message?.content?.trim() ?? rawName.slice(0, 40)
    return { name, needsReview: false }
  } catch {
    return { name: rawName.slice(0, 40), needsReview: true }
  }
}
