import { create } from "zustand";

export type NodeType = "file" | "folder";

export interface FsNode {
  id: string;
  name: string;
  type: NodeType;
  parentId: string | null;
  content?: string;
}

export interface TerminalLine {
  id: string;
  kind: "input" | "output" | "error" | "system";
  text: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
}

export type SidebarView = "explorer" | "search" | "source-control" | "ai" | "chat";
export type BottomTab = "terminal" | "output" | "problems" | "debug";

const uid = () => Math.random().toString(36).slice(2, 10);

export function languageOf(name: string): string {
  const ext = name.split(".").pop()?.toLowerCase();
  switch (ext) {
    case "ts":
      return "typescript";
    case "tsx":
      return "typescript";
    case "js":
    case "mjs":
      return "javascript";
    case "jsx":
      return "javascript";
    case "json":
      return "json";
    case "css":
      return "css";
    case "html":
      return "html";
    case "md":
      return "markdown";
    case "py":
      return "python";
    default:
      return "plaintext";
  }
}

const seed: FsNode[] = [
  { id: "src", name: "src", type: "folder", parentId: null },
  { id: "components", name: "components", type: "folder", parentId: "src" },
  {
    id: "app-tsx",
    name: "App.tsx",
    type: "file",
    parentId: "src",
    content: `import { Panel } from "./components/Panel";

export default function App() {
  return (
    <main className="app">
      <h1>QB Studio</h1>
      <Panel title="CodeSync AI">
        Collaborative, AI-first development in the browser.
      </Panel>
    </main>
  );
}
`,
  },
  {
    id: "panel-tsx",
    name: "Panel.tsx",
    type: "file",
    parentId: "components",
    content: `interface PanelProps {
  title: string;
  children: React.ReactNode;
}

export function Panel({ title, children }: PanelProps) {
  return (
    <section className="panel">
      <header>{title}</header>
      <div>{children}</div>
    </section>
  );
}
`,
  },
  {
    id: "styles-css",
    name: "styles.css",
    type: "file",
    parentId: "src",
    content: `.app {
  font-family: ui-sans-serif, system-ui;
  padding: 2rem;
}

.panel {
  border: 1px solid #2a2a2e;
  border-radius: 10px;
  padding: 1rem;
}
`,
  },
  {
    id: "main-py",
    name: "analyze.py",
    type: "file",
    parentId: null,
    content: `def fib(n: int) -> int:
    a, b = 0, 1
    for _ in range(n):
        a, b = b, a + b
    return a


if __name__ == "__main__":
    print([fib(i) for i in range(10)])
`,
  },
  {
    id: "readme",
    name: "README.md",
    type: "file",
    parentId: null,
    content: `# QB Studio

Browser IDE with **CodeSync AI**.

- Monaco editing
- Live collaboration
- Integrated terminal
`,
  },
  {
    id: "pkg",
    name: "package.json",
    type: "file",
    parentId: null,
    content: `{
  "name": "qb-studio-workspace",
  "version": "0.1.0",
  "scripts": {
    "dev": "node index.js"
  }
}
`,
  },
];

interface WorkspaceState {
  nodes: Record<string, FsNode>;
  expanded: Record<string, boolean>;
  openTabs: string[];
  activeTab: string | null;
  dirty: Record<string, boolean>;
  sidebarView: SidebarView;
  sidebarOpen: boolean;
  bottomTab: BottomTab;
  bottomOpen: boolean;
  aiOpen: boolean;
  paletteOpen: boolean;
  shareOpen: boolean;
  terminal: TerminalLine[];
  output: TerminalLine[];
  chat: ChatMessage[];
  renamingId: string | null;

  toggleFolder: (id: string) => void;
  openFile: (id: string) => void;
  closeTab: (id: string) => void;
  setActiveTab: (id: string) => void;
  updateContent: (id: string, content: string) => void;
  saveFile: (id: string) => void;
  createNode: (parentId: string | null, type: NodeType, name: string) => void;
  renameNode: (id: string, name: string) => void;
  deleteNode: (id: string) => void;
  moveNode: (id: string, parentId: string | null) => void;
  setRenaming: (id: string | null) => void;

  setSidebarView: (v: SidebarView) => void;
  toggleSidebar: () => void;
  setBottomTab: (t: BottomTab) => void;
  toggleBottom: () => void;
  toggleAi: () => void;
  setPalette: (open: boolean) => void;
  setShareOpen: (open: boolean) => void;

  runCommand: (cmd: string) => void;
  clearTerminal: () => void;
  runActiveFile: () => void;
  sendChat: (text: string) => void;
}

const seededNodes = Object.fromEntries(seed.map((n) => [n.id, n]));

export const useWorkspace = create<WorkspaceState>((set, get) => ({
  nodes: seededNodes,
  expanded: { src: true, components: true },
  openTabs: ["app-tsx", "readme"],
  activeTab: "app-tsx",
  dirty: {},
  sidebarView: "explorer",
  sidebarOpen: true,
  bottomTab: "terminal",
  bottomOpen: true,
  aiOpen: true,
  paletteOpen: false,
  shareOpen: false,
  renamingId: null,
  terminal: [
    { id: uid(), kind: "system", text: "QB Studio shell — type `help` for commands." },
  ],
  output: [{ id: uid(), kind: "system", text: "No tasks have been run yet." }],
  chat: [
    {
      id: uid(),
      role: "assistant",
      text: "Hi — I'm CodeSync AI. Open a file and ask me to explain, refactor, or generate code.",
    },
  ],

  toggleFolder: (id) => set((s) => ({ expanded: { ...s.expanded, [id]: !s.expanded[id] } })),

  openFile: (id) =>
    set((s) => ({
      openTabs: s.openTabs.includes(id) ? s.openTabs : [...s.openTabs, id],
      activeTab: id,
    })),

  closeTab: (id) =>
    set((s) => {
      const openTabs = s.openTabs.filter((t) => t !== id);
      const activeTab =
        s.activeTab === id ? (openTabs[openTabs.length - 1] ?? null) : s.activeTab;
      return { openTabs, activeTab };
    }),

  setActiveTab: (id) => set({ activeTab: id }),

  updateContent: (id, content) =>
    set((s) => ({
      nodes: { ...s.nodes, [id]: { ...(s.nodes[id] as FsNode), content } },
      dirty: { ...s.dirty, [id]: true },
    })),

  saveFile: (id) =>
    set((s) => {
      const dirty = { ...s.dirty };
      delete dirty[id];
      return {
        dirty,
        output: [
          ...s.output,
          { id: uid(), kind: "system", text: `Saved ${s.nodes[id]?.name}` },
        ],
      };
    }),

  createNode: (parentId, type, name) => {
    const id = uid();
    set((s) => ({
      nodes: {
        ...s.nodes,
        [id]: { id, name, type, parentId, content: type === "file" ? "" : undefined } as FsNode,
      },
      expanded: parentId ? { ...s.expanded, [parentId]: true } : s.expanded,
      openTabs: type === "file" ? [...s.openTabs, id] : s.openTabs,
      activeTab: type === "file" ? id : s.activeTab,
    }));
  },

  renameNode: (id, name) =>
    set((s) => ({ nodes: { ...s.nodes, [id]: { ...(s.nodes[id] as FsNode), name } }, renamingId: null })),

  deleteNode: (id) =>
    set((s) => {
      const nodes = { ...s.nodes };
      const remove = (nid: string) => {
        Object.values(nodes)
          .filter((n) => n.parentId === nid)
          .forEach((c) => remove(c.id));
        delete nodes[nid];
      };
      remove(id);
      const openTabs = s.openTabs.filter((t) => nodes[t]);
      return {
        nodes,
        openTabs,
        activeTab: nodes[s.activeTab ?? ""] ? s.activeTab : (openTabs[0] ?? null),
      };
    }),

  moveNode: (id, parentId) =>
    set((s) => {
      if (id === parentId) return s;
      let cursor = parentId;
      while (cursor) {
        if (cursor === id) return s;
        cursor = s.nodes[cursor]?.parentId ?? null;
      }
      return { nodes: { ...s.nodes, [id]: { ...(s.nodes[id] as FsNode), parentId } } };
    }),

  setRenaming: (id) => set({ renamingId: id }),

  setSidebarView: (v) =>
    set((s) => ({
      sidebarView: v,
      sidebarOpen: s.sidebarView === v ? !s.sidebarOpen : true,
    })),
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setBottomTab: (t) => set({ bottomTab: t, bottomOpen: true }),
  toggleBottom: () => set((s) => ({ bottomOpen: !s.bottomOpen })),
  toggleAi: () => set((s) => ({ aiOpen: !s.aiOpen })),
  setPalette: (paletteOpen) => set({ paletteOpen }),
  setShareOpen: (shareOpen) => set({ shareOpen }),

  clearTerminal: () => set({ terminal: [] }),

  runCommand: (cmd) => {
    const s = get();
    const push = (lines: TerminalLine[]) =>
      set((st) => ({ terminal: [...st.terminal, ...lines] }));
    push([{ id: uid(), kind: "input", text: cmd }]);
    const [bin, ...args] = cmd.trim().split(/\s+/);
    const files = Object.values(s.nodes);

    switch (bin) {
      case "":
        break;
      case "help":
        push([
          {
            id: uid(),
            kind: "output",
            text: "Available: help, ls, cat <file>, node <file>, python <file>, echo, clear",
          },
        ]);
        break;
      case "ls":
        push([
          {
            id: uid(),
            kind: "output",
            text:
              files
                .filter((f) => f.parentId === null)
                .map((f) => (f.type === "folder" ? `${f.name}/` : f.name))
                .join("   ") || "(empty)",
          },
        ]);
        break;
      case "cat": {
        const f = files.find((n) => n.name === args[0] && n.type === "file");
        push([
          f
            ? { id: uid(), kind: "output", text: f.content ?? "" }
            : { id: uid(), kind: "error", text: `cat: ${args[0]}: No such file` },
        ]);
        break;
      }
      case "clear":
        set({ terminal: [] });
        break;
      case "echo":
        push([{ id: uid(), kind: "output", text: args.join(" ") }]);
        break;
      case "node":
      case "python":
      case "python3": {
        const f = files.find((n) => n.name === args[0] && n.type === "file");
        if (!f) {
          push([{ id: uid(), kind: "error", text: `${bin}: can't open file '${args[0]}'` }]);
          break;
        }
        push([
          { id: uid(), kind: "system", text: `Executing ${f.name} with ${bin}…` },
          {
            id: uid(),
            kind: "output",
            text: `[sandbox] ${f.content?.split("\n").length ?? 0} lines evaluated · exit code 0 · 128ms`,
          },
        ]);
        break;
      }
      default:
        push([{ id: uid(), kind: "error", text: `command not found: ${bin}` }]);
    }
  },

  runActiveFile: () => {
    const s = get();
    const file = s.activeTab ? s.nodes[s.activeTab] : null;
    if (!file) return;
    const lang = languageOf(file.name);
    const runner = lang === "python" ? "python" : "node";
    set({ bottomTab: "output", bottomOpen: true });
    set((st) => ({
      output: [
        ...st.output,
        { id: uid(), kind: "system", text: `> ${runner} ${file.name}` },
        {
          id: uid(),
          kind: "output",
          text: `Process finished · exit code 0 · ${(80 + Math.random() * 200).toFixed(0)}ms`,
        },
      ],
    }));
  },

  sendChat: (text) => {
    const s = get();
    const file = s.activeTab ? s.nodes[s.activeTab] : null;
    set((st) => ({ chat: [...st.chat, { id: uid(), role: "user", text }] }));
    const reply = file
      ? `Looking at **${file.name}** (${languageOf(file.name)}, ${file.content?.split("\n").length ?? 0} lines).\n\nThis is the workspace shell preview — connect CodeSync AI to enable real code generation, refactors and bug detection.`
      : "Open a file first so I have context to work with.";
    setTimeout(
      () => set((st) => ({ chat: [...st.chat, { id: uid(), role: "assistant", text: reply }] })),
      450,
    );
  },
}));

export function pathOf(nodes: Record<string, FsNode>, id: string): string[] {
  const out: string[] = [];
  let cursor: string | null = id;
  while (cursor) {
    const n: FsNode | undefined = nodes[cursor];
    if (!n) break;
    out.unshift(n.name);
    cursor = n.parentId;
  }
  return out;
}
