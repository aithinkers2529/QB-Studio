import { useMemo, useState } from "react";
import { Search, Replace } from "lucide-react";
import { useWorkspace, pathOf } from "@/lib/workspace-store";
import { FileIcon } from "./FileIcon";

export function SearchPanel() {
  const nodes = useWorkspace((s) => s.nodes);
  const openFile = useWorkspace((s) => s.openFile);
  const [query, setQuery] = useState("");
  const [replace, setReplace] = useState("");

  const results = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return Object.values(nodes)
      .filter((n) => n.type === "file")
      .map((n) => {
        const lines = (n.content ?? "").split("\n");
        const hits = lines
          .map((text, i) => ({ text, i }))
          .filter((l) => l.text.toLowerCase().includes(q))
          .slice(0, 6);
        return { node: n, hits, nameHit: n.name.toLowerCase().includes(q) };
      })
      .filter((r) => r.hits.length > 0 || r.nameHit);
  }, [nodes, query]);

  const total = results.reduce((acc, r) => acc + r.hits.length, 0);

  return (
    <div className="flex h-full flex-col">
      <header className="flex h-9 items-center px-3 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
        Search
      </header>
      <div className="space-y-2 px-3 pb-3">
        <div className="flex items-center gap-2 rounded-md border border-input bg-background px-2">
          <Search className="h-3.5 w-3.5 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search project"
            className="h-8 w-full bg-transparent text-[13px] outline-none placeholder:text-muted-foreground"
          />
        </div>
        <div className="flex items-center gap-2 rounded-md border border-input bg-background px-2">
          <Replace className="h-3.5 w-3.5 text-muted-foreground" />
          <input
            value={replace}
            onChange={(e) => setReplace(e.target.value)}
            placeholder="Replace"
            className="h-8 w-full bg-transparent text-[13px] outline-none placeholder:text-muted-foreground"
          />
        </div>
        {query && (
          <p className="text-[11px] text-muted-foreground">
            {total} result{total === 1 ? "" : "s"} in {results.length} file
            {results.length === 1 ? "" : "s"}
          </p>
        )}
      </div>

      <div className="flex-1 overflow-auto pb-4">
        {results.map(({ node, hits }) => (
          <div key={node.id} className="mb-1">
            <button
              onClick={() => openFile(node.id)}
              className="flex w-full items-center gap-1.5 px-3 py-1 text-left text-[13px] hover:bg-accent/60"
            >
              <FileIcon node={node} />
              <span className="truncate">{node.name}</span>
              <span className="ml-auto text-[11px] text-muted-foreground">
                {pathOf(nodes, node.id).slice(0, -1).join("/") || "root"}
              </span>
            </button>
            {hits.map((h) => (
              <button
                key={h.i}
                onClick={() => openFile(node.id)}
                className="flex w-full gap-2 py-0.5 pl-9 pr-3 text-left font-mono text-[12px] text-muted-foreground hover:bg-accent/40"
              >
                <span className="w-6 shrink-0 text-right opacity-60">{h.i + 1}</span>
                <span className="truncate">{h.text.trim()}</span>
              </button>
            ))}
          </div>
        ))}
        {!query && (
          <p className="px-3 text-[12px] leading-relaxed text-muted-foreground">
            Search across file names and code content in the workspace.
          </p>
        )}
      </div>
    </div>
  );
}
