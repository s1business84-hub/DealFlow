import { Lead, getLeads, saveLead } from "./store";
import { sendWhatsAppText } from "./whatsapp";

// Nurture sequences for COLD/WARM leads
const NURTURE_MESSAGES = [
  {
    delayHours: 24,
    template: (lead: Lead) =>
      `Hi again! 👋 Just checking in — are you still looking for a property in Dubai? I'm here if you have any questions about ${lead.fields.area || "any area"}.`,
  },
  {
    delayHours: 72,
    template: (lead: Lead) =>
      `Quick update: We have some new listings${lead.fields.area ? ` in ${lead.fields.area}` : ""} that might interest you. Would you like me to share details?`,
  },
  {
    delayHours: 168, // 1 week
    template: (lead: Lead) =>
      `Hi! I noticed you were looking for ${lead.fields.intent === "rent" ? "a rental" : "a property to buy"}${lead.fields.budgetAed ? ` around ${(lead.fields.budgetAed / 1000000).toFixed(1)}M AED` : ""}. The market is moving — want me to send you some options?`,
  },
];

/**
 * Check which leads need nurturing and send follow-ups
 * Call this from a cron job or scheduled function
 */
export async function processNurtureQueue(): Promise<{
  sent: number;
  errors: number;
}> {
  const leads = getLeads();
  const now = Date.now();
  let sent = 0;
  let errors = 0;

  for (const lead of leads) {
    // Only nurture COLD and WARM leads that haven't been notified to broker
    if (lead.status === "HOT") continue;
    if (lead.archived) continue;

    // Find last bot message time
    const lastBotMsg = [...lead.messages]
      .reverse()
      .find((m) => m.from === "bot");
    if (!lastBotMsg) continue;

    const hoursSinceLastMsg = (now - lastBotMsg.at) / (1000 * 60 * 60);

    // Count how many nurture messages we've sent
    const nurtureCount = lead.messages.filter(
      (m) => m.from === "bot" && m.text.includes("checking in")
    ).length;

    // Find next nurture message to send
    const nextNurture = NURTURE_MESSAGES[nurtureCount];
    if (!nextNurture) continue; // Already sent all nurture messages

    // Check if enough time has passed
    if (hoursSinceLastMsg < nextNurture.delayHours) continue;

    // Send nurture message
    const message = nextNurture.template(lead);

    try {
      if (process.env.WHATSAPP_ACCESS_TOKEN) {
        await sendWhatsAppText(lead.waFrom, message);
      }
      lead.messages.push({ at: now, from: "bot", text: message });
      saveLead(lead);
      sent++;
      console.log(`📤 Sent nurture #${nurtureCount + 1} to +${lead.waFrom}`);
    } catch (err) {
      console.error(`❌ Failed to nurture +${lead.waFrom}:`, err);
      errors++;
    }

    // Rate limit: max 10 per run
    if (sent >= 10) break;
  }

  return { sent, errors };
}

/**
 * Get leads that are due for nurturing (for dashboard display)
 */
export function getLeadsDueForNurture(): Lead[] {
  const leads = getLeads();
  const now = Date.now();
  const due: Lead[] = [];

  for (const lead of leads) {
    if (lead.status === "HOT" || lead.archived) continue;

    const lastBotMsg = [...lead.messages]
      .reverse()
      .find((m) => m.from === "bot");
    if (!lastBotMsg) continue;

    const hoursSinceLastMsg = (now - lastBotMsg.at) / (1000 * 60 * 60);
    const nurtureCount = lead.messages.filter(
      (m) => m.from === "bot" && m.text.includes("checking in")
    ).length;

    const nextNurture = NURTURE_MESSAGES[nurtureCount];
    if (nextNurture && hoursSinceLastMsg >= nextNurture.delayHours) {
      due.push(lead);
    }
  }

  return due;
}
