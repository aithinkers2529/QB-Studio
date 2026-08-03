import { useEffect } from "react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@/components/ui/command";
import { useWorkspace, pathOf } from "@/lib/workspace-store";

export function CommandPalette() {
  const {
    paletteOpen,
    setPalette,
    nodes,
    openFile,
    toggleSidebar,
    toggleBottom,
    toggleAi,
    runActiveFile,
    setSidebarView,
  } = useWorkspace();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && (e.key === "p" || (e.shiftKey && e.key.toLowerCase() === "p"))) {
        e.preventDefault();
        setPalette(true);
      } else if (mod && e.key.toLowerCase() === "b") {
        e.preventDefault();
        toggleSidebar();
      } else if (mod && e.key === "`") {
        e.preventDefault();
        toggleBottom();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setPalette, toggleSidebar, toggleBottom]);

  const files = Object.values(nodes).filter((n) => n.type === "file");
  const act = (fn: () => void) => {
    fn();
    setPalette(false);
  };

  return (
    <CommandDialog open={paletteOpen} onOpenChange={setPalette}>
      <CommandInput placeholder="Type a command or search files…" />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandGroup heading="Files">
          {files.map((f) => (
            <CommandItem key={f.id} value={f.name} onSelect={() => act(() => openFile(f.id))}>
              {f.name}
              <CommandShortcut>{pathOf(nodes, f.id).slice(0, -1).join("/") || "root"}</CommandShortcut>
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading="Commands">
          <CommandItem onSelect={() => act(runActiveFile)}>
            Run active file<CommandShortcut>F5</CommandShortcut>
          </CommandItem>
          <CommandItem onSelect={() => act(toggleSidebar)}>
            Toggle sidebar<CommandShortcut>Ctrl B</CommandShortcut>
          </CommandItem>
          <CommandItem onSelect={() => act(toggleBottom)}>
            Toggle terminal panel<CommandShortcut>Ctrl `</CommandShortcut>
          </CommandItem>
          <CommandItem onSelect={() => act(toggleAi)}>Toggle CodeSync AI panel</CommandItem>
          <CommandItem onSelect={() => act(() => setSidebarView("search"))}>
            Search in project
          </CommandItem>
          <CommandItem onSelect={() => act(() => setSidebarView("source-control"))}>
            Open source control
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
