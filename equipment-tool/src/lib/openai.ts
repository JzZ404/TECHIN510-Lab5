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

    console.assert(
      Array.isArray(response.choices),
      'OpenAI response must include a choices array'
    )

    const content = response.choices[0]?.message?.content?.trim()

    console.assert(
      typeof content === 'string' && content.length > 0,
      'OpenAI response must include non-empty message content'
    )

    if (!content) {
      return { name: rawName.slice(0, 40).trim(), needsReview: true }
    }

    return { name: content.slice(0, 40).trim(), needsReview: content.length > 40 }
  } catch {
    return { name: rawName.slice(0, 40).trim(), needsReview: true }
  }
}
