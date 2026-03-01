import { getLeads, getStats } from "@/lib/store";

export const dynamic = "force-dynamic";

function MetricCard({
  label,
  value,
  change,
  delay = 0,
}: {
  label: string;
  value: string | number;
  change?: string;
  delay?: number;
}) {
  return (
    <div
      className="animate-fade-in-up glass-strong rounded-2xl p-5"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="text-xs font-medium uppercase tracking-wider text-zinc-600">{label}</div>
      <div className="mt-2 text-2xl font-bold tracking-tight">{value}</div>
      {change && (
        <div className="mt-1 text-xs text-emerald-400">
          {change}
        </div>
      )}
    </div>
  );
}

function BarSegment({ label, count, total, color }: { label: string; count: number; total: number; color: string }) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs">
        <span className="text-zinc-400">{label}</span>
        <span className="font-medium tabular-nums text-zinc-300">{count} ({pct}%)</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-white/5">
        <div
          className={`h-full rounded-full ${color} transition-all duration-1000`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export default function Analytics() {
  const leads = getLeads();
  const stats = getStats();

  // Area breakdown
  const areaCounts: Record<string, number> = {};
  for (const l of leads) {
    const area = l.fields.area || "Unknown";
    areaCounts[area] = (areaCounts[area] || 0) + 1;
  }
  const topAreas = Object.entries(areaCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  // Intent breakdown
  const buyCount = leads.filter((l) => l.fields.intent === "buy").length;
  const rentCount = leads.filter((l) => l.fields.intent === "rent").length;
  const unknownIntent = leads.length - buyCount - rentCount;

  // Finance breakdown
  const cashCount = leads.filter((l) => l.fields.finance === "cash").length;
  const mortgageCount = leads.filter((l) => l.fields.finance === "mortgage").length;

  // Average budget
  const budgets = leads.filter((l) => l.fields.budgetAed).map((l) => l.fields.budgetAed!);
  const avgBudget = budgets.length > 0 ? Math.round(budgets.reduce((a, b) => a + b, 0) / budgets.length) : 0;
  const maxBudget = budgets.length > 0 ? Math.max(...budgets) : 0;

  const formatCurrency = (n: number) => {
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M AED`;
    if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K AED`;
    return `${n} AED`;
  };

  return (
    <div className="space-y-6">
      <div className="animate-fade-in">
        <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
        <p className="mt-1 text-sm text-zinc-500">Deep insights into your lead pipeline performance</p>
      </div>

      {/* Top-level metrics */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <MetricCard label="Total Pipeline" value={formatCurrency(stats.totalPipelineValue)} change="All-time value" delay={0} />
        <MetricCard label="Avg Budget" value={formatCurrency(avgBudget)} change={`Max: ${formatCurrency(maxBudget)}`} delay={50} />
        <MetricCard label="Qualification Rate" value={`${stats.conversionRate}%`} change={`${stats.qualifiedCount} qualified leads`} delay={100} />
        <MetricCard label="Avg Response" value={stats.avgResponseTime > 0 ? `${(stats.avgResponseTime / 1000).toFixed(1)}s` : "—"} change="AI auto-reply" delay={150} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Lead scoring breakdown */}
        <div className="animate-fade-in-up glass-strong rounded-2xl p-5" style={{ animationDelay: "200ms" }}>
          <h3 className="text-sm font-semibold">Lead Scoring</h3>
          <p className="mt-1 text-xs text-zinc-600">Distribution by qualification status</p>
          <div className="mt-4 space-y-4">
            <BarSegment label="🔥 Hot — Ready to close" count={stats.hot} total={stats.total} color="bg-red-500" />
            <BarSegment label="🟡 Warm — Qualifying" count={stats.warm} total={stats.total} color="bg-amber-500" />
            <BarSegment label="🔵 Cold — Early stage" count={stats.cold} total={stats.total} color="bg-blue-500" />
          </div>
        </div>

        {/* Intent breakdown */}
        <div className="animate-fade-in-up glass-strong rounded-2xl p-5" style={{ animationDelay: "250ms" }}>
          <h3 className="text-sm font-semibold">Intent Analysis</h3>
          <p className="mt-1 text-xs text-zinc-600">Buy vs Rent distribution</p>
          <div className="mt-4 space-y-4">
            <BarSegment label="🏠 Buy" count={buyCount} total={leads.length} color="bg-brand-500" />
            <BarSegment label="🔑 Rent" count={rentCount} total={leads.length} color="bg-emerald-500" />
            <BarSegment label="❓ Unknown" count={unknownIntent} total={leads.length} color="bg-zinc-600" />
          </div>
        </div>

        {/* Top areas */}
        <div className="animate-fade-in-up glass-strong rounded-2xl p-5" style={{ animationDelay: "300ms" }}>
          <h3 className="text-sm font-semibold">Top Areas</h3>
          <p className="mt-1 text-xs text-zinc-600">Most requested locations</p>
          <div className="mt-4 space-y-3">
            {topAreas.map(([area, count], i) => (
              <div key={area} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded text-[10px] font-bold text-zinc-500 bg-white/5">
                    {i + 1}
                  </span>
                  <span className="text-sm text-zinc-300">{area}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-1.5 w-16 overflow-hidden rounded-full bg-white/5">
                    <div
                      className="h-full rounded-full bg-brand-500 transition-all duration-700"
                      style={{ width: `${(count / (topAreas[0]?.[1] || 1)) * 100}%` }}
                    />
                  </div>
                  <span className="text-xs font-medium tabular-nums text-zinc-500">{count}</span>
                </div>
              </div>
            ))}
            {topAreas.length === 0 && (
              <div className="py-4 text-center text-xs text-zinc-700">No area data yet</div>
            )}
          </div>
        </div>

        {/* Finance breakdown */}
        <div className="animate-fade-in-up glass-strong rounded-2xl p-5" style={{ animationDelay: "350ms" }}>
          <h3 className="text-sm font-semibold">Finance Method</h3>
          <p className="mt-1 text-xs text-zinc-600">Payment preferences</p>
          <div className="mt-4 space-y-4">
            <BarSegment label="💵 Cash" count={cashCount} total={leads.length} color="bg-emerald-500" />
            <BarSegment label="🏦 Mortgage" count={mortgageCount} total={leads.length} color="bg-amber-500" />
            <BarSegment label="❓ Unknown" count={leads.length - cashCount - mortgageCount} total={leads.length} color="bg-zinc-600" />
          </div>
          <div className="mt-4 rounded-xl bg-white/2 p-3">
            <div className="text-[11px] text-zinc-600">
              💡 <span className="text-zinc-400">Cash buyers</span> typically close 40% faster. Prioritize these leads.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
