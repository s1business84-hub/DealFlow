import { getLeads } from "@/lib/store";
import Link from "next/link";

export const dynamic = "force-dynamic";

function StatusDot({ status }: { status: string }) {
  const color = status === "HOT" ? "bg-red-400" : status === "WARM" ? "bg-amber-400" : "bg-blue-400";
  return <span className={`h-2.5 w-2.5 rounded-full ${color}`} />;
}

export default function Pipeline() {
  const leads = getLeads();
  const columns = [
    { key: "HOT" as const, label: "Hot — Ready to Close", color: "from-red-500/10 to-transparent", border: "border-red-500/20" },
    { key: "WARM" as const, label: "Warm — Qualifying", color: "from-amber-500/10 to-transparent", border: "border-amber-500/20" },
    { key: "COLD" as const, label: "Cold — Early Stage", color: "from-blue-500/10 to-transparent", border: "border-blue-500/20" },
  ];

  return (
    <div className="space-y-6">
      <div className="animate-fade-in">
        <h1 className="text-2xl font-bold tracking-tight">Pipeline</h1>
        <p className="mt-1 text-sm text-zinc-500">Kanban view of your lead pipeline</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {columns.map((col, ci) => {
          const colLeads = leads.filter((l) => l.status === col.key);
          return (
            <div
              key={col.key}
              className="animate-fade-in-up glass-strong rounded-2xl"
              style={{ animationDelay: `${ci * 100}ms` }}
            >
              <div className={`rounded-t-2xl border-b ${col.border} bg-gradient-to-b ${col.color} px-5 py-4`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <StatusDot status={col.key} />
                    <span className="text-sm font-semibold">{col.label}</span>
                  </div>
                  <span className="rounded-full bg-white/5 px-2.5 py-0.5 text-xs font-medium text-zinc-400">
                    {colLeads.length}
                  </span>
                </div>
              </div>

              <div className="space-y-2 p-3">
                {colLeads.map((lead, i) => (
                  <Link
                    key={lead.id}
                    href={`/leads/${lead.id}`}
                    className="animate-fade-in group block rounded-xl bg-white/[0.02] p-3.5 transition-all hover:bg-white/[0.05] hover:ring-1 hover:ring-white/10"
                    style={{ animationDelay: `${(ci * 100) + (i * 50)}ms` }}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-medium text-white group-hover:text-brand-400 transition-colors">
                            +{lead.waFrom}
                          </span>
                          {lead.starred && (
                            <svg className="h-3 w-3 fill-amber-400" viewBox="0 0 24 24">
                              <path d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
                            </svg>
                          )}
                        </div>
                        <div className="mt-1 text-xs text-zinc-600">
                          {lead.fields.intent && <span className="capitalize">{lead.fields.intent}</span>}
                          {lead.fields.intent && lead.fields.area && " • "}
                          {lead.fields.area}
                        </div>
                      </div>
                      {lead.fields.budgetAed && (
                        <span className="text-xs font-medium tabular-nums text-zinc-400">
                          {lead.fields.budgetAed >= 1_000_000
                            ? `${(lead.fields.budgetAed / 1_000_000).toFixed(1)}M`
                            : `${(lead.fields.budgetAed / 1_000).toFixed(0)}K`}
                        </span>
                      )}
                    </div>
                    {lead.messages.length > 0 && (
                      <div className="mt-2 truncate text-xs text-zinc-600">
                        {lead.messages[lead.messages.length - 1].text.slice(0, 60)}
                      </div>
                    )}
                    <div className="mt-2 flex items-center gap-3 text-[10px] text-zinc-700">
                      <span>{lead.messages.length} msgs</span>
                      {lead.fields.timeline && <span>⏱ {lead.fields.timeline}</span>}
                    </div>
                  </Link>
                ))}
                {colLeads.length === 0 && (
                  <div className="py-8 text-center text-xs text-zinc-700">No leads in this stage</div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
