import {
  Play,
  Share2,
  Settings,
  PanelLeft,
  PanelBottom,
  PanelRight,
  Command,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useWorkspace } from "@/lib/workspace-store";

export function TopBar() {
  const { toggleSidebar, toggleBottom, toggleAi, setPalette, runActiveFile, aiOpen, setShareOpen } =
    useWorkspace();

  return (
    <header className="flex h-11 shrink-0 items-center gap-3 border-b border-border bg-chrome px-3">
      <div className="flex items-center gap-2">
        <div className="flex h-6 w-6 items-center justify-center rounded-md bg-foreground text-[11px] font-bold text-background">
          QB
        </div>
        <span className="text-[13px] font-semibold tracking-tight">QB Studio</span>
      </div>

      <span className="text-muted-foreground/40">/</span>
      <DropdownMenu>
        <DropdownMenuTrigger className="flex items-center gap-1 rounded-md px-1.5 py-1 text-[13px] text-foreground/85 hover:bg-accent">
          codesync-web
          <ChevronDown className="h-3 w-3 opacity-60" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          <DropdownMenuLabel>Projects</DropdownMenuLabel>
          <DropdownMenuItem>codesync-web</DropdownMenuItem>
          <DropdownMenuItem>api-gateway</DropdownMenuItem>
          <DropdownMenuItem>ml-playground</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <button
        onClick={() => setPalette(true)}
        className="ml-4 hidden h-7 w-72 items-center gap-2 rounded-md border border-border bg-background/60 px-2 text-[12px] text-muted-foreground transition-colors hover:bg-accent md:flex"
      >
        <Command className="h-3.5 w-3.5" />
        Search commands and files
        <kbd className="ml-auto rounded border border-border px-1 font-mono text-[10px]">
          Ctrl P
        </kbd>
      </button>

      <div className="ml-auto flex items-center gap-1">
        {[
          { icon: PanelLeft, label: "Toggle sidebar", fn: toggleSidebar, active: true },
          { icon: PanelBottom, label: "Toggle panel", fn: toggleBottom, active: true },
          { icon: PanelRight, label: "Toggle AI panel", fn: toggleAi, active: aiOpen },
        ].map((b) => (
          <Tooltip key={b.label}>
            <TooltipTrigger asChild>
              <button
                onClick={b.fn}
                aria-label={b.label}
                className={cn(
                  "rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground",
                )}
              >
                <b.icon className="h-4 w-4" />
              </button>
            </TooltipTrigger>
            <TooltipContent>{b.label}</TooltipContent>
          </Tooltip>
        ))}

        <div className="mx-1 h-5 w-px bg-border" />

        <div className="mr-1 flex -space-x-1.5">
          {["AM", "DV", "MC"].map((i) => (
            <Avatar key={i} className="h-6 w-6 ring-2 ring-chrome">
              <AvatarFallback className="bg-secondary text-[9px]">{i}</AvatarFallback>
            </Avatar>
          ))}
        </div>

        <Button size="sm" variant="ghost" className="h-7 gap-1.5 text-[12px]" onClick={() => setShareOpen(true)}>
          <Share2 className="h-3.5 w-3.5" /> Share
        </Button>
        <Button size="sm" className="h-7 gap-1.5 text-[12px]" onClick={runActiveFile}>
          <Play className="h-3.5 w-3.5" /> Run
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button aria-label="User menu" className="ml-1">
              <Avatar className="h-7 w-7">
                <AvatarFallback className="bg-secondary text-[10px]">YO</AvatarFallback>
              </Avatar>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>You · Owner</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Profile</DropdownMenuItem>
            <DropdownMenuItem>Team management</DropdownMenuItem>
            <DropdownMenuItem>
              <Settings className="mr-2 h-4 w-4" /> Project settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Sign out</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
