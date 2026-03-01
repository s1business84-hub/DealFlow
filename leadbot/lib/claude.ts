import Anthropic from "@anthropic-ai/sdk";
import { ExtractSchema, type Extract } from "./qualifier";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY! });
const model = process.env.CLAUDE_MODEL || "claude-opus-4-6";

export async function extractLeadFields(
  conversation: string
): Promise<Extract> {
  const system = `
You are an AI lead qualifier for a Dubai real estate broker.
Extract structured fields from the chat. If a field is unknown, omit it.
Budget must be numeric AED if possible. Keep "notes" short.
Return ONLY valid JSON.
`;

  const user = `
CHAT:
${conversation}

JSON schema:
{
  "intent": "buy|rent",
  "budgetAed": number,
  "area": string,
  "timeline": string,
  "finance": "cash|mortgage|unknown",
  "bedrooms": string,
  "notes": string
}
`;

  const msg = await client.messages.create({
    model,
    max_tokens: 500,
    system,
    messages: [{ role: "user", content: user }],
  });

  const text = msg.content
    .filter((c) => c.type === "text")
    .map((c) => (c.type === "text" ? c.text : ""))
    .join("\n")
    .trim();

  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(text);
  } catch {
    const m = text.match(/\{[\s\S]*\}/);
    parsed = m ? JSON.parse(m[0]) : {};
  }

  const safe = ExtractSchema.safeParse(parsed);
  return safe.success ? safe.data : {};
}

export async function brokerSummary(
  fields: Extract,
  lastMessages: string
): Promise<string> {
  const system = `
You write ultra-concise broker summaries for Dubai real estate leads.
Output: 4-6 lines max. Use bullets. Include: intent, budget, area, timeline, finance, and a suggested next WhatsApp message.
`;

  const user = `
FIELDS: ${JSON.stringify(fields)}
LAST CHAT:
${lastMessages}
`;

  const msg = await client.messages.create({
    model,
    max_tokens: 300,
    system,
    messages: [{ role: "user", content: user }],
  });

  return msg.content
    .filter((c) => c.type === "text")
    .map((c) => (c.type === "text" ? c.text : ""))
    .join("\n")
    .trim();
}
