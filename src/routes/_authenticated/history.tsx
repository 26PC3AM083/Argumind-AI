import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Search, Trash2, Trophy, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { listDebates, deleteDebate } from "@/lib/debates.functions";
import { PERSONALITIES } from "@/lib/debate-constants";

export const Route = createFileRoute("/_authenticated/history")({
  component: HistoryPage,
});

function HistoryPage() {
  const list = useServerFn(listDebates);
  const del = useServerFn(deleteDebate);
  const qc = useQueryClient();
  const { data: debates = [], isLoading } = useQuery({
    queryKey: ["debates"],
    queryFn: () => list(),
  });
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<"all" | "completed" | "active">("all");

  const delMut = useMutation({
    mutationFn: (id: string) => del({ data: { id } }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["debates"] }); toast.success("Deleted"); },
  });

  const filtered = debates.filter((d) => {
    if (filter !== "all" && d.status !== filter) return false;
    if (q && !d.topic.toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="min-h-screen gradient-hero px-4 py-10">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6 flex items-center justify-between">
          <Link to="/dashboard" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> Dashboard
          </Link>
          <Button asChild className="rounded-full gradient-primary text-primary-foreground shadow-glow">
            <Link to="/debate"><Plus className="h-4 w-4" /> New debate</Link>
          </Button>
        </div>

        <h1 className="font-display text-3xl font-bold">Debate history</h1>
        <p className="mt-1 text-sm text-muted-foreground">Every argument you've trained on.</p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search topics…" className="pl-9 rounded-full bg-background/60" />
          </div>
          <div className="flex gap-2">
            {(["all", "completed", "active"] as const).map((f) => (
              <button key={f} onClick={() => setFilter(f)}
                className={`rounded-full px-4 py-2 text-xs font-medium capitalize transition ${filter === f ? "gradient-primary text-primary-foreground shadow-glow" : "glass hover:bg-accent"}`}>
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 space-y-3">
          {isLoading && <div className="text-center text-sm text-muted-foreground">Loading…</div>}
          {!isLoading && filtered.length === 0 && (
            <div className="glass rounded-2xl p-10 text-center text-sm text-muted-foreground">
              No debates yet. <Link to="/debate" className="text-primary underline">Start your first</Link>.
            </div>
          )}
          {filtered.map((d, i) => {
            const p = PERSONALITIES.find((x) => x.id === d.personality);
            return (
              <motion.div key={d.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                className="glass-strong group flex items-center gap-4 rounded-2xl p-4 shadow-soft transition hover:shadow-glow">
                <Link to="/debate/$debateId" params={{ debateId: d.id }} className="flex flex-1 items-center gap-4">
                  <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl gradient-primary text-xl shadow-glow">
                    {p?.emoji ?? "🧠"}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-semibold">{d.topic}</div>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <Badge variant="outline" className="rounded-full">{d.category}</Badge>
                      <Badge variant="outline" className="rounded-full capitalize">{d.difficulty}</Badge>
                      <span>{new Date(d.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                  {d.overall_score != null && (
                    <div className="flex items-center gap-1 text-right">
                      <Trophy className="h-4 w-4 text-primary" />
                      <span className="text-xl font-bold">{d.overall_score}</span>
                    </div>
                  )}
                  {d.status === "active" && <Badge className="rounded-full">In progress</Badge>}
                </Link>
                <button onClick={() => delMut.mutate(d.id)} className="rounded-lg p-2 text-muted-foreground opacity-0 transition hover:bg-destructive/10 hover:text-destructive group-hover:opacity-100">
                  <Trash2 className="h-4 w-4" />
                </button>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
