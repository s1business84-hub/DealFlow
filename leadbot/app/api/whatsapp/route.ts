import { NextResponse } from "next/server";
import { upsertLeadByFrom, saveLead } from "@/lib/store";
import { extractLeadFields, brokerSummary } from "@/lib/claude";
import { mergeExtract, nextQuestion, score } from "@/lib/qualifier";
import { sendWhatsAppText } from "@/lib/whatsapp";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  if (mode === "subscribe" && token === process.env.WHATSAPP_VERIFY_TOKEN) {
    return new NextResponse(challenge ?? "", { status: 200 });
  }
  return new NextResponse("Forbidden", { status: 403 });
}

export async function POST(req: Request) {
  const payload = await req.json();

  const entry = payload?.entry?.[0];
  const change = entry?.changes?.[0];
  const value = change?.value;

  const messages = value?.messages;
  if (!messages?.length) return NextResponse.json({ ok: true });

  const msg = messages[0];
  const from = msg.from as string;
  const text = msg?.text?.body as string | undefined;
  if (!from || !text) return NextResponse.json({ ok: true });

  const lead = upsertLeadByFrom(from);
  lead.messages.push({ at: Date.now(), from: "lead", text });
  saveLead(lead);

  const convo = lead.messages
    .slice(-20)
    .map((m) => `${m.from.toUpperCase()}: ${m.text}`)
    .join("\n");

  const extracted = await extractLeadFields(convo);
  lead.fields = mergeExtract(lead.fields, extracted);
  lead.status = score(lead.fields);
  saveLead(lead);

  const q = nextQuestion(lead.fields);

  if (q) {
    lead.messages.push({ at: Date.now(), from: "bot", text: q });
    saveLead(lead);
    await sendWhatsAppText(from, q);
  } else {
    const closing =
      "Thanks — got it. I'll share this with the broker now. ✅";
    lead.messages.push({ at: Date.now(), from: "bot", text: closing });
    saveLead(lead);
    await sendWhatsAppText(from, closing);

    const broker = process.env.BROKER_WA_NUMBER!;
    const summary = await brokerSummary(lead.fields, convo);

    const header = `NEW ${lead.status} LEAD\nFrom: +${lead.waFrom}\nLead ID: ${lead.id}\n`;
    await sendWhatsAppText(broker, `${header}\n${summary}`);
  }

  return NextResponse.json({ ok: true });
}
