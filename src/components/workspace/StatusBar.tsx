import { GitBranch, Bell, Check, Wifi, Sparkles } from "lucide-react";
import { useWorkspace, languageOf } from "@/lib/workspace-store";

export function StatusBar() {
  const activeTab = useWorkspace((s) => s.activeTab);
  const nodes = useWorkspace((s) => s.nodes);
  const dirtyCount = useWorkspace((s) => Object.keys(s.dirty).length);
  const file = activeTab ? nodes[activeTab] : null;

  return (
    <footer className="flex h-6 shrink-0 items-center gap-3 border-t border-border bg-status px-3 text-[11px] text-muted-foreground">
      <span className="flex items-center gap-1">
        <GitBranch className="h-3 w-3" /> main
      </span>
      <span className="flex items-center gap-1">
        <Check className="h-3 w-3" /> {dirtyCount === 0 ? "All changes saved" : `${dirtyCount} unsaved`}
      </span>
      <span className="flex items-center gap-1">
        <Wifi className="h-3 w-3 text-success" /> 3 collaborators live
      </span>
      <span className="ml-auto flex items-center gap-3">
        {file && (
          <>
            <span>UTF-8</span>
            <span>LF</span>
            <span>Spaces: 2</span>
            <span className="capitalize">{languageOf(file.name)}</span>
          </>
        )}
        <span className="flex items-center gap-1">
          <Sparkles className="h-3 w-3" /> CodeSync AI
        </span>
        <Bell className="h-3 w-3" />
      </span>
    </footer>
  );
}
