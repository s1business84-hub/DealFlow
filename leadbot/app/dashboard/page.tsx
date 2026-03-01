import { getLeads, getStats } from "@/lib/store";
import Link from "next/link";

/* ─── Status badge ─── */
function StatusBadge({ status }: { status: string }) {
  const config: Record<string, { bg: string; text: string; dot: string }> = {
    HOT: { bg: "bg-red-500/10", text: "text-red-400", dot: "bg-red-400" },
    WARM: { bg: "bg-amber-500/10", text: "text-amber-400", dot: "bg-amber-400" },
    COLD: { bg: "bg-blue-500/10", text: "text-blue-400", dot: "bg-blue-400" },
  };
  const c = config[status] || config.COLD;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${c.bg} ${c.text}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${c.dot}`} />
      {status}
    </span>
  );
}

/* ─── KPI Card ─── */
function KpiCard({
  label,
  value,
  sub,
  icon,
  accent = "brand",
  delay = 0,
}: {
  label: string;
  value: string | number;
  sub?: string;
  icon: React.ReactNode;
  accent?: string;
  delay?: number;
}) {
  const accentMap: Record<string, string> = {
    brand: "from-brand-500/20 to-brand-600/5",
    red: "from-red-500/20 to-red-600/5",
    amber: "from-amber-500/20 to-amber-600/5",
    emerald: "from-emerald-500/20 to-emerald-600/5",
    blue: "from-blue-500/20 to-blue-600/5",
  };
  return (
    <div
      className="animate-fade-in-up glass-strong group relative overflow-hidden rounded-2xl p-5 transition-all hover:scale-[1.02] hover:border-white/10"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className={`absolute inset-0 bg-linear-to-br ${accentMap[accent] || accentMap.brand} opacity-0 transition-opacity group-hover:opacity-100`} />
      <div className="relative">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-zinc-500">{label}</span>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/5 text-zinc-400">{icon}</div>
        </div>
        <div className="mt-3 text-3xl font-bold tracking-tight">{value}</div>
        {sub && <div className="mt-1 text-xs text-zinc-500">{sub}</div>}
      </div>
    </div>
  );
}

/* ─── Scoring bar ─── */
function ScoringBar({ hot, warm, cold }: { hot: number; warm: number; cold: number }) {
  const total = hot + warm + cold || 1;
  return (
    <div className="flex h-2 w-full overflow-hidden rounded-full bg-white/5">
      <div className="bg-red-500 transition-all duration-700" style={{ width: `${(hot / total) * 100}%` }} />
      <div className="bg-amber-500 transition-all duration-700" style={{ width: `${(warm / total) * 100}%` }} />
      <div className="bg-blue-500 transition-all duration-700" style={{ width: `${(cold / total) * 100}%` }} />
    </div>
  );
}

/* ─── Icons ─── */
const Icons = {
  leads: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
    </svg>
  ),
  fire: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.362 5.214A8.252 8.252 0 0112 21 8.25 8.25 0 016.038 7.047 8.287 8.287 0 009 9.601a8.983 8.983 0 013.361-6.867 8.21 8.21 0 003 2.48z" />
    </svg>
  ),
  chart: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
    </svg>
  ),
  money: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
  clock: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
  target: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.746 3.746 0 013.296-1.043A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.746 3.746 0 011.043 3.296A3.745 3.745 0 0121 12z" />
    </svg>
  ),
  star: (
    <svg className="h-3.5 w-3.5 fill-amber-400 text-amber-400" viewBox="0 0 24 24">
      <path d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
    </svg>
  ),
};

/* ─── Dashboard page ─── */
export const dynamic = "force-dynamic";

export default function Dashboard() {
  const leads = getLeads();
  const stats = getStats();

  const formatCurrency = (n: number) => {
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
    if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`;
    return n.toString();
  };

  return (
    <div className="space-y-6">
      {/* ── Hero section ── */}
      <div className="animate-fade-in flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Good {new Date().getHours() < 12 ? "morning" : new Date().getHours() < 18 ? "afternoon" : "evening"} 👋
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Here&apos;s your lead pipeline for{" "}
            {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <a
            href="/api/simulate"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-brand-600/25 transition-all hover:bg-brand-500 hover:shadow-brand-500/30 active:scale-95"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Simulate Leads
          </a>
        </div>
      </div>

      {/* ── KPI grid ── */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-6">
        <KpiCard label="Total Leads" value={stats.total} sub={`${stats.todayLeads} today`} icon={Icons.leads} delay={0} />
        <KpiCard label="Hot Leads" value={stats.hot} sub="Ready to close" icon={Icons.fire} accent="red" delay={50} />
        <KpiCard label="Pipeline Value" value={`${formatCurrency(stats.totalPipelineValue)} AED`} sub={`${stats.qualifiedCount} qualified`} icon={Icons.money} accent="emerald" delay={100} />
        <KpiCard label="Conversion" value={`${stats.conversionRate}%`} sub={`${stats.qualifiedCount} of ${stats.total}`} icon={Icons.target} accent="brand" delay={150} />
        <KpiCard label="Avg Response" value={stats.avgResponseTime > 0 ? `${(stats.avgResponseTime / 1000).toFixed(1)}s` : "—"} sub="AI reply time" icon={Icons.clock} accent="blue" delay={200} />
        <KpiCard label="Messages" value={stats.totalMessages} sub={`${stats.weekLeads} leads this week`} icon={Icons.chart} accent="amber" delay={250} />
      </div>

      {/* ── Lead funnel bar ── */}
      <div className="animate-fade-in glass-strong rounded-2xl p-5" style={{ animationDelay: "300ms" }}>
        <div className="mb-3 flex items-center justify-between">
          <span className="text-sm font-semibold">Lead Funnel</span>
          <div className="flex items-center gap-4 text-xs text-zinc-500">
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-red-500" /> Hot ({stats.hot})</span>
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-amber-500" /> Warm ({stats.warm})</span>
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-blue-500" /> Cold ({stats.cold})</span>
          </div>
        </div>
        <ScoringBar hot={stats.hot} warm={stats.warm} cold={stats.cold} />
      </div>

      {/* ── Leads table ── */}
      <div className="animate-fade-in-up glass-strong overflow-hidden rounded-2xl" style={{ animationDelay: "350ms" }}>
        <div className="flex items-center justify-between border-b border-white/5 px-5 py-4">
          <div className="flex items-center gap-3">
            <h2 className="text-base font-semibold">All Leads</h2>
            <span className="rounded-full bg-white/5 px-2.5 py-0.5 text-xs font-medium text-zinc-400">{leads.length}</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse-dot" />
            Live
          </div>
        </div>

        {leads.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/5 text-left text-xs font-medium uppercase tracking-wider text-zinc-600">
                  <th className="px-5 py-3" />
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Contact</th>
                  <th className="hidden px-5 py-3 sm:table-cell">Intent</th>
                  <th className="hidden px-5 py-3 md:table-cell">Budget</th>
                  <th className="hidden px-5 py-3 lg:table-cell">Area</th>
                  <th className="hidden px-5 py-3 lg:table-cell">Timeline</th>
                  <th className="px-5 py-3">Last Message</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((l, i) => {
                  const last = l.messages[l.messages.length - 1]?.text ?? "";
                  const timeAgo = getTimeAgo(l.updatedAt);
                  return (
                    <tr
                      key={l.id}
                      className="animate-fade-in group border-b border-white/3 transition-colors hover:bg-white/2"
                      style={{ animationDelay: `${400 + i * 30}ms` }}
                    >
                      <td className="px-5 py-3.5">
                        {l.starred ? Icons.star : <span className="h-3.5 w-3.5 opacity-0" />}
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={l.status} />
                      </td>
                      <td className="px-5 py-3.5">
                        <Link
                          href={`/leads/${l.id}`}
                          className="flex flex-col"
                        >
                          <span className="font-medium text-white transition-colors group-hover:text-brand-400">
                            +{l.waFrom}
                          </span>
                          <span className="text-[11px] text-zinc-600">{timeAgo}</span>
                        </Link>
                      </td>
                      <td className="hidden px-5 py-3.5 sm:table-cell">
                        {l.fields.intent ? (
                          <span className="rounded-md bg-white/5 px-2 py-0.5 text-xs font-medium capitalize text-zinc-300">
                            {l.fields.intent}
                          </span>
                        ) : (
                          <span className="text-zinc-700">—</span>
                        )}
                      </td>
                      <td className="hidden px-5 py-3.5 font-medium tabular-nums text-zinc-300 md:table-cell">
                        {l.fields.budgetAed ? `${l.fields.budgetAed.toLocaleString()} AED` : <span className="text-zinc-700">—</span>}
                      </td>
                      <td className="hidden px-5 py-3.5 text-zinc-400 lg:table-cell">
                        {l.fields.area ?? <span className="text-zinc-700">—</span>}
                      </td>
                      <td className="hidden px-5 py-3.5 text-zinc-400 lg:table-cell">
                        {l.fields.timeline ?? <span className="text-zinc-700">—</span>}
                      </td>
                      <td className="max-w-50 truncate px-5 py-3.5 text-zinc-500">
                        {last.slice(0, 50)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/5 text-zinc-600">
              <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 8.511c.884.284 1.5 1.128 1.5 2.097v4.286c0 1.136-.847 2.1-1.98 2.193-.34.027-.68.052-1.02.072v3.091l-3-3c-1.354 0-2.694-.055-4.02-.163a2.115 2.115 0 01-.825-.242m9.345-8.334a2.126 2.126 0 00-.476-.095 48.64 48.64 0 00-8.048 0c-1.131.094-1.976 1.057-1.976 2.192v4.286c0 .837.46 1.58 1.155 1.951m9.345-8.334V6.637c0-1.621-1.152-3.026-2.76-3.235A48.455 48.455 0 0011.25 3c-2.115 0-4.198.137-6.24.402-1.608.209-2.76 1.614-2.76 3.235v6.226c0 1.621 1.152 3.026 2.76 3.235.577.075 1.157.14 1.74.194V21l4.155-4.155" />
              </svg>
            </div>
            <h3 className="mt-4 text-sm font-semibold text-zinc-300">No leads yet</h3>
            <p className="mt-1 max-w-xs text-xs text-zinc-600">
              When WhatsApp messages arrive, Claude AI will qualify them and they&apos;ll appear here in real time.
            </p>
            <a
              href="/api/simulate"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-brand-600/25 transition-all hover:bg-brand-500"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
              </svg>
              Load Demo Data
            </a>
          </div>
        )}
      </div>
    </div>
  );
}

function getTimeAgo(ts: number): string {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}
