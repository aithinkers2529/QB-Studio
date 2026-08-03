import { GitBranch, GitCommitHorizontal, Check, Undo2 } from "lucide-react";
import { useWorkspace } from "@/lib/workspace-store";
import { FileIcon } from "./FileIcon";
import { Button } from "@/components/ui/button";

export function SourceControlPanel() {
  const nodes = useWorkspace((s) => s.nodes);
  const dirty = useWorkspace((s) => s.dirty);
  const openFile = useWorkspace((s) => s.openFile);
  const changed = Object.keys(dirty)
    .map((id) => nodes[id])
    .filter((n): n is NonNullable<typeof n> => Boolean(n));

  return (
    <div className="flex h-full flex-col">
      <header className="flex h-9 items-center px-3 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
        Source Control
      </header>

      <div className="space-y-2 px-3 pb-3">
        <textarea
          placeholder="Commit message"
          rows={2}
          className="w-full resize-none rounded-md border border-input bg-background px-2 py-1.5 text-[13px] outline-none focus:ring-1 focus:ring-ring"
        />
        <Button size="sm" className="w-full gap-2">
          <Check className="h-3.5 w-3.5" /> Commit {changed.length || ""}
        </Button>
        <div className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
          <GitBranch className="h-3.5 w-3.5" /> main
          <span className="opacity-50">·</span> synced
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        <div className="px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/70">
          Changes ({changed.length})
        </div>
        {changed.map((n) => (
          <button
            key={n.id}
            onClick={() => openFile(n.id)}
            className="flex w-full items-center gap-1.5 px-3 py-1 text-left text-[13px] hover:bg-accent/60"
          >
            <FileIcon node={n} />
            <span className="truncate">{n.name}</span>
            <span className="ml-auto text-[11px] text-warning">M</span>
          </button>
        ))}
        {changed.length === 0 && (
          <p className="px-3 text-[12px] text-muted-foreground">No pending changes.</p>
        )}

        <div className="mt-4 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/70">
          Timeline
        </div>
        {[
          { m: "Add CodeSync AI panel", t: "12m ago" },
          { m: "Refactor editor tabs", t: "1h ago" },
          { m: "Initial workspace scaffold", t: "yesterday" },
        ].map((c) => (
          <div key={c.m} className="flex items-start gap-2 px-3 py-1.5 text-[12px]">
            <GitCommitHorizontal className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            <div className="min-w-0">
              <p className="truncate">{c.m}</p>
              <p className="text-[11px] text-muted-foreground">{c.t}</p>
            </div>
            <Undo2 className="ml-auto mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground/50" />
          </div>
        ))}
      </div>
    </div>
  );
}
