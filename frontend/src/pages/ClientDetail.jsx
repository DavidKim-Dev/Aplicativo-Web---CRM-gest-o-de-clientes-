import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api, formatApiError } from "@/lib/api";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import {
  ArrowLeft,
  Mail,
  Phone,
  Building2,
  UserRound,
  MessageSquare,
  PhoneCall,
  CalendarDays,
  StickyNote,
  Trash2,
} from "lucide-react";

const KIND_META = {
  note: { label: "Nota", icon: StickyNote },
  call: { label: "Ligação", icon: PhoneCall },
  email: { label: "Email", icon: Mail },
  meeting: { label: "Reunião", icon: CalendarDays },
};

export default function ClientDetail() {
  const { id } = useParams();
  const [client, setClient] = useState(null);
  const [notes, setNotes] = useState([]);
  const [kind, setKind] = useState("note");
  const [content, setContent] = useState("");

  const load = async () => {
    try {
      const [c, n] = await Promise.all([
        api.get(`/clients/${id}`),
        api.get(`/clients/${id}/notes`),
      ]);
      setClient(c.data);
      setNotes(n.data);
    } catch (e) {
      toast.error(formatApiError(e));
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const addNote = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    try {
      await api.post("/notes", { client_id: id, kind, content });
      setContent("");
      toast.success("Registrado no histórico");
      load();
    } catch (err) {
      toast.error(formatApiError(err));
    }
  };

  const removeNote = async (nid) => {
    try {
      await api.delete(`/notes/${nid}`);
      load();
    } catch (e) {
      toast.error(formatApiError(e));
    }
  };

  if (!client) {
    return <div className="text-sm text-zinc-500">Carregando…</div>;
  }

  return (
    <div className="space-y-10">
      <Link
        to="/clientes"
        className="inline-flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-950 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" /> Clientes
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile */}
        <div className="lg:col-span-1 bg-white border border-zinc-200 rounded-lg p-6 space-y-5">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-full bg-zinc-950 text-white grid place-items-center font-heading text-xl">
              {client.name.slice(0, 1).toUpperCase()}
            </div>
            <div>
              <h2 className="font-heading text-2xl font-semibold tracking-tight leading-none">
                {client.name}
              </h2>
              <p className="text-sm text-zinc-500 mt-1">{client.role || "—"}</p>
            </div>
          </div>

          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-3">
              <Building2 className="h-4 w-4 text-zinc-400" />
              <span className="text-zinc-700">{client.company || "—"}</span>
            </div>
            <div className="flex items-center gap-3">
              <Mail className="h-4 w-4 text-zinc-400" />
              <span className="text-zinc-700 break-all">{client.email || "—"}</span>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="h-4 w-4 text-zinc-400" />
              <span className="text-zinc-700">{client.phone || "—"}</span>
            </div>
            <div className="flex items-center gap-3">
              <UserRound className="h-4 w-4 text-zinc-400" />
              <span className="text-zinc-700 capitalize">{client.status}</span>
            </div>
          </div>

          {client.notes && (
            <div className="pt-4 border-t border-zinc-100">
              <p className="text-[11px] uppercase tracking-[0.12em] text-zinc-500 mb-2">
                Observações
              </p>
              <p className="text-sm text-zinc-700 whitespace-pre-line">
                {client.notes}
              </p>
            </div>
          )}
        </div>

        {/* Interactions */}
        <div className="lg:col-span-2 bg-white border border-zinc-200 rounded-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-[11px] uppercase tracking-[0.14em] text-zinc-500">
                Histórico
              </p>
              <h3 className="font-heading text-xl font-medium tracking-tight">
                Interações & Notas
              </h3>
            </div>
            <MessageSquare className="h-4 w-4 text-zinc-400" />
          </div>

          <form onSubmit={addNote} className="space-y-3 mb-8">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div className="sm:col-span-1">
                <Label className="text-xs uppercase tracking-[0.08em] text-zinc-500">
                  Tipo
                </Label>
                <Select value={kind} onValueChange={setKind}>
                  <SelectTrigger className="mt-1.5">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(KIND_META).map(([k, m]) => (
                      <SelectItem key={k} value={k}>
                        {m.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="sm:col-span-3">
                <Label className="text-xs uppercase tracking-[0.08em] text-zinc-500">
                  Registre uma interação
                </Label>
                <Textarea
                  rows={2}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Ex: Ligação de follow-up — cliente pediu proposta atualizada."
                  className="mt-1.5"
                />
              </div>
            </div>
            <div className="flex justify-end">
              <Button
                type="submit"
                data-testid="note-save-btn"
                className="bg-zinc-950 text-white hover:bg-zinc-800"
              >
                Adicionar
              </Button>
            </div>
          </form>

          <ul className="relative border-l border-zinc-200 pl-6 space-y-6">
            {notes.length === 0 && (
              <li className="text-sm text-zinc-500 -ml-6 text-center py-6">
                Nenhuma interação registrada ainda.
              </li>
            )}
            {notes.map((n) => {
              const M = KIND_META[n.kind] || KIND_META.note;
              const Icon = M.icon;
              return (
                <li key={n.id} className="relative">
                  <span className="absolute -left-[33px] top-1 h-6 w-6 rounded-full bg-white border border-zinc-200 grid place-items-center">
                    <Icon className="h-3 w-3 text-zinc-700" />
                  </span>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] uppercase tracking-[0.14em] text-zinc-500">
                          {M.label}
                        </span>
                        <span className="text-[10px] text-zinc-400">
                          {new Date(n.created_at).toLocaleString("pt-BR")}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-zinc-800 whitespace-pre-line">
                        {n.content}
                      </p>
                    </div>
                    <button
                      onClick={() => removeNote(n.id)}
                      className="p-1.5 rounded-md hover:bg-red-50 transition-colors"
                      title="Remover"
                    >
                      <Trash2 className="h-3.5 w-3.5 text-red-500" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
