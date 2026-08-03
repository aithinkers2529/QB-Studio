import { useEffect, useState } from "react";
import Editor from "@monaco-editor/react";
import { X, ChevronRight, Columns2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useWorkspace, languageOf, pathOf } from "@/lib/workspace-store";
import { FileIcon } from "./FileIcon";

function EditorPane({ fileId }: { fileId: string }) {
  const node = useWorkspace((s) => s.nodes[fileId]);
  const updateContent = useWorkspace((s) => s.updateContent);
  const saveFile = useWorkspace((s) => s.saveFile);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!node) return null;

  return (
    <div className="h-full w-full bg-editor">
      {mounted ? (
        <Editor
          height="100%"
          theme="vs-dark"
          path={node.id}
          language={languageOf(node.name)}
          value={node.content ?? ""}
          onChange={(value) => {
            updateContent(node.id, value ?? "");
            window.clearTimeout((window as unknown as { __qbSave?: number }).__qbSave);
            (window as unknown as { __qbSave?: number }).__qbSave = window.setTimeout(
              () => saveFile(node.id),
              1200,
            );
          }}
          options={{
            fontSize: 13,
            fontFamily: "ui-monospace, 'JetBrains Mono', Menlo, Consolas, monospace",
            fontLigatures: true,
            minimap: { enabled: true, renderCharacters: false },
            smoothScrolling: true,
            cursorBlinking: "smooth",
            cursorSmoothCaretAnimation: "on",
            padding: { top: 12 },
            scrollBeyondLastLine: false,
            renderLineHighlight: "all",
            bracketPairColorization: { enabled: true },
            guides: { bracketPairs: true, indentation: true },
            multiCursorModifier: "ctrlCmd",
            folding: true,
            automaticLayout: true,
            tabSize: 2,
          }}
        />
      ) : (
        <div className="flex h-full items-center justify-center text-[12px] text-muted-foreground">
          Loading editor…
        </div>
      )}
    </div>
  );
}

export function EditorArea() {
  const { openTabs, activeTab, nodes, dirty, setActiveTab, closeTab } = useWorkspace();
  const [split, setSplit] = useState(false);
  const active = activeTab ? nodes[activeTab] : null;
  const crumbs = activeTab ? pathOf(nodes, activeTab) : [];
  const secondary = openTabs.find((t) => t !== activeTab);

  if (openTabs.length === 0 || !active) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 bg-editor text-center">
        <p className="text-sm text-muted-foreground">No editor open</p>
        <p className="font-mono text-[12px] text-muted-foreground/60">
          Ctrl+P to open a file · Ctrl+Shift+P for commands
        </p>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col bg-editor">
      <div className="flex h-9 shrink-0 items-stretch border-b border-border bg-chrome">
        <div className="flex flex-1 items-stretch overflow-x-auto">
          {openTabs.map((id) => {
            const node = nodes[id];
            if (!node) return null;
            const isActive = id === activeTab;
            return (
              <div
                key={id}
                onClick={() => setActiveTab(id)}
                className={cn(
                  "group flex min-w-0 max-w-52 cursor-pointer items-center gap-1.5 border-r border-border px-3 text-[13px] transition-colors",
                  isActive
                    ? "bg-tab-active text-foreground"
                    : "text-muted-foreground hover:bg-accent/40",
                )}
              >
                {isActive && <span className="absolute mt-[-30px] h-0.5 w-0 bg-foreground" />}
                <FileIcon node={node} />
                <span className="truncate">{node.name}</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    closeTab(id);
                  }}
                  aria-label={`Close ${node.name}`}
                  className="ml-1 rounded p-0.5 opacity-0 hover:bg-accent group-hover:opacity-100"
                >
                  {dirty[id] ? (
                    <span className="block h-1.5 w-1.5 rounded-full bg-foreground/70" />
                  ) : (
                    <X className="h-3 w-3" />
                  )}
                </button>
                {dirty[id] && (
                  <span className="h-1.5 w-1.5 rounded-full bg-foreground/70 group-hover:hidden" />
                )}
              </div>
            );
          })}
        </div>
        <button
          onClick={() => setSplit((v) => !v)}
          aria-label="Split editor"
          className={cn(
            "flex w-9 items-center justify-center text-muted-foreground hover:bg-accent hover:text-accent-foreground",
            split && "bg-accent text-accent-foreground",
          )}
        >
          <Columns2 className="h-4 w-4" />
        </button>
      </div>

      <div className="flex h-6 shrink-0 items-center gap-1 border-b border-border bg-chrome px-3 text-[11px] text-muted-foreground">
        {crumbs.map((c, i) => (
          <span key={`${c}-${i}`} className="flex items-center gap-1">
            {i > 0 && <ChevronRight className="h-3 w-3 opacity-50" />}
            {c}
          </span>
        ))}
      </div>

      <div className="flex min-h-0 flex-1">
        <div className={cn("min-w-0 flex-1", split && "border-r border-border")}>
          <EditorPane fileId={active.id} />
        </div>
        {split && secondary && (
          <div className="min-w-0 flex-1">
            <EditorPane fileId={secondary} />
          </div>
        )}
      </div>
    </div>
  );
}
