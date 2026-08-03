import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useWorkspace } from "@/lib/workspace-store";
import { toast } from "sonner";
import {
  Copy,
  Check,
  Users,
  Globe,
  Lock,
  Mail,
  UserPlus,
} from "lucide-react";

interface Collaborator {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: "Owner" | "Editor" | "Viewer";
  status: "online" | "away" | "offline";
}

const initialCollaborators: Collaborator[] = [
  {
    id: "1",
    name: "Alex Morgan",
    email: "alex@qbstudio.dev",
    avatar: "AM",
    role: "Owner",
    status: "online",
  },
  {
    id: "2",
    name: "Devon Vance",
    email: "devon@qbstudio.dev",
    avatar: "DV",
    role: "Editor",
    status: "online",
  },
  {
    id: "3",
    name: "Maria Chen",
    email: "maria@qbstudio.dev",
    avatar: "MC",
    role: "Viewer",
    status: "away",
  },
];

export function ShareModal() {
  const { shareOpen, setShareOpen } = useWorkspace();
  const [copied, setCopied] = useState(false);
  const [emailInvite, setEmailInvite] = useState("");
  const [inviteRole, setInviteRole] = useState<"Editor" | "Viewer">("Editor");
  const [linkPermission, setLinkPermission] = useState<"restricted" | "view" | "edit">("restricted");
  const [collaborators, setCollaborators] = useState<Collaborator[]>(initialCollaborators);

  const shareUrl = typeof window !== "undefined" ? window.location.href : "https://qb-studio.dev/workspace/codesync-web";

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    toast.success("Link copied to clipboard!", {
      description: "Anyone with access can now open this workspace.",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSendInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInvite.trim()) return;

    // Check email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailInvite)) {
      toast.error("Invalid email address", {
        description: "Please check your entry and try again.",
      });
      return;
    }

    // Add mock collaborator
    const name = emailInvite.split("@")[0] || "";
    const formattedName = name ? name.charAt(0).toUpperCase() + name.slice(1) : "User";
    const initials = name ? name.substring(0, 2).toUpperCase() : "US";

    const newCollaborator: Collaborator = {
      id: Math.random().toString(),
      name: formattedName,
      email: emailInvite,
      avatar: initials,
      role: inviteRole,
      status: "online",
    };

    setCollaborators([...collaborators, newCollaborator]);
    setEmailInvite("");

    toast.success(`Invitation sent to ${emailInvite}!`, {
      description: `They have been granted ${inviteRole.toLowerCase()} permissions.`,
    });
  };

  const handleRoleChange = (id: string, newRole: "Owner" | "Editor" | "Viewer") => {
    setCollaborators(
      collaborators.map((c) => (c.id === id ? { ...c, role: newRole } : c))
    );
    toast.info("Collaborator permission updated");
  };

  return (
    <Dialog open={shareOpen} onOpenChange={setShareOpen}>
      <DialogContent className="sm:max-w-[500px] overflow-hidden border border-white/10 bg-slate-950/80 p-0 text-slate-100 shadow-2xl backdrop-blur-xl">
        {/* Glow effect behind */}
        <div className="absolute -top-40 -left-40 h-80 w-80 rounded-full bg-indigo-500/10 blur-[100px] pointer-events-none" />
        <div className="absolute -bottom-40 -right-40 h-80 w-80 rounded-full bg-purple-500/10 blur-[100px] pointer-events-none" />

        <div className="p-6">
          <DialogHeader className="mb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/20 text-indigo-400">
                <Users className="h-4 w-4" />
              </div>
              <div>
                <DialogTitle className="text-base font-semibold tracking-tight text-white">
                  Share Workspace
                </DialogTitle>
                <DialogDescription className="text-xs text-slate-400">
                  Invite collaborators to edit or view this workspace in real-time.
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          {/* Form to invite members */}
          <form onSubmit={handleSendInvite} className="space-y-2.5">
            <Label className="text-xs font-semibold text-slate-300">Invite team members</Label>
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Mail className="absolute top-2.5 left-3 h-4 w-4 text-slate-500" />
                <Input
                  type="email"
                  placeholder="colleague@company.com"
                  value={emailInvite}
                  onChange={(e) => setEmailInvite(e.target.value)}
                  className="pl-9 h-9 border-white/5 bg-slate-900/60 text-xs text-slate-200 placeholder-slate-500 focus-visible:ring-indigo-500/50"
                />
              </div>
              <Select
                value={inviteRole}
                onValueChange={(v: "Editor" | "Viewer") => setInviteRole(v)}
              >
                <SelectTrigger className="w-[100px] h-9 border-white/5 bg-slate-900/60 text-xs text-slate-300">
                  <SelectValue placeholder="Role" />
                </SelectTrigger>
                <SelectContent className="border-white/5 bg-slate-950 text-slate-200">
                  <SelectItem value="Editor" className="text-xs">Editor</SelectItem>
                  <SelectItem value="Viewer" className="text-xs">Viewer</SelectItem>
                </SelectContent>
              </Select>
              <Button
                type="submit"
                size="sm"
                className="h-9 bg-indigo-600 hover:bg-indigo-500 text-xs font-medium text-white px-3 gap-1 shadow-lg shadow-indigo-600/10 active:scale-95 transition-transform"
              >
                <UserPlus className="h-3.5 w-3.5" />
                Invite
              </Button>
            </div>
          </form>

          {/* Collaborator List */}
          <div className="mt-5 space-y-3">
            <h4 className="text-xs font-semibold text-slate-300">Active Collaborators</h4>
            <div className="max-h-[160px] overflow-y-auto pr-1 space-y-2.5 scrollbar-thin scrollbar-thumb-slate-800">
              {collaborators.map((c) => (
                <div key={c.id} className="flex items-center justify-between group rounded-lg p-1.5 transition-colors hover:bg-white/5">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <Avatar className="h-8 w-8 ring-1 ring-white/10">
                        <AvatarFallback className="bg-slate-800 text-[10px] font-bold text-indigo-300">
                          {c.avatar}
                        </AvatarFallback>
                      </Avatar>
                      <span
                        className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full ring-2 ring-slate-950 ${
                          c.status === "online"
                            ? "bg-emerald-500 animate-pulse"
                            : c.status === "away"
                            ? "bg-amber-500"
                            : "bg-slate-600"
                        }`}
                      />
                    </div>
                    <div>
                      <div className="text-xs font-medium text-slate-200 flex items-center gap-1.5">
                        {c.name}
                        {c.role === "Owner" && (
                          <span className="rounded bg-indigo-500/10 px-1 py-0.25 text-[9px] font-semibold text-indigo-400">
                            Owner
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-500">{c.email}</div>
                    </div>
                  </div>

                  {c.role !== "Owner" ? (
                    <Select
                      value={c.role}
                      onValueChange={(v: "Editor" | "Viewer") => handleRoleChange(c.id, v)}
                    >
                      <SelectTrigger className="w-[85px] h-7 border-none bg-transparent hover:bg-white/5 text-[11px] text-slate-400">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="border-white/5 bg-slate-950 text-slate-200">
                        <SelectItem value="Editor" className="text-[11px]">Editor</SelectItem>
                        <SelectItem value="Viewer" className="text-[11px]">Viewer</SelectItem>
                      </SelectContent>
                    </Select>
                  ) : (
                    <span className="text-[11px] text-slate-500 px-3">Owner</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer with Link Sharing settings */}
        <div className="border-t border-white/5 bg-slate-950/60 p-5 space-y-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 text-slate-400">
              {linkPermission === "restricted" ? (
                <Lock className="h-4 w-4" />
              ) : (
                <Globe className="h-4 w-4 text-indigo-400" />
              )}
            </div>
            <div className="flex-1 space-y-1">
              <Label className="text-xs font-medium text-slate-300">General access</Label>
              <Select
                value={linkPermission}
                onValueChange={(v: "restricted" | "view" | "edit") => {
                  setLinkPermission(v);
                  toast.success(
                    v === "restricted"
                      ? "Link sharing restricted"
                      : `Anyone with the link can now ${v}.`
                  );
                }}
              >
                <SelectTrigger className="w-full h-8 border-white/5 bg-slate-900/40 text-xs text-slate-300">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="border-white/5 bg-slate-950 text-slate-200">
                  <SelectItem value="restricted" className="text-xs">
                    <span className="font-medium">Restricted</span> — Only invited people can access
                  </SelectItem>
                  <SelectItem value="view" className="text-xs">
                    <span className="font-medium">Anyone with the link</span> — Can view
                  </SelectItem>
                  <SelectItem value="edit" className="text-xs">
                    <span className="font-medium">Anyone with the link</span> — Can edit
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <Input
              readOnly
              value={shareUrl}
              className="h-9 flex-1 border-white/5 bg-slate-900/60 text-xs text-slate-400 font-mono select-all focus-visible:ring-indigo-500/50"
            />
            <Button
              onClick={handleCopyLink}
              size="sm"
              variant="outline"
              className="h-9 border-white/10 hover:bg-white/5 text-xs text-slate-200 hover:text-white px-3.5 gap-1.5 active:scale-95 transition-transform"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy link</span>
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
