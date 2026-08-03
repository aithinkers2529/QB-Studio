import {
  Braces,
  FileCode2,
  FileJson,
  FileText,
  FileType2,
  Folder,
  FolderOpen,
  Hash,
} from "lucide-react";
import type { FsNode } from "@/lib/workspace-store";

export function FileIcon({ node, open }: { node: FsNode; open?: boolean }) {
  const cls = "h-3.5 w-3.5 shrink-0 text-muted-foreground";
  if (node.type === "folder")
    return open ? <FolderOpen className={cls} /> : <Folder className={cls} />;

  const ext = node.name.split(".").pop()?.toLowerCase();
  switch (ext) {
    case "ts":
    case "tsx":
    case "js":
    case "jsx":
      return <FileCode2 className={cls} />;
    case "json":
      return <FileJson className={cls} />;
    case "css":
      return <Hash className={cls} />;
    case "md":
      return <FileText className={cls} />;
    case "py":
      return <Braces className={cls} />;
    default:
      return <FileType2 className={cls} />;
  }
}
