import { useEffect, useRef, useState } from "react";
import { X, Plus, Trash2, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { useWorkspace, type BottomTab } from "@/lib/workspace-store";

const tabs: { id: BottomTab; label: string }[] = [
  { id: "problems", label: "Problems" },
  { id: "output", label: "Output" },
  { id: "debug", label: "Debug Console" },
  { id: "terminal", label: "Terminal" },
];

function TerminalView() {
  const lines = useWorkspace((s) => s.terminal);
  const run = useWorkspace((s) => s.runCommand);
  const [value, setValue] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [cursor, setCursor] = useState(-1);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [lines.length]);

  return (
    <div className="h-full overflow-auto px-3 py-2 font-mono text-[12.5px] leading-relaxed">
      {lines.map((l) => (
        <div
          key={l.id}
          className={cn(
            "whitespace-pre-wrap",
            l.kind === "input" && "text-foreground",
            l.kind === "output" && "text-foreground/80",
            l.kind === "error" && "text-destructive",
            l.kind === "system" && "text-muted-foreground",
          )}
        >
          {l.kind === "input" ? (
            <>
              <span className="text-success">qb</span>
              <span className="text-muted-foreground"> ~/workspace $ </span>
              {l.text}
            </>
          ) : (
            l.text
          )}
        </div>
      ))}
      <div className="flex items-center">
        <span className="text-success">qb</span>
        <span className="text-muted-foreground">&nbsp;~/workspace $&nbsp;</span>
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              run(value);
              if (value.trim()) setHistory((h) => [...h, value]);
              setCursor(-1);
              setValue("");
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              const next = cursor < 0 ? history.length - 1 : Math.max(0, cursor - 1);
              if (history[next] !== undefined) {
                setCursor(next);
                setValue(history[next]);
              }
            } else if (e.key === "ArrowDown") {
              e.preventDefault();
              const next = cursor + 1;
              if (next >= history.length) {
                setCursor(-1);
                setValue("");
              } else {
                setCursor(next);
                setValue(history[next] ?? "");
              }
            }
          }}
          spellCheck={false}
          className="flex-1 bg-transparent outline-none"
        />
      </div>
      <div ref={endRef} />
    </div>
  );
}

function OutputView() {
  const output = useWorkspace((s) => s.output);
  return (
    <div className="h-full overflow-auto px-3 py-2 font-mono text-[12.5px] leading-relaxed">
      {output.map((l) => (
        <div
          key={l.id}
          className={cn(
            "whitespace-pre-wrap",
            l.kind === "system" ? "text-muted-foreground" : "text-foreground/85",
          )}
        >
          {l.text}
        </div>
      ))}
    </div>
  );
}

function ProblemsView() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-1 text-[12.5px] text-muted-foreground">
      <p>No problems have been detected in the workspace.</p>
    </div>
  );
}

export function BottomPanel() {
  const bottomTab = useWorkspace((s) => s.bottomTab);
  const setBottomTab = useWorkspace((s) => s.setBottomTab);
  const toggleBottom = useWorkspace((s) => s.toggleBottom);
  const clearTerminal = useWorkspace((s) => s.clearTerminal);

  return (
    <div className="flex h-full flex-col border-t border-border bg-panel">
      <div className="flex h-9 shrink-0 items-center gap-4 border-b border-border px-3">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setBottomTab(t.id)}
            className={cn(
              "relative h-9 text-[11px] font-medium uppercase tracking-wider transition-colors",
              bottomTab === t.id
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {t.label}
            {bottomTab === t.id && (
              <span className="absolute inset-x-0 bottom-0 h-px bg-foreground" />
            )}
          </button>
        ))}
        <div className="ml-auto flex items-center gap-0.5 text-muted-foreground">
          <button
            aria-label="New terminal"
            className="rounded p-1 hover:bg-accent hover:text-accent-foreground"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
          <button
            aria-label="Clear"
            onClick={clearTerminal}
            className="rounded p-1 hover:bg-accent hover:text-accent-foreground"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
          <button
            aria-label="Collapse panel"
            onClick={toggleBottom}
            className="rounded p-1 hover:bg-accent hover:text-accent-foreground"
          >
            <ChevronDown className="h-3.5 w-3.5" />
          </button>
          <button
            aria-label="Close panel"
            onClick={toggleBottom}
            className="rounded p-1 hover:bg-accent hover:text-accent-foreground"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="min-h-0 flex-1">
        {bottomTab === "terminal" && <TerminalView />}
        {bottomTab === "output" && <OutputView />}
        {bottomTab === "problems" && <ProblemsView />}
        {bottomTab === "debug" && (
          <div className="flex h-full items-center justify-center text-[12.5px] text-muted-foreground">
            Start a debug session to use the debug console.
          </div>
        )}
      </div>
    </div>
  );
}
