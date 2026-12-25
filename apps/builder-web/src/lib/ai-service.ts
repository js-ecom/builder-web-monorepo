import "server-only";

export interface GenerateStorefrontDraftInput {
  prompt: string;
  storeName?: string;
}

export interface GeminiTextResponse {
  text: string;
  model: string;
}

const DEFAULT_MODEL = "gemini-3.5-flash-lite";

function getGeminiApiKey(): string {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in the environment.");
  }
  return apiKey;
}

export async function generateWithGemini(
  input: GenerateStorefrontDraftInput,
  model = DEFAULT_MODEL
): Promise<GeminiTextResponse> {
  const apiKey = getGeminiApiKey();
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent`;

  const systemInstruction =
    "You are the AI assistant for JS AI Website Builder. Return concise, structured storefront copy and block suggestions.";

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey,
    },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: systemInstruction }],
      },
      contents: [
        {
          role: "user",
          parts: [
            {
              text: input.storeName
                ? `Store: ${input.storeName}\nRequest: ${input.prompt}`
                : input.prompt,
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.7,
      },
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Gemini API error (${response.status}): ${errorText}`);
  }

  const data = (await response.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
  };

  const text =
    data.candidates?.[0]?.content?.parts
      ?.map((part) => part.text ?? "")
      .join("")
      .trim() ?? "";

  return { text, model };
}