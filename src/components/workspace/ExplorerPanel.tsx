import { useMemo, useState } from "react";
import {
  ChevronRight,
  FilePlus2,
  FolderPlus,
  RefreshCw,
  Trash2,
  Pencil,
  Download,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import { useWorkspace, type FsNode } from "@/lib/workspace-store";
import { FileIcon } from "./FileIcon";

function useChildren(parentId: string | null) {
  const nodes = useWorkspace((s) => s.nodes);
  return useMemo(
    () =>
      Object.values(nodes)
        .filter((n) => n.parentId === parentId)
        .sort((a, b) =>
          a.type === b.type ? a.name.localeCompare(b.name) : a.type === "folder" ? -1 : 1,
        ),
    [nodes, parentId],
  );
}

function RenameInput({ node }: { node: FsNode }) {
  const rename = useWorkspace((s) => s.renameNode);
  const [value, setValue] = useState(node.name);
  return (
    <input
      autoFocus
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onBlur={() => rename(node.id, value.trim() || node.name)}
      onKeyDown={(e) => {
        if (e.key === "Enter") rename(node.id, value.trim() || node.name);
        if (e.key === "Escape") rename(node.id, node.name);
      }}
      className="w-full rounded-sm border border-ring bg-background px-1 text-[13px] outline-none"
    />
  );
}

function Row({ node, depth }: { node: FsNode; depth: number }) {
  const {
    expanded,
    activeTab,
    dirty,
    renamingId,
    toggleFolder,
    openFile,
    setRenaming,
    deleteNode,
    createNode,
    moveNode,
  } = useWorkspace();
  const children = useChildren(node.id);
  const isOpen = !!expanded[node.id];
  const isActive = activeTab === node.id;
  const [dragOver, setDragOver] = useState(false);

  return (
    <>
      <ContextMenu>
        <ContextMenuTrigger asChild>
          <div
            draggable
            onDragStart={(e) => e.dataTransfer.setData("text/node-id", node.id)}
            onDragOver={(e) => {
              if (node.type === "folder") {
                e.preventDefault();
                setDragOver(true);
              }
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              setDragOver(false);
              if (node.type !== "folder") return;
              const id = e.dataTransfer.getData("text/node-id");
              if (id) moveNode(id, node.id);
            }}
            onClick={() => (node.type === "folder" ? toggleFolder(node.id) : openFile(node.id))}
            style={{ paddingLeft: depth * 12 + 8 }}
            className={cn(
              "group flex h-[26px] cursor-pointer select-none items-center gap-1.5 pr-2 text-[13px] text-foreground/85 transition-colors hover:bg-accent/60",
              isActive && "bg-accent text-accent-foreground",
              dragOver && "bg-accent ring-1 ring-inset ring-ring",
            )}
          >
            {node.type === "folder" ? (
              <ChevronRight
                className={cn(
                  "h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform",
                  isOpen && "rotate-90",
                )}
              />
            ) : (
              <span className="w-3.5 shrink-0" />
            )}
            <FileIcon node={node} open={isOpen} />
            {renamingId === node.id ? (
              <RenameInput node={node} />
            ) : (
              <span className="truncate">{node.name}</span>
            )}
            {dirty[node.id] && (
              <span className="ml-auto h-1.5 w-1.5 shrink-0 rounded-full bg-foreground/70" />
            )}
          </div>
        </ContextMenuTrigger>
        <ContextMenuContent className="w-52">
          {node.type === "folder" && (
            <>
              <ContextMenuItem onClick={() => createNode(node.id, "file", "untitled.ts")}>
                <FilePlus2 className="mr-2 h-4 w-4" /> New File
              </ContextMenuItem>
              <ContextMenuItem onClick={() => createNode(node.id, "folder", "new-folder")}>
                <FolderPlus className="mr-2 h-4 w-4" /> New Folder
              </ContextMenuItem>
              <ContextMenuSeparator />
            </>
          )}
          <ContextMenuItem onClick={() => setRenaming(node.id)}>
            <Pencil className="mr-2 h-4 w-4" /> Rename
          </ContextMenuItem>
          <ContextMenuItem>
            <Download className="mr-2 h-4 w-4" /> Download
          </ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuItem
            className="text-destructive focus:text-destructive"
            onClick={() => deleteNode(node.id)}
          >
            <Trash2 className="mr-2 h-4 w-4" /> Delete
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>

      {node.type === "folder" &&
        isOpen &&
        children.map((child) => <Row key={child.id} node={child} depth={depth + 1} />)}
    </>
  );
}

export function ExplorerPanel() {
  const roots = useChildren(null);
  const createNode = useWorkspace((s) => s.createNode);
  const moveNode = useWorkspace((s) => s.moveNode);

  return (
    <div className="flex h-full flex-col">
      <header className="flex h-9 items-center justify-between px-3">
        <span className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
          Explorer
        </span>
        <div className="flex items-center gap-0.5 text-muted-foreground">
          <button
            aria-label="New file"
            onClick={() => createNode(null, "file", "untitled.ts")}
            className="rounded p-1 hover:bg-accent hover:text-accent-foreground"
          >
            <FilePlus2 className="h-3.5 w-3.5" />
          </button>
          <button
            aria-label="New folder"
            onClick={() => createNode(null, "folder", "new-folder")}
            className="rounded p-1 hover:bg-accent hover:text-accent-foreground"
          >
            <FolderPlus className="h-3.5 w-3.5" />
          </button>
          <button
            aria-label="Refresh"
            className="rounded p-1 hover:bg-accent hover:text-accent-foreground"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      <div
        className="flex-1 overflow-auto pb-4"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          const id = e.dataTransfer.getData("text/node-id");
          if (id) moveNode(id, null);
        }}
      >
        <div className="px-3 pb-1 text-[11px] font-medium uppercase tracking-wider text-muted-foreground/70">
          qb-studio-workspace
        </div>
        {roots.map((node) => (
          <Row key={node.id} node={node} depth={0} />
        ))}
      </div>
    </div>
  );
}
