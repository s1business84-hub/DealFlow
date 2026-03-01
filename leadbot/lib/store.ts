export type LeadStatus = "HOT" | "WARM" | "COLD";
export type Lead = {
  id: string;
  waFrom: string;
  createdAt: number;
  updatedAt: number;
  status: LeadStatus;
  starred: boolean;
  archived: boolean;
  fields: {
    intent?: "buy" | "rent";
    budgetAed?: number;
    area?: string;
    timeline?: string;
    finance?: "cash" | "mortgage" | "unknown";
    bedrooms?: string;
    notes?: string;
  };
  messages: Array<{ at: number; from: "lead" | "bot"; text: string }>;
  aiSummary?: string;
  responseTimeMs?: number;
};

declare const globalThis: {
  __LEADS__?: Map<string, Lead>;
};

if (!globalThis.__LEADS__) globalThis.__LEADS__ = new Map<string, Lead>();
const leads: Map<string, Lead> = globalThis.__LEADS__;

export function upsertLeadByFrom(waFrom: string): Lead {
  const existing = [...leads.values()].find((l) => l.waFrom === waFrom);
  if (existing) return existing;
  const id = crypto.randomUUID();
  const now = Date.now();
  const lead: Lead = {
    id,
    waFrom,
    createdAt: now,
    updatedAt: now,
    status: "WARM",
    starred: false,
    archived: false,
    fields: {},
    messages: [],
  };
  leads.set(id, lead);
  return lead;
}

export function getLeads(): Lead[] {
  return [...leads.values()].sort((a, b) => b.updatedAt - a.updatedAt);
}

export function getLead(id: string): Lead | undefined {
  return leads.get(id);
}

export function saveLead(lead: Lead) {
  lead.updatedAt = Date.now();
  leads.set(lead.id, lead);
}

export function deleteLead(id: string): boolean {
  return leads.delete(id);
}

export function getStats() {
  const all = [...leads.values()];
  const hot = all.filter((l) => l.status === "HOT").length;
  const warm = all.filter((l) => l.status === "WARM").length;
  const cold = all.filter((l) => l.status === "COLD").length;
  const starred = all.filter((l) => l.starred).length;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayTs = today.getTime();
  const todayLeads = all.filter((l) => l.createdAt >= todayTs).length;

  const weekAgo = todayTs - 7 * 24 * 60 * 60 * 1000;
  const weekLeads = all.filter((l) => l.createdAt >= weekAgo).length;

  const totalMessages = all.reduce((sum, l) => sum + l.messages.length, 0);

  const avgResponseTimes = all
    .filter((l) => l.responseTimeMs)
    .map((l) => l.responseTimeMs!);
  const avgResponseTime =
    avgResponseTimes.length > 0
      ? Math.round(
          avgResponseTimes.reduce((a, b) => a + b, 0) /
            avgResponseTimes.length
        )
      : 0;

  const qualifiedCount = all.filter(
    (l) => l.fields.intent && l.fields.budgetAed && l.fields.area
  ).length;
  const conversionRate =
    all.length > 0 ? Math.round((qualifiedCount / all.length) * 100) : 0;

  const totalPipelineValue = all.reduce(
    (sum, l) => sum + (l.fields.budgetAed || 0),
    0
  );

  return {
    total: all.length,
    hot,
    warm,
    cold,
    starred,
    todayLeads,
    weekLeads,
    totalMessages,
    avgResponseTime,
    conversionRate,
    qualifiedCount,
    totalPipelineValue,
  };
}

/** Inject demo leads for sales presentations */
export function seedDemoLeads() {
  const demoData: Array<{
    waFrom: string;
    status: LeadStatus;
    starred: boolean;
    fields: Lead["fields"];
    messages: Lead["messages"];
  }> = [
    {
      waFrom: "971501234567",
      status: "HOT",
      starred: true,
      fields: {
        intent: "buy",
        budgetAed: 2500000,
        area: "Dubai Marina",
        timeline: "This week",
        finance: "cash",
        bedrooms: "2",
        notes: "Investor, wants sea view",
      },
      messages: [
        { at: Date.now() - 3600000, from: "lead", text: "Hi, I want to buy a 2-bed apartment in Dubai Marina" },
        { at: Date.now() - 3500000, from: "bot", text: "What's your approximate budget in AED?" },
        { at: Date.now() - 3400000, from: "lead", text: "Around 2.5 million, cash ready" },
        { at: Date.now() - 3300000, from: "bot", text: "What's your timeline to move/close?" },
        { at: Date.now() - 3200000, from: "lead", text: "This week if possible, I'm in Dubai now" },
        { at: Date.now() - 3100000, from: "bot", text: "Thanks — got it. I'll share this with the broker now. ✅" },
      ],
    },
    {
      waFrom: "971559876543",
      status: "HOT",
      starred: true,
      fields: {
        intent: "buy",
        budgetAed: 5000000,
        area: "Downtown Dubai",
        timeline: "Next week",
        finance: "mortgage",
        bedrooms: "3",
        notes: "Family relocation from London",
      },
      messages: [
        { at: Date.now() - 7200000, from: "lead", text: "Looking for a 3-bedroom in Downtown" },
        { at: Date.now() - 7100000, from: "bot", text: "Are you looking to *buy* or *rent* in Dubai?" },
        { at: Date.now() - 7000000, from: "lead", text: "Buy. We're relocating from London" },
        { at: Date.now() - 6900000, from: "bot", text: "What's your approximate budget in AED?" },
        { at: Date.now() - 6800000, from: "lead", text: "5M AED, will need mortgage" },
        { at: Date.now() - 6700000, from: "bot", text: "What's your timeline to move/close?" },
        { at: Date.now() - 6600000, from: "lead", text: "Next week we fly in to view properties" },
        { at: Date.now() - 6500000, from: "bot", text: "Thanks — got it. I'll share this with the broker now. ✅" },
      ],
    },
    {
      waFrom: "971504567890",
      status: "WARM",
      starred: false,
      fields: {
        intent: "rent",
        budgetAed: 120000,
        area: "JVC",
        timeline: "1 month",
        bedrooms: "1",
      },
      messages: [
        { at: Date.now() - 14400000, from: "lead", text: "Hi I need a 1-bed in JVC for rent" },
        { at: Date.now() - 14300000, from: "bot", text: "What's your approximate budget in AED?" },
        { at: Date.now() - 14200000, from: "lead", text: "120k per year" },
        { at: Date.now() - 14100000, from: "bot", text: "What's your timeline to move/close?" },
        { at: Date.now() - 14000000, from: "lead", text: "Within a month" },
      ],
    },
    {
      waFrom: "971521112233",
      status: "WARM",
      starred: false,
      fields: {
        intent: "buy",
        budgetAed: 1800000,
        area: "Business Bay",
      },
      messages: [
        { at: Date.now() - 28800000, from: "lead", text: "Want to invest in Business Bay" },
        { at: Date.now() - 28700000, from: "bot", text: "Are you looking to *buy* or *rent* in Dubai?" },
        { at: Date.now() - 28600000, from: "lead", text: "Buy for investment" },
        { at: Date.now() - 28500000, from: "bot", text: "What's your approximate budget in AED?" },
        { at: Date.now() - 28400000, from: "lead", text: "1.8M AED" },
      ],
    },
    {
      waFrom: "971507778899",
      status: "COLD",
      starred: false,
      fields: {
        intent: "rent",
        notes: "Just browsing",
      },
      messages: [
        { at: Date.now() - 86400000, from: "lead", text: "What areas do you cover?" },
        { at: Date.now() - 86300000, from: "bot", text: "Are you looking to *buy* or *rent* in Dubai?" },
        { at: Date.now() - 86200000, from: "lead", text: "Rent, just looking around" },
      ],
    },
    {
      waFrom: "971503344556",
      status: "HOT",
      starred: true,
      fields: {
        intent: "buy",
        budgetAed: 8000000,
        area: "Palm Jumeirah",
        timeline: "Immediately",
        finance: "cash",
        bedrooms: "4",
        notes: "Wants villa or penthouse, VIP client",
      },
      messages: [
        { at: Date.now() - 1800000, from: "lead", text: "I need a villa or penthouse on the Palm" },
        { at: Date.now() - 1700000, from: "bot", text: "What's your approximate budget in AED?" },
        { at: Date.now() - 1600000, from: "lead", text: "8 million, all cash" },
        { at: Date.now() - 1500000, from: "bot", text: "What's your timeline?" },
        { at: Date.now() - 1400000, from: "lead", text: "Immediately. Flying in tomorrow" },
        { at: Date.now() - 1300000, from: "bot", text: "Thanks — got it. I'll share this with the broker now. ✅" },
      ],
    },
    {
      waFrom: "971509988776",
      status: "WARM",
      starred: false,
      fields: {
        intent: "buy",
        budgetAed: 3500000,
        area: "Dubai Hills",
        timeline: "2 months",
        finance: "mortgage",
        bedrooms: "3",
      },
      messages: [
        { at: Date.now() - 43200000, from: "lead", text: "Looking at Dubai Hills townhouses" },
        { at: Date.now() - 43100000, from: "bot", text: "Are you looking to *buy* or *rent* in Dubai?" },
        { at: Date.now() - 43000000, from: "lead", text: "Buy" },
        { at: Date.now() - 42900000, from: "bot", text: "What's your approximate budget in AED?" },
        { at: Date.now() - 42800000, from: "lead", text: "3.5M with mortgage" },
      ],
    },
    {
      waFrom: "971556677889",
      status: "COLD",
      starred: false,
      fields: {
        intent: "rent",
        area: "Al Barsha",
      },
      messages: [
        { at: Date.now() - 172800000, from: "lead", text: "Do you have anything in Al Barsha?" },
        { at: Date.now() - 172700000, from: "bot", text: "Are you looking to *buy* or *rent* in Dubai?" },
        { at: Date.now() - 172600000, from: "lead", text: "Rent" },
      ],
    },
  ];

  for (const d of demoData) {
    const existing = [...leads.values()].find((l) => l.waFrom === d.waFrom);
    if (existing) continue;
    const id = crypto.randomUUID();
    const now = Date.now();
    const lead: Lead = {
      id,
      waFrom: d.waFrom,
      createdAt: now - Math.floor(Math.random() * 172800000),
      updatedAt: now - Math.floor(Math.random() * 3600000),
      status: d.status,
      starred: d.starred,
      archived: false,
      fields: d.fields,
      messages: d.messages,
      responseTimeMs: Math.floor(Math.random() * 3000) + 800,
    };
    leads.set(id, lead);
  }
}
