import { getLead } from "@/lib/store";
import Link from "next/link";

export const dynamic = "force-dynamic";

/* ─── Status badge ─── */
function StatusBadge({ status }: { status: string }) {
  const config: Record<string, { bg: string; text: string; dot: string; ring: string }> = {
    HOT: { bg: "bg-red-500/10", text: "text-red-400", dot: "bg-red-400", ring: "ring-red-500/20" },
    WARM: { bg: "bg-amber-500/10", text: "text-amber-400", dot: "bg-amber-400", ring: "ring-amber-500/20" },
    COLD: { bg: "bg-blue-500/10", text: "text-blue-400", dot: "bg-blue-400", ring: "ring-blue-500/20" },
  };
  const c = config[status] || config.COLD;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ring-1 ${c.bg} ${c.text} ${c.ring}`}>
      <span className={`h-2 w-2 rounded-full ${c.dot} animate-pulse-dot`} />
      {status}
    </span>
  );
}

/* ─── Field row ─── */
function Field({ icon, label, value }: { icon: React.ReactNode; label: string; value?: string | number }) {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-white/2 px-3 py-2.5 transition-colors hover:bg-white/4">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/5 text-zinc-500">{icon}</div>
      <div className="min-w-0 flex-1">
        <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-600">{label}</div>
        <div className="truncate text-sm font-medium text-zinc-200">
          {value ? String(value) : <span className="text-zinc-700">Not provided</span>}
        </div>
      </div>
    </div>
  );
}

/* ─── Completion ring ─── */
function CompletionRing({ percent }: { percent: number }) {
  const circumference = 2 * Math.PI * 18;
  const dashOffset = circumference - (percent / 100) * circumference;
  return (
    <div className="relative inline-flex items-center justify-center">
      <svg className="h-12 w-12 -rotate-90" viewBox="0 0 44 44">
        <circle cx="22" cy="22" r="18" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="3" />
        <circle
          cx="22"
          cy="22"
          r="18"
          fill="none"
          stroke={percent >= 80 ? "#34d399" : percent >= 50 ? "#fbbf24" : "#6366f1"}
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-all duration-1000"
        />
      </svg>
      <span className="absolute text-xs font-bold">{percent}%</span>
    </div>
  );
}

/* ─── Page ─── */
export default async function LeadDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const lead = getLead(id);

  if (!lead) {
    return (
      <div className="flex flex-col items-center justify-center py-32">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/5 text-zinc-600">
          <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.182 16.318A4.486 4.486 0 0012.016 15a4.486 4.486 0 00-3.198 1.318M21 12a9 9 0 11-18 0 9 9 0 0118 0zM9.75 9.75c0 .414-.168.75-.375.75S9 10.164 9 9.75 9.168 9 9.375 9s.375.336.375.75zm-.375 0h.008v.015h-.008V9.75zm5.625 0c0 .414-.168.75-.375.75s-.375-.336-.375-.75.168-.75.375-.75.375.336.375.75zm-.375 0h.008v.015h-.008V9.75z" />
          </svg>
        </div>
        <h2 className="mt-4 font-semibold">Lead not found</h2>
        <p className="mt-1 text-sm text-zinc-500">This lead may have been deleted.</p>
        <Link href="/dashboard" className="mt-4 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white">
          ← Back to Dashboard
        </Link>
      </div>
    );
  }

  // Calculate profile completion
  const totalFields = 7;
  let filled = 0;
  if (lead.fields.intent) filled++;
  if (lead.fields.budgetAed) filled++;
  if (lead.fields.area) filled++;
  if (lead.fields.timeline) filled++;
  if (lead.fields.finance) filled++;
  if (lead.fields.bedrooms) filled++;
  if (lead.fields.notes) filled++;
  const completionPercent = Math.round((filled / totalFields) * 100);

  return (
    <div className="space-y-4">
      {/* Breadcrumb */}
      <div className="animate-fade-in flex items-center gap-2 text-sm text-zinc-600">
        <Link href="/dashboard" className="transition-colors hover:text-zinc-300">Dashboard</Link>
        <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
        </svg>
        <span className="text-zinc-400">+{lead.waFrom}</span>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* ─── Chat panel (2/3) ─── */}
        <div className="animate-fade-in-up lg:col-span-2 glass-strong overflow-hidden rounded-2xl">
          {/* Chat header */}
          <div className="flex items-center justify-between border-b border-white/5 px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-linear-to-br from-emerald-500 to-emerald-700 text-sm font-bold">
                {lead.waFrom.slice(-2)}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold">+{lead.waFrom}</span>
                  {lead.starred && (
                    <svg className="h-4 w-4 fill-amber-400 text-amber-400" viewBox="0 0 24 24">
                      <path d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
                    </svg>
                  )}
                </div>
                <div className="text-xs text-zinc-600">
                  WhatsApp • {lead.messages.length} messages
                </div>
              </div>
            </div>
            <StatusBadge status={lead.status} />
          </div>

          {/* Chat messages */}
          <div className="max-h-150 overflow-y-auto p-5">
            <div className="space-y-3">
              {lead.messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`animate-fade-in flex ${m.from === "bot" ? "justify-start" : "justify-end"}`}
                  style={{ animationDelay: `${idx * 50}ms` }}
                >
                  <div
                    className={`max-w-[75%] rounded-2xl px-4 py-3 text-sm shadow-lg ${
                      m.from === "bot"
                        ? "rounded-bl-md bg-surface-300 text-zinc-200"
                        : "rounded-br-md bg-brand-600 text-white"
                    }`}
                  >
                    <div className="whitespace-pre-wrap leading-relaxed">{m.text}</div>
                    <div className={`mt-1.5 text-[10px] ${m.from === "bot" ? "text-zinc-600" : "text-brand-200"}`}>
                      {new Date(m.at).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Chat footer */}
          <div className="border-t border-white/5 px-5 py-3">
            <div className="flex items-center gap-2 text-xs text-zinc-600">
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
              </svg>
              Powered by Claude AI — Responses generated automatically
            </div>
          </div>
        </div>

        {/* ─── Sidebar (1/3) ─── */}
        <div className="space-y-4">
          {/* Profile completion */}
          <div className="animate-slide-in-right glass-strong rounded-2xl p-5" style={{ animationDelay: "100ms" }}>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Profile Completion</h3>
              <CompletionRing percent={completionPercent} />
            </div>
            <div className="mt-1 text-xs text-zinc-500">{filled} of {totalFields} fields captured</div>
          </div>

          {/* Extracted fields */}
          <div className="animate-slide-in-right glass-strong rounded-2xl p-5" style={{ animationDelay: "200ms" }}>
            <h3 className="mb-3 text-sm font-semibold">AI-Extracted Data</h3>
            <div className="space-y-2">
              <Field
                icon={<svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" /></svg>}
                label="Intent"
                value={lead.fields.intent}
              />
              <Field
                icon={<svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
                label="Budget"
                value={lead.fields.budgetAed ? `${lead.fields.budgetAed.toLocaleString()} AED` : undefined}
              />
              <Field
                icon={<svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" /></svg>}
                label="Area"
                value={lead.fields.area}
              />
              <Field
                icon={<svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
                label="Timeline"
                value={lead.fields.timeline}
              />
              <Field
                icon={<svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75M15 10.5a3 3 0 11-6 0 3 3 0 016 0zm3 0h.008v.008H18V10.5zm-12 0h.008v.008H6V10.5z" /></svg>}
                label="Finance"
                value={lead.fields.finance}
              />
              <Field
                icon={<svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6H15m-1.5 3H15m-1.5 3H15M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21" /></svg>}
                label="Bedrooms"
                value={lead.fields.bedrooms}
              />
              {lead.fields.notes && (
                <Field
                  icon={<svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.087.16 2.185.283 3.293.369V21l4.076-4.076a1.526 1.526 0 011.037-.443 48.282 48.282 0 005.68-.494c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" /></svg>}
                  label="Notes"
                  value={lead.fields.notes}
                />
              )}
            </div>
          </div>

          {/* Metadata */}
          <div className="animate-slide-in-right glass-strong rounded-2xl p-5" style={{ animationDelay: "300ms" }}>
            <h3 className="mb-3 text-sm font-semibold">Details</h3>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-zinc-500">
                <span>Lead ID</span>
                <span className="font-mono text-zinc-400">{lead.id.slice(0, 8)}</span>
              </div>
              <div className="flex justify-between text-zinc-500">
                <span>Created</span>
                <span className="text-zinc-400">{new Date(lead.createdAt).toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between text-zinc-500">
                <span>Last activity</span>
                <span className="text-zinc-400">{new Date(lead.updatedAt).toLocaleString()}</span>
              </div>
              {lead.responseTimeMs && (
                <div className="flex justify-between text-zinc-500">
                  <span>AI response time</span>
                  <span className="text-emerald-400 font-medium">{(lead.responseTimeMs / 1000).toFixed(1)}s</span>
                </div>
              )}
            </div>
          </div>

          {/* Back button */}
          <Link
            href="/dashboard"
            className="animate-slide-in-right flex items-center justify-center gap-2 rounded-2xl bg-white/5 px-4 py-3 text-sm font-medium text-zinc-400 transition-all hover:bg-white/10 hover:text-white"
            style={{ animationDelay: "400ms" }}
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3" />
            </svg>
            Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
