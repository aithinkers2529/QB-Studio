import { useState } from "react";
import { Send, Pin, Smile, Paperclip } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface Msg {
  id: string;
  user: string;
  initials: string;
  text: string;
  time: string;
  pinned?: boolean;
}

const initial: Msg[] = [
  {
    id: "1",
    user: "Amara",
    initials: "AM",
    text: "Pushed the editor tab refactor — take a look at `App.tsx`.",
    time: "09:12",
    pinned: true,
  },
  {
    id: "2",
    user: "Devan",
    initials: "DV",
    text: "Nice. I'll wire the terminal streaming next.",
    time: "09:14",
  },
];

export function TeamChatPanel() {
  const [messages, setMessages] = useState(initial);
  const [draft, setDraft] = useState("");

  const send = () => {
    if (!draft.trim()) return;
    setMessages((m) => [
      ...m,
      {
        id: Math.random().toString(36).slice(2),
        user: "You",
        initials: "YO",
        text: draft.trim(),
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
    ]);
    setDraft("");
  };

  return (
    <div className="flex h-full flex-col">
      <header className="flex h-9 items-center justify-between px-3">
        <span className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
          Team Chat
        </span>
        <Pin className="h-3.5 w-3.5 text-muted-foreground" />
      </header>

      <div className="flex-1 space-y-3 overflow-auto px-3 pb-3">
        {messages.map((m) => (
          <div key={m.id} className="flex gap-2">
            <Avatar className="h-6 w-6 shrink-0">
              <AvatarFallback className="bg-secondary text-[10px]">{m.initials}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="text-[12px] font-medium">
                {m.user}
                <span className="ml-2 text-[11px] font-normal text-muted-foreground">
                  {m.time}
                </span>
                {m.pinned && <Pin className="ml-1 inline h-3 w-3 text-muted-foreground" />}
              </p>
              <p className="text-[13px] leading-relaxed text-foreground/85">{m.text}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="border-t border-border p-2">
        <div className="flex items-end gap-1 rounded-md border border-input bg-background px-2 py-1">
          <textarea
            value={draft}
            rows={1}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            placeholder="Message the team…"
            className="max-h-24 flex-1 resize-none bg-transparent py-1 text-[13px] outline-none placeholder:text-muted-foreground"
          />
          <button className="p-1 text-muted-foreground hover:text-foreground">
            <Paperclip className="h-3.5 w-3.5" />
          </button>
          <button className="p-1 text-muted-foreground hover:text-foreground">
            <Smile className="h-3.5 w-3.5" />
          </button>
          <button onClick={send} className="p-1 text-muted-foreground hover:text-foreground">
            <Send className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
