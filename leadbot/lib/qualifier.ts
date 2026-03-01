import { z } from "zod";

export const ExtractSchema = z.object({
  intent: z.enum(["buy", "rent"]).optional(),
  budgetAed: z.number().int().positive().optional(),
  area: z.string().min(2).optional(),
  timeline: z.string().min(2).optional(),
  finance: z.enum(["cash", "mortgage", "unknown"]).optional(),
  bedrooms: z.string().optional(),
  notes: z.string().optional(),
});
export type Extract = z.infer<typeof ExtractSchema>;

export function mergeExtract(oldF: Partial<Extract>, nextF: Extract): Extract {
  return {
    ...oldF,
    ...Object.fromEntries(
      Object.entries(nextF).filter(([, v]) => v !== undefined)
    ),
  } as Extract;
}

export function score(fields: Extract): "HOT" | "WARM" | "COLD" {
  const hasBudget = typeof fields.budgetAed === "number";
  const hasArea = !!fields.area;
  const hasTimeline = !!fields.timeline;

  const timelineHot = fields.timeline
    ? /today|this week|next week|within\s*1\s*month|30\s*days|immediately/i.test(
        fields.timeline
      )
    : false;

  if (hasBudget && hasArea && hasTimeline && timelineHot) return "HOT";
  if (
    (hasBudget && hasArea) ||
    (hasBudget && hasTimeline) ||
    (hasArea && hasTimeline)
  )
    return "WARM";
  return "COLD";
}

export function nextQuestion(fields: Extract): string | null {
  if (!fields.intent)
    return "Are you looking to *buy* or *rent* in Dubai?";
  if (!fields.budgetAed)
    return "What's your approximate budget in AED?";
  if (!fields.area)
    return "Which area(s) do you prefer? (e.g., Dubai Marina, Downtown, JVC)";
  if (!fields.timeline)
    return "What's your timeline to move/close? (e.g., 2 weeks, 1 month, 3 months)";
  if (!fields.finance)
    return "Is it *cash* or *mortgage* (or not sure yet)?";
  return null;
}
