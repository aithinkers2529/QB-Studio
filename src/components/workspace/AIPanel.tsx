import { useState } from "react";
import { Sparkles, Send, Bug, Wand2, FileText, TestTube2, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useWorkspace } from "@/lib/workspace-store";

const quickActions = [
  { label: "Explain code", icon: FileText },
  { label: "Refactor", icon: Wand2 },
  { label: "Find bugs", icon: Bug },
  { label: "Write tests", icon: TestTube2 },
];

const collaborators = [
  { name: "Amara Osei", initials: "AM", file: "App.tsx", color: "bg-info" },
  { name: "Devan Roy", initials: "DV", file: "analyze.py", color: "bg-success" },
  { name: "Mia Chen", initials: "MC", file: "styles.css", color: "bg-warning" },
];

export function AIPanel() {
  const chat = useWorkspace((s) => s.chat);
  const send = useWorkspace((s) => s.sendChat);
  const [draft, setDraft] = useState("");

  const submit = (text: string) => {
    if (!text.trim()) return;
    send(text.trim());
    setDraft("");
  };

  return (
    <aside className="flex h-full w-full flex-col border-l border-border bg-panel">
      <header className="flex h-9 shrink-0 items-center gap-2 border-b border-border px-3">
        <Sparkles className="h-3.5 w-3.5" />
        <span className="text-[11px] font-semibold uppercase tracking-widest">CodeSync AI</span>
      </header>

      <div className="shrink-0 border-b border-border px-3 py-2">
        <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          <Users className="h-3 w-3" /> Live collaboration
        </div>
        <div className="space-y-1.5">
          {collaborators.map((c) => (
            <div key={c.name} className="flex items-center gap-2 text-[12px]">
              <span className="relative">
                <Avatar className="h-5 w-5">
                  <AvatarFallback className="bg-secondary text-[9px]">
                    {c.initials}
                  </AvatarFallback>
                </Avatar>
                <span
                  className={cn(
                    "absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full ring-2 ring-panel",
                    c.color,
                  )}
                />
              </span>
              <span className="truncate">{c.name}</span>
              <span className="ml-auto truncate font-mono text-[11px] text-muted-foreground">
                {c.file}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex-1 space-y-3 overflow-auto p-3">
        {chat.map((m) => (
          <div
            key={m.id}
            className={cn(
              "max-w-full rounded-lg px-3 py-2 text-[13px] leading-relaxed whitespace-pre-wrap",
              m.role === "user"
                ? "ml-6 bg-secondary text-secondary-foreground"
                : "border border-border bg-card",
            )}
          >
            {m.text}
          </div>
        ))}
      </div>

      <div className="shrink-0 border-t border-border p-2">
        <div className="mb-2 flex flex-wrap gap-1">
          {quickActions.map((a) => (
            <button
              key={a.label}
              onClick={() => submit(a.label)}
              className="flex items-center gap-1 rounded-full border border-border bg-card px-2 py-1 text-[11px] text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              <a.icon className="h-3 w-3" />
              {a.label}
            </button>
          ))}
        </div>
        <div className="flex items-end gap-1 rounded-md border border-input bg-background px-2 py-1">
          <textarea
            rows={1}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                submit(draft);
              }
            }}
            placeholder="Ask CodeSync AI…"
            className="max-h-28 flex-1 resize-none bg-transparent py-1 text-[13px] outline-none placeholder:text-muted-foreground"
          />
          <button
            onClick={() => submit(draft)}
            className="p-1 text-muted-foreground hover:text-foreground"
            aria-label="Send"
          >
            <Send className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
}
