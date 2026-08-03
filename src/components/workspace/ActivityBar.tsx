import {
  Files,
  Search,
  GitBranch,
  Sparkles,
  MessagesSquare,
  Settings,
  Blocks,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useWorkspace, type SidebarView } from "@/lib/workspace-store";

const items: { id: SidebarView; label: string; icon: typeof Files }[] = [
  { id: "explorer", label: "Explorer", icon: Files },
  { id: "search", label: "Search", icon: Search },
  { id: "source-control", label: "Source Control", icon: GitBranch },
  { id: "ai", label: "AI Assistant", icon: Sparkles },
  { id: "chat", label: "Team Chat", icon: MessagesSquare },
];

export function ActivityBar() {
  const view = useWorkspace((s) => s.sidebarView);
  const open = useWorkspace((s) => s.sidebarOpen);
  const setView = useWorkspace((s) => s.setSidebarView);

  return (
    <nav className="flex w-12 shrink-0 flex-col items-center justify-between border-r border-border bg-chrome py-2">
      <div className="flex flex-col items-center gap-1">
        {items.map((item) => {
          const active = open && view === item.id;
          return (
            <Tooltip key={item.id}>
              <TooltipTrigger asChild>
                <button
                  onClick={() => setView(item.id)}
                  aria-label={item.label}
                  className={cn(
                    "relative flex h-10 w-10 items-center justify-center rounded-md text-chrome-foreground transition-colors hover:bg-accent hover:text-accent-foreground",
                    active && "bg-accent text-accent-foreground",
                  )}
                >
                  {active && (
                    <span className="absolute left-0 h-5 w-0.5 rounded-r bg-foreground" />
                  )}
                  <item.icon className="h-[18px] w-[18px]" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="right">{item.label}</TooltipContent>
            </Tooltip>
          );
        })}
      </div>

      <div className="flex flex-col items-center gap-1">
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              aria-label="Extensions"
              className="flex h-10 w-10 items-center justify-center rounded-md text-chrome-foreground/60 transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              <Blocks className="h-[18px] w-[18px]" />
            </button>
          </TooltipTrigger>
          <TooltipContent side="right">Extensions — coming soon</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              aria-label="Settings"
              className="flex h-10 w-10 items-center justify-center rounded-md text-chrome-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              <Settings className="h-[18px] w-[18px]" />
            </button>
          </TooltipTrigger>
          <TooltipContent side="right">Settings</TooltipContent>
        </Tooltip>
      </div>
    </nav>
  );
}
