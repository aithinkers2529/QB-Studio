import { createFileRoute } from "@tanstack/react-router";
import { TooltipProvider } from "@/components/ui/tooltip";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { TopBar } from "@/components/workspace/TopBar";
import { ActivityBar } from "@/components/workspace/ActivityBar";
import { ExplorerPanel } from "@/components/workspace/ExplorerPanel";
import { SearchPanel } from "@/components/workspace/SearchPanel";
import { SourceControlPanel } from "@/components/workspace/SourceControlPanel";
import { TeamChatPanel } from "@/components/workspace/TeamChatPanel";
import { AIPanel } from "@/components/workspace/AIPanel";
import { EditorArea } from "@/components/workspace/EditorArea";
import { BottomPanel } from "@/components/workspace/BottomPanel";
import { StatusBar } from "@/components/workspace/StatusBar";
import { CommandPalette } from "@/components/workspace/CommandPalette";
import { ShareModal } from "@/components/workspace/ShareModal";
import { useWorkspace } from "@/lib/workspace-store";

const title = "QB Studio — Cloud IDE with CodeSync AI";
const description =
  "A browser IDE that pairs a VS Code-grade editor with CodeSync AI and real-time collaborative programming.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Workspace,
});

function SidePanelContent() {
  const view = useWorkspace((s) => s.sidebarView);
  const toggleAi = useWorkspace((s) => s.toggleAi);
  if (view === "search") return <SearchPanel />;
  if (view === "source-control") return <SourceControlPanel />;
  if (view === "chat") return <TeamChatPanel />;
  if (view === "ai")
    return (
      <div className="flex h-full flex-col gap-3 p-3">
        <span className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
          AI Assistant
        </span>
        <p className="text-[12.5px] leading-relaxed text-muted-foreground">
          CodeSync AI is docked on the right of the workspace so it stays beside your code.
        </p>
        <button
          onClick={toggleAi}
          className="rounded-md border border-border bg-card px-3 py-1.5 text-[12.5px] transition-colors hover:bg-accent"
        >
          Toggle CodeSync AI panel
        </button>
      </div>
    );
  return <ExplorerPanel />;
}

function Workspace() {
  const sidebarOpen = useWorkspace((s) => s.sidebarOpen);
  const bottomOpen = useWorkspace((s) => s.bottomOpen);
  const aiOpen = useWorkspace((s) => s.aiOpen);

  return (
    <TooltipProvider delayDuration={300}>
      <div className="flex h-screen w-full flex-col overflow-hidden bg-background">
        <TopBar />

        <div className="flex min-h-0 flex-1">
          <ActivityBar />

          <ResizablePanelGroup orientation="horizontal" className="min-w-0 flex-1">
            {sidebarOpen && (
              <>
                <ResizablePanel defaultSize="18%" minSize="12%" maxSize="34%">
                  <div className="h-full border-r border-border bg-panel">
                    <SidePanelContent />
                  </div>
                </ResizablePanel>
                <ResizableHandle />
              </>
            )}

            <ResizablePanel defaultSize={aiOpen ? "60%" : "82%"} minSize="30%">
              <ResizablePanelGroup orientation="vertical">
                <ResizablePanel defaultSize={bottomOpen ? "68%" : "100%"} minSize="20%">
                  <EditorArea />
                </ResizablePanel>
                {bottomOpen && (
                  <>
                    <ResizableHandle />
                    <ResizablePanel defaultSize="32%" minSize="12%">
                      <BottomPanel />
                    </ResizablePanel>
                  </>
                )}
              </ResizablePanelGroup>
            </ResizablePanel>

            {aiOpen && (
              <>
                <ResizableHandle />
                <ResizablePanel defaultSize="22%" minSize="16%" maxSize="38%">
                  <AIPanel />
                </ResizablePanel>
              </>
            )}
          </ResizablePanelGroup>
        </div>

        <StatusBar />
        <CommandPalette />
        <ShareModal />
      </div>
    </TooltipProvider>
  );
}
